const nodemailer = require('nodemailer');

const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
const smtpPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
const smtpSecure = smtpPort === 465;

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: process.env.SMTP_USER || 'project.mailer007@gmail.com',
    pass: process.env.SMTP_PASS || 'utlx myey qhmt tajv',
  },
});

async function sendMail({ to, subject, text, html }) {
  const fromEmail = process.env.SMTP_USER || 'project.mailer007@gmail.com';
  const info = await transporter.sendMail({
    from: `"CampusConnect Support" <${fromEmail}>`,
    to,
    subject,
    text,
    html,
  });
  console.log(`📧 OTP Email sent successfully to ${to} (MessageID: ${info.messageId})`);
  return info;
}

module.exports = { sendMail };
