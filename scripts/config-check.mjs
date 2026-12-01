// Check the actual Resend OTP configuration without logging secrets.
const required = ["DATABASE_URL", "AUTH_OTP_SECRET", "RESEND_API_KEY", "EMAIL_FROM"];
let errors = 0;
for (const key of required) {
  if (!process.env[key]?.trim()) {
    console.error(`Missing environment variable: ${key}`);
    errors++;
  }
}
if (process.env.AUTH_OTP_SECRET && process.env.AUTH_OTP_SECRET.length < 32) {
  console.error("AUTH_OTP_SECRET must have at least 32 characters");
  errors++;
}
if (process.env.DATABASE_URL) {
  try {
    const parsed = new URL(process.env.DATABASE_URL);
    if (!["postgresql:", "postgres:"].includes(parsed.protocol)) throw new Error("invalid protocol");
  } catch {
    console.error("DATABASE_URL must be a valid postgres:// or postgresql:// URL");
    errors++;
  }
}
if (process.env.EMAIL_FROM && !/^(?:[^<>\r\n]+\s+<[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+>|[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+)$/.test(process.env.EMAIL_FROM.trim())) {
  console.error("EMAIL_FROM must contain a valid sender address"); errors++;
}
if (process.env.NEXT_PUBLIC_SITE_URL) {
  try { const url = new URL(process.env.NEXT_PUBLIC_SITE_URL); if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) throw Error(); }
  catch { console.error('NEXT_PUBLIC_SITE_URL must be an HTTP(S) origin'); errors++; }
}
if (errors) process.exitCode = 1;
else console.log("Resend OTP and database configuration present. Actual email delivery and database connectivity not tested.");
