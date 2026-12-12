import { promises as fs } from 'fs';
import path from 'path';
/** Development mail outbox: no SMTP is configured, so messages are written to storage/mail-outbox.log and the console. */
export async function sendMail(to: string, subject: string, body: string) {
  const line = `[${new Date().toISOString()}] TO:${to} | ${subject} | ${body}\n`;
  console.log('[DEV MAIL]', line.trim());
  await fs.mkdir(path.resolve('./storage'), { recursive: true });
  await fs.appendFile(path.resolve('./storage/mail-outbox.log'), line);
}
