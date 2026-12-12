
import { Resend } from 'resend';

export async function sendMail(
  to: string,
  subject: string,
  body: string
) {
  // Keep local development logging.
  if (process.env.NODE_ENV !== 'production') {
    console.log('[DEV MAIL]', {
      to,
      subject,
      body,
    });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;

  if (!apiKey || !from) {
    throw new Error('Email configuration is missing');
  }

  const resend = new Resend(apiKey);

  const { error } = await resend.emails.send({
    from,
    to,
    subject,
    html: body,
  });

  if (error) {
    console.error('Resend email error:', error);
    throw new Error('Failed to send email');
  }
}
