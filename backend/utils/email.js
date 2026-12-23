const nodemailer = require('nodemailer');
const { readMailConfig } = require('../config');

const transportmail = {
  sendMail(message, callback) {
    const { service, auth } = readMailConfig();
    return nodemailer.createTransport({ service, auth }).sendMail(message, callback);
  },
};

module.exports = { transportmail };
