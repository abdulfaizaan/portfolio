import nodemailer from 'nodemailer';

export function emailConfigured() {
  const pass = process.env.GMAIL_APP_PASSWORD || '';
  return pass.length > 0 && !pass.startsWith('placeholder');
}

export async function sendNewInquiryEmail(inquiry) {
  if (!emailConfigured()) {
    console.log('[mail] skipped: GMAIL_APP_PASSWORD is still a placeholder');
    return { sent: false, skipped: true };
  }
  const transport = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
  await transport.sendMail({
    from: process.env.GMAIL_USER,
    to: process.env.NOTIFY_EMAIL || process.env.GMAIL_USER,
    replyTo: inquiry.email,
    subject: `[Portfolio] New project request: ${inquiry.type || 'General'} — ${inquiry.name}`,
    text: [
      `Name: ${inquiry.name}`,
      `Email: ${inquiry.email}`,
      `Type: ${inquiry.type || '—'}`,
      `Received: ${new Date().toISOString()}`,
      '',
      inquiry.message,
    ].join('\n'),
  });
  return { sent: true };
}
