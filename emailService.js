const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

let transporter;
function getTransporter() {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined
  });
  return transporter;
}

async function sendEmail({ to, subject, html, text }) {
  try {
    const t = getTransporter();
    await t.sendMail({
      from: process.env.EMAIL_FROM || 'PixelArena <noreply@pixelarena.com>',
      to, subject, html, text
    });
    logger.info(`Email sent to ${to}: ${subject}`);
    return true;
  } catch (err) {
    logger.error('Email send failed: ' + err.message);
    return false;
  }
}

module.exports = { sendEmail };
