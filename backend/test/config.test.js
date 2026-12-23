const test = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { readConfig, readTokenSecret, readMailConfig } = require('../config');
const { start } = require('../index');

function mockEnv() {
  return {
    MONGODB_URI: 'mongodb://127.0.0.1:27017/tickets-test',
    TOKEN_SECRET: randomBytes(32).toString('hex'),
    SMTP_USER: 'test@example.invalid',
    SMTP_PASSWORD: randomBytes(16).toString('hex'),
  };
}

test('reads configured credentials without connecting to external services', () => {
  const env = mockEnv();
  const config = readConfig(env);
  assert.equal(config.mongoUri, env.MONGODB_URI);
  assert.equal(config.tokenSecret, env.TOKEN_SECRET);
  assert.equal(config.mail.auth.user, env.SMTP_USER);
  assert.equal(config.mail.auth.pass, env.SMTP_PASSWORD);
  assert.equal(config.mail.service, 'gmail');
  assert.equal(config.mail.from, env.SMTP_USER);
  assert.equal(config.port, 5000);
});

test('requires every private credential and does not include values in errors', () => {
  for (const name of ['MONGODB_URI', 'TOKEN_SECRET', 'SMTP_USER', 'SMTP_PASSWORD']) {
    const env = mockEnv();
    delete env[name];
    assert.throws(() => readConfig(env), new RegExp(`Missing required environment variable: ${name}`));
  }
});

test('validates URI, signing key and port without revealing their values', () => {
  const env = mockEnv();
  assert.throws(() => readConfig({ ...env, MONGODB_URI: 'https://example.invalid' }), /MONGODB_URI must be/);
  assert.throws(() => readTokenSecret({ TOKEN_SECRET: 'short' }), /TOKEN_SECRET must be/);
  assert.throws(() => readConfig({ ...env, PORT: '65536' }), /PORT must be/);
  assert.equal(readMailConfig({ ...env, SMTP_FROM: 'sender@example.invalid' }).from, 'sender@example.invalid');
});

test('startup validates before any connection or listener side effect', async () => {
  let touched = false;
  await assert.rejects(() => start({
    env: {},
    connect: async () => { touched = true; },
    makeApp: () => { touched = true; },
  }), /Missing required environment variable/);
  assert.equal(touched, false);
});

test('startup connects using configured URI and listens only after successful connection', async () => {
  const env = mockEnv();
  const calls = [];
  const app = { listen: (port) => { calls.push(['listen', port]); return 'listener'; } };
  const connect = async uri => { calls.push(['connect', uri]); };
  const result = await start({ env, connect, makeApp: () => app });
  assert.equal(result, 'listener');
  assert.deepEqual(calls, [['connect', env.MONGODB_URI], ['listen', 5000]]);
  calls.length = 0;
  await assert.rejects(() => start({ env, connect: async () => { throw new Error('mock refusal'); }, makeApp: () => app }), /mock refusal/);
  assert.deepEqual(calls, []);
});
