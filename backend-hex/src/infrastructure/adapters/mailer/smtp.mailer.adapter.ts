import { MailerPort } from '../../../domain/ports/mailer.port';
import * as nodemailer from 'nodemailer';

export class SmtpMailerAdapter implements MailerPort {
  private transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  async send(to: string, subject: string, html: string): Promise<void> {
    await this.transporter.sendMail({
      from: process.env.MAIL_FROM ?? 'no-reply@tienda.com',
      to,
      subject,
      html,
    });
  }
}
