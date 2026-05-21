import nodemailer from 'nodemailer';

function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

const frontendUrl = () => process.env.FRONTEND_URL || 'http://localhost:5173';
const from = () => process.env.EMAIL_FROM || 'Lost & Found <noreply@example.com>';

export async function sendClaimNotification({ ownerEmail, ownerName, claimantName, itemTitle, itemId }) {
  if (!process.env.SMTP_HOST) return;
  const transport = createTransport();
  await transport.sendMail({
    from: from(),
    to: ownerEmail,
    subject: `New claim on your item: ${itemTitle}`,
    html: `
      <p>Hi ${ownerName},</p>
      <p><strong>${claimantName}</strong> has submitted a claim on your item <strong>${itemTitle}</strong>.</p>
      <p><a href="${frontendUrl()}/items/${itemId}">Review the claim</a></p>
    `,
  });
}

export async function sendClaimStatusNotification({ claimantEmail, claimantName, itemTitle, itemId, status }) {
  if (!process.env.SMTP_HOST) return;
  const transport = createTransport();
  const approved = status === 'APPROVED';
  await transport.sendMail({
    from: from(),
    to: claimantEmail,
    subject: `Your claim on "${itemTitle}" was ${approved ? 'approved' : 'rejected'}`,
    html: `
      <p>Hi ${claimantName},</p>
      <p>Your claim on <strong>${itemTitle}</strong> has been <strong>${approved ? 'approved' : 'rejected'}</strong>.</p>
      <p><a href="${frontendUrl()}/items/${itemId}">View item</a></p>
    `,
  });
}
