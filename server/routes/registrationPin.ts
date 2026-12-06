import nodemailer from "nodemailer";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

const PIN_TTL_MS = 5 * 60 * 1000;

function createMailTransport() {
  const smtpUser = (process.env.SMTP_USER || "").replace(/[^\x21-\x7E]/g, "");
  const smtpPass = (process.env.SMTP_PASS || "").replace(/[^\x21-\x7E]/g, "");
  if (!smtpUser || !smtpPass) throw new Error("SMTP_USER et SMTP_PASS doivent être configurés.");

  const transporter = nodemailer.createTransport({
    host: (process.env.SMTP_HOST || "smtp.gmail.com").trim(),
    port: Number(process.env.SMTP_PORT || 587),
    secure: (process.env.SMTP_SECURE || "").trim() === "true",
    auth: { user: smtpUser, pass: smtpPass },
  });

  return { transporter, smtpUser };
}

function hashRegistrationPin(email: string, pin: string): Buffer {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET doit être configuré.");
  return createHmac("sha256", secret).update(`registration-pin:${email}:${pin}`).digest();
}

export async function issueRegistrationPin(adminClient: SupabaseClient, email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const pin = String(randomInt(100000, 1000000));

  const { error } = await adminClient.from("pins").insert({
    email: normalizedEmail,
    pin: null,
    pin_hash: hashRegistrationPin(normalizedEmail, pin).toString("hex"),
    used: false,
  });
  if (error) throw error;

  const { transporter, smtpUser } = createMailTransport();
  await transporter.sendMail({
    from: `"Scoutisme Hassania" <${smtpUser}>`,
    to: normalizedEmail,
    subject: "Code de confirmation - Scoutisme Hassania",
    text: `Votre code de confirmation est : ${pin}\n\nCe code expire dans 5 minutes et ne peut être utilisé qu'une seule fois. Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#1f2937"><h2>Code de confirmation</h2><p>Saisissez ce code pour finaliser votre demande d'inscription :</p><p style="font-size:30px;font-weight:bold;letter-spacing:8px;background:#f3f4f6;padding:16px;text-align:center">${pin}</p><p>Ce code expire dans 5 minutes et ne peut être utilisé qu'une seule fois. Si vous n'êtes pas à l'origine de cette demande, ignorez ce message.</p></div>`,
  });
}

export async function consumeRegistrationPin(adminClient: SupabaseClient, email: string, pin: string): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();

  const { data: entry, error } = await adminClient
    .from("pins")
    .select("id, pin_hash, generated_at, used")
    .eq("email", normalizedEmail)
    .not("pin_hash", "is", null)
    .order("generated_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;

  if (!entry || entry.used) return false;
  if (new Date(entry.generated_at).getTime() + PIN_TTL_MS <= Date.now()) return false;

  const expected = hashRegistrationPin(normalizedEmail, pin);
  const stored = Buffer.from(entry.pin_hash, "hex");
  if (stored.length !== expected.length || !timingSafeEqual(stored, expected)) return false;

  const { data: consumed, error: updateError } = await adminClient
    .from("pins")
    .update({ used: true })
    .eq("id", entry.id)
    .eq("used", false)
    .select("id")
    .maybeSingle();
  if (updateError) throw updateError;

  return !!consumed;
}
