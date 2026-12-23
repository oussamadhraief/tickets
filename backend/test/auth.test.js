const test = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const jwt = require('jsonwebtoken');
const verifyToken = require('../middleware/verifyToken');
const AuthService = require('../services/AuthService');
const User = require('../models/UserModel');

function response() {
  return {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
    send(body) { this.body = body; return this; },
  };
}

test('token verification uses the configured signing key and rejects wrong keys', () => {
  const old = process.env.TOKEN_SECRET;
  const key = randomBytes(32).toString('hex');
  process.env.TOKEN_SECRET = key;
  try {
    const valid = jwt.sign({ _id: 'test-user', role: 'user' }, key, { algorithm: 'HS256' });
    const req = { header: () => `Bearer ${valid}` };
    let next = false;
    verifyToken(req, response(), () => { next = true; });
    assert.equal(next, true);
    assert.equal(req.user._id, 'test-user');
    const wrongKey = randomBytes(32).toString('hex');
    const invalid = jwt.sign({ _id: 'test-user', role: 'admin' }, wrongKey, { algorithm: 'HS256' });
    const res = response();
    verifyToken({ header: () => `Bearer ${invalid}` }, res, () => assert.fail('Unexpected authorization'));
    assert.equal(res.statusCode, 401);
  } finally {
    if (old === undefined) delete process.env.TOKEN_SECRET;
    else process.env.TOKEN_SECRET = old;
  }
});

test('profile update cannot alter roles, password hashes, or arbitrary fields', async t => {
  const mock = t.mock.method(User, 'findOneAndUpdate', async (filter, update) => {
    assert.deepEqual(filter, { _id: 'test-user' });
    assert.deepEqual(update, { $set: { name: 'New name', country: 'Tunisia' } });
  });
  const res = response();
  await AuthService.updateUserInfo({
    user: { _id: 'test-user' },
    body: { name: 'New name', country: 'Tunisia', role: 'admin', password: 'password', '$unset': { email: 1 } },
  }, res);
  assert.equal(mock.mock.callCount(), 1);
  assert.equal(res.statusCode, 200);
});

test('profile lookup explicitly excludes password hashes', async t => {
  const publicUser = { _id: 'test-user', name: 'New name' };
  const lookup = t.mock.method(User, 'findById', id => {
    assert.equal(id, 'test-user');
    return { select: async fields => { assert.equal(fields, '-password'); return publicUser; } };
  });
  const res = response();
  await AuthService.getUser({ user: { _id: 'test-user' } }, res);
  assert.equal(lookup.mock.callCount(), 1);
  assert.deepEqual(res.body, publicUser);
});
