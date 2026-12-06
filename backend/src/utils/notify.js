import nodemailer from 'nodemailer';
import Notification from '../models/Notification.js';

let cachedTransporter = null;

function getTransporter() {
  if (cachedTransporter) return cachedTransporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;

  cachedTransporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT) || 587,
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return cachedTransporter;
}

/**
 * Persists an acknowledgement notification in MongoDB and sends email if SMTP is configured.
 */
export async function sendConfirmationNotification({
  userId = null,
  recipientEmail,
  recipientName,
  sampleId = '',
  subject,
  message,
}) {
  let channel = 'Portal';
  let status = 'Logged';

  const transporter = getTransporter();
  if (transporter && recipientEmail) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || 'DWQIS <noreply@dwqis.in>',
        to: recipientEmail,
        subject,
        text: message,
      });
      channel = 'Email & Portal';
      status = 'Sent';
    } catch (err) {
      console.warn('Email dispatch failed, logged in portal instead:', err.message);
    }
  }

  return Notification.create({
    user: userId,
    recipientEmail,
    recipientName,
    sampleId,
    subject,
    message,
    channel,
    status,
  });
}
