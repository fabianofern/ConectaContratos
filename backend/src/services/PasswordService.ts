import crypto from 'crypto';
import bcrypt from 'bcrypt';
import { addDays } from 'date-fns';

/**
 * PasswordService encapsulates password generation, hashing, validation and expiration handling.
 */
export class PasswordService {
  /** Regex: starts with uppercase letter, at least 8 chars, contains at least one digit and one special character */
  private static readonly PASSWORD_REGEX = /^[A-Z](?=.*\d)(?=.*[!@#\$%\^&*]).{7,}$/;

  /** Generate a cryptographically random temporary password (12 chars alphanumeric) */
  generateTempPassword(length: number = 12): string {
    // generate random bytes and convert to base64, then strip non‑alphanum and truncate
    const raw = crypto.randomBytes(Math.ceil((length * 3) / 4)).toString('base64');
    const alnum = raw.replace(/[^a-zA-Z0-9]/g, '');
    return alnum.slice(0, length);
  }

  /** Validate password against the policy regex */
  isValid(password: string): boolean {
    return PasswordService.PASSWORD_REGEX.test(password);
  }

  /** Hash a plain password using bcrypt */
  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  /** Return expiration Date (now + 7 days) */
  expirationDate(days: number = 7): Date {
    return addDays(new Date(), days);
  }
}
