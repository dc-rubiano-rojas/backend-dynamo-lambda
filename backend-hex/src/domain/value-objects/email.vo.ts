export class EmailVO {
  private constructor(public readonly value: string) {}
  static create(email: string): EmailVO {
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!ok) throw new Error('Invalid email');
    return new EmailVO(email.toLowerCase());
  }
}
