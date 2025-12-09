import { MailerPort } from '../../../domain/ports/mailer.port';

export class ConsoleMailerAdapter implements MailerPort {
  async send(to: string, subject: string, html: string): Promise<void> {
    // En un entorno real, integrar con SES, SendGrid, etc.
    // Aquí solo mostramos por consola.
    // eslint-disable-next-line no-console
    console.log('\n[MAIL:console] to=%s | subject=%s\n%s\n', to, subject, html);
  }
}
