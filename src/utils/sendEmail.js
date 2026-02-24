import nodemailer from "nodemailer";
import { env } from "../config/env.js";

const transporter = nodemailer.createTransport({
  host: env.smtpHost,
  port: env.smtpPort,
  auth: {
    user: env.smtpUser,
    pass: env.smtpPass,
  },
});

export const sendEmail = async ({ to, subject, html }) => {
  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    return;
  }

  await transporter.sendMail({
    from: env.emailFrom,
    to,
    subject,
    html,
  });
};
