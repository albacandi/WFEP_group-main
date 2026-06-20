/** In-memory OTP store for mobile login (demo / dev) */

type OtpEntry = {
  code: string;
  expiresAt: number;
  attempts: number;
};

const otpCodes = new Map<string, OtpEntry>();

const OTP_TTL_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export function generateOtp(phone: string): string {
  const code =
    process.env.NODE_ENV === "development" ? "123456" : String(Math.floor(100000 + Math.random() * 900000));
  otpCodes.set(normalizePhone(phone), {
    code,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
  });
  if (process.env.NODE_ENV === "development") {
    console.log(`[OTP] ${normalizePhone(phone)}: ${code}`);
  }
  return code;
}

export function verifyOtp(phone: string, code: string): boolean {
  const entry = otpCodes.get(normalizePhone(phone));
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    otpCodes.delete(normalizePhone(phone));
    return false;
  }
  entry.attempts += 1;
  if (entry.attempts > MAX_ATTEMPTS) {
    otpCodes.delete(normalizePhone(phone));
    return false;
  }
  if (entry.code !== code) return false;
  otpCodes.delete(normalizePhone(phone));
  return true;
}

function normalizePhone(phone: string): string {
  return phone.replace(/\s+/g, "").replace(/^\+/, "");
}
