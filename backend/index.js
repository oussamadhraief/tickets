const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const { readConfig } = require('./config');

function createApp() {
  const ticketRoutes = require('./routes/TicketRoutes');
  const commentRoutes = require('./routes/CommentRoutes');
  const authRoutes = require('./routes/AuthRoutes');
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/tickets', ticketRoutes);
  app.use('/api/comments', commentRoutes);
  return app;
}

async function start({ env = process.env, connect = mongoose.connect.bind(mongoose), makeApp = createApp } = {}) {
  const config = readConfig(env);
  await connect(config.mongoUri);
  console.log('MongoDB connected');
  return makeApp().listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
  });
}

if (require.main === module) {
  start().catch(error => {
    // Driver failures may include a URI containing credentials.
    const isConfigurationError = /^(Missing required environment variable:|TOKEN_SECRET must|MONGODB_URI must|PORT must)/.test(error.message);
    console.error(isConfigurationError ? error.message : 'Server startup failed; check database configuration and availability.');
    process.exitCode = 1;
  });
}

module.exports = { createApp, start };
