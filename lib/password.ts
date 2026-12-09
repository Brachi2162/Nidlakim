import crypto from "crypto";

// Passwords are stored only as a salted scrypt hash, never as plain text.
export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

export function checkPasswordHash(pw: string, stored: string | null) {
  if (!stored) return false;
  const [kind, salt, key] = stored.split("$");
  if (kind !== "scrypt" || !salt || !key) return false;
  const want = Buffer.from(key, "base64");
  const got = crypto.scryptSync(pw, Buffer.from(salt, "base64"), want.length, { N: 16384, r: 8, p: 1 });
  return crypto.timingSafeEqual(want, got);
}

export function passwordProblem(pw: string) {
  if (pw.length < 8) return "הסיסמה צריכה להיות לפחות 8 תווים";
  if (pw.length > 100) return "הסיסמה ארוכה מדי";
  if (!/[0-9]/.test(pw) || !/[^0-9]/.test(pw)) return "הסיסמה צריכה לכלול גם אותיות וגם ספרות";
  return "";
}

export function usernameProblem(u: string) {
  if (!/^[A-Za-z0-9א-ת._-]{3,30}$/.test(u)) return "שם המשתמש: 3–30 תווים, אותיות, ספרות, נקודה, מקף או קו תחתון, בלי רווחים";
  return "";
}
