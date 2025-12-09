export interface MailerPort {
  send(to: string, subject: string, html: string): Promise<void>;
}
