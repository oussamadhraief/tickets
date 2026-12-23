// Runtime configuration; never hard-code or log private credentials.
function requireValue(env, name) {
  const value = env[name];
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function readTokenSecret(env = process.env) {
  const secret = requireValue(env, 'TOKEN_SECRET');
  if (secret.length < 32) {
    throw new Error('TOKEN_SECRET must be at least 32 characters');
  }
  return secret;
}

function readMailConfig(env = process.env) {
  const user = requireValue(env, 'SMTP_USER');
  return {
    service: env.SMTP_SERVICE || 'gmail',
    auth: { user, pass: requireValue(env, 'SMTP_PASSWORD') },
    from: env.SMTP_FROM || user,
  };
}

function readConfig(env = process.env) {
  const mongoUri = requireValue(env, 'MONGODB_URI');
  if (!/^mongodb(?:\+srv)?:\/\//.test(mongoUri)) {
    throw new Error('MONGODB_URI must be a MongoDB connection URI');
  }
  const port = Number(env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }
  return { mongoUri, port, tokenSecret: readTokenSecret(env), mail: readMailConfig(env) };
}

module.exports = { readConfig, readTokenSecret, readMailConfig };
