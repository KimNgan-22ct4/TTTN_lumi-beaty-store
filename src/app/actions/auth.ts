"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { clearSession, persistSession, readGuestToken } from "@/lib/auth";
import { mergeGuestCollectionsToUser } from "@/lib/commerce";
import { getBaseUrl } from "@/lib/env";
import { registerSchema, forgotPasswordSchema, resetPasswordSchema } from "@/lib/validation";
import { sendEmail, buildResetPasswordEmail, buildEmailVerificationEmail } from "@/lib/email";
import { checkRateLimit, rateLimitMessage } from "@/lib/rate-limit";

const RESET_TOKEN_EXPIRY_HOURS = 1;

function generateSecureToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const redirectTo = String(formData.get("redirectTo") || "");

  if (!email || !password) {
    redirect(`/login?error=${encodeURIComponent("Vui lÃ²ng nháº­p email vÃ  máº­t kháº©u.")}`);
  }

  // Rate limit: max 10 login attempts per email per 15 minutes
  const loginLimit = await checkRateLimit(`login:${email}`, 10, 15 * 60 * 1000);
  if (!loginLimit.allowed) {
    redirect(`/login?error=${encodeURIComponent(rateLimitMessage(loginLimit.retryAfterSeconds))}`);
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    redirect(`/login?error=${encodeURIComponent("TÃ i khoáº£n khÃ´ng há»£p lá»‡.")}`);
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    redirect(`/login?error=${encodeURIComponent("Email hoáº·c máº­t kháº©u chÆ°a Ä‘Ãºng.")}`);
  }

  const guestToken = await readGuestToken();
  await mergeGuestCollectionsToUser(user.id, guestToken);

  await persistSession({
    userId: user.id.toString(),
    role: user.role,
    email: user.email,
    name: user.name,
  });

  // Role-based redirect
  if (redirectTo) {
    redirect(redirectTo);
  } else if (user.role === "admin") {
    redirect("/admin");
  } else {
    redirect("/account");
  }
}

export async function logoutAction() {
  await clearSession();
  redirect("/");
}

export type RegisterResult =
  | { ok: true; redirectTo: string }
  | { ok: false; field?: string; message: string };

export async function registerAction(
  _prevState: unknown,
  formData: FormData,
): Promise<RegisterResult> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name") ?? "",
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    password: formData.get("password") ?? "",
    confirmPassword: formData.get("confirmPassword") ?? "",
  });

  if (!parsed.success) {
    const err = parsed.error.issues[0];
    return { ok: false, field: err.path[0] as string, message: err.message };
  }

  // Rate limit: max 5 registrations per email per hour
  const regLimit = await checkRateLimit(`register:${String(formData.get("email") ?? "").trim().toLowerCase()}`, 5, 60 * 60 * 1000);
  if (!regLimit.allowed) {
    return { ok: false, message: rateLimitMessage(regLimit.retryAfterSeconds) };
  }

  const { name, email, phone, password } = parsed.data;

  // Check duplicate email
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, field: "email", message: "Email nÃ y Ä‘Ã£ Ä‘Æ°á»£c Ä‘Äƒng kÃ½. Vui lÃ²ng Ä‘Äƒng nháº­p." };
  }

  const hashed = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      password: hashed,
      role: "customer",
      isActive: true,
    },
  });

  // Merge guest collections into new account
  const guestToken = await readGuestToken();
  await mergeGuestCollectionsToUser(user.id, guestToken);

  // Send email verification (non-blocking â€” registration succeeds even if email fails)
  sendVerificationEmail(user.id, user.email, user.name).catch((err) =>
    console.error("[registerAction] Failed to send verification email:", err),
  );

  await persistSession({
    userId: user.id.toString(),
    role: user.role,
    email: user.email,
    name: user.name,
  });

  return { ok: true, redirectTo: "/account" };
}

/* â”€â”€ Forgot password â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

export type ForgotPasswordResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

/**
 * Initiate password reset.
 * Always returns ok:true to the client (no email enumeration).
 * Rate-limited: 3 requests per email per 15 minutes.
 */
export async function forgotPasswordAction(
  _prevState: unknown,
  formData: FormData,
): Promise<ForgotPasswordResult> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email") ?? "",
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0].message };
  }

  const { email } = parsed.data;

  const fpLimit = await checkRateLimit(`forgot:${email}`, 3, 15 * 60 * 1000);
  if (!fpLimit.allowed) {
    return { ok: false, message: rateLimitMessage(fpLimit.retryAfterSeconds) };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  // Always return ok:true â€” do NOT reveal whether the account exists.
  if (!user) {
    return {
      ok: true,
      message: "Náº¿u tÃ i khoáº£n tá»“n táº¡i, email hÆ°á»›ng dáº«n Ä‘áº·t láº¡i máº­t kháº©u Ä‘Ã£ Ä‘Æ°á»£c gá»­i.",
    };
  }

  // Invalidate any existing reset tokens for this user
  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });

  const token = generateSecureToken();
  const expiresAt = new Date(Date.now() + RESET_TOKEN_EXPIRY_HOURS * 60 * 60 * 1000);

  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      token,
      expiresAt,
      createdAt: new Date(),
    },
  });

  const baseUrl = getBaseUrl();
  const resetUrl = `${baseUrl}/reset-password?token=${token}`;

  const { html, text } = buildResetPasswordEmail(resetUrl);
  await sendEmail({
    to: user.email,
    subject: "Lumi Beauty â€” YÃªu cáº§u Ä‘áº·t láº¡i máº­t kháº©u",
    html,
    text,
  });

  return {
    ok: true,
    message: "Náº¿u tÃ i khoáº£n tá»“n táº¡i, email hÆ°á»›ng dáº«n Ä‘áº·t láº¡i máº­t kháº©u Ä‘Ã£ Ä‘Æ°á»£c gá»­i.",
  };
}

/* â”€â”€ Reset password â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

export type ResetPasswordResult =
  | { ok: true; redirectTo: string }
  | { ok: false; field?: string; message: string };

/**
 * Consume a reset token and update the user's password.
 * Token is single-use and expires in RESET_TOKEN_EXPIRY_HOURS.
 */
export async function resetPasswordAction(
  _prevState: unknown,
  formData: FormData,
): Promise<ResetPasswordResult> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token") ?? "",
    password: formData.get("password") ?? "",
    confirmPassword: formData.get("confirmPassword") ?? "",
  });

  if (!parsed.success) {
    const err = parsed.error.issues[0];
    return { ok: false, field: err.path[0] as string, message: err.message };
  }

  const { token, password } = parsed.data;

  const resetToken = await prisma.passwordResetToken.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!resetToken) {
    return { ok: false, message: "LiÃªn káº¿t Ä‘áº·t láº¡i máº­t kháº©u khÃ´ng há»£p lá»‡ hoáº·c Ä‘Ã£ háº¿t háº¡n." };
  }

  if (resetToken.usedAt) {
    return { ok: false, message: "LiÃªn káº¿t Ä‘áº·t láº¡i máº­t kháº©u Ä‘Ã£ Ä‘Æ°á»£c sá»­ dá»¥ng." };
  }

  if (resetToken.expiresAt < new Date()) {
    return { ok: false, message: "LiÃªn káº¿t Ä‘áº·t láº¡i máº­t kháº©u Ä‘Ã£ háº¿t háº¡n. Vui lÃ²ng yÃªu cáº§u láº¡i." };
  }

  const hashed = await bcrypt.hash(password, 12);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: resetToken.userId },
      data: { password: hashed },
    }),
    prisma.passwordResetToken.update({
      where: { id: resetToken.id },
      data: { usedAt: new Date() },
    }),
  ]);

  return { ok: true, redirectTo: "/login?reset=1" };
}

/* â”€â”€ Email verification â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */

const VERIFY_TOKEN_EXPIRY_DAYS = 7;

async function sendVerificationEmail(userId: bigint, email: string, _name: string) {
  await prisma.emailVerificationToken.deleteMany({ where: { userId } });

  const token = generateSecureToken();
  const expiresAt = new Date(Date.now() + VERIFY_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

  await prisma.emailVerificationToken.create({
    data: { userId, token, expiresAt, createdAt: new Date() },
  });

  const baseUrl = getBaseUrl();
  const verifyUrl = `${baseUrl}/verify-email?token=${token}`;
  const emailHtml = buildEmailVerificationEmail(verifyUrl);

  await sendEmail({
    to: email,
    subject: "Lumi Beauty â€” XÃ¡c minh Ä‘á»‹a chá»‰ email",
    html: emailHtml.html,
    text: emailHtml.text,
  });
}

export type VerifyEmailResult =
  | { ok: true; verified: boolean }
  | { ok: false; message: string };

/**
 * Consume an email verification token and mark the user as verified.
 * Single-use: token is deleted after use.
 */
export async function verifyEmailAction(token: string): Promise<VerifyEmailResult> {
  if (!token) return { ok: false, message: "Token khÃ´ng há»£p lá»‡." };

  const verifyToken = await prisma.emailVerificationToken.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!verifyToken) {
    return { ok: false, message: "LiÃªn káº¿t xÃ¡c minh khÃ´ng há»£p lá»‡ hoáº·c Ä‘Ã£ háº¿t háº¡n." };
  }

  if (verifyToken.user.emailVerifiedAt) {
    return { ok: true, verified: true };
  }

  if (verifyToken.expiresAt < new Date()) {
    return { ok: false, message: "LiÃªn káº¿t xÃ¡c minh Ä‘Ã£ háº¿t háº¡n. Vui lÃ²ng yÃªu cáº§u gá»­i láº¡i." };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: verifyToken.userId },
      data: { emailVerifiedAt: new Date() },
    }),
    prisma.emailVerificationToken.delete({
      where: { id: verifyToken.id },
    }),
  ]);

  return { ok: true, verified: true };
}

export type ResendVerificationResult =
  | { ok: true; message: string }
  | { ok: false; message: string };

/**
 * Resend a verification email to the currently logged-in user.
 * Safe: returns ok:true even if the account is already verified.
 * Rate-limited: 3 per user per 15 minutes.
 */
export async function resendVerificationEmailAction(): Promise<ResendVerificationResult> {
  const { requireUser } = await import("@/lib/auth");
  const user = await requireUser().catch(() => null);

  if (!user) return { ok: false, message: "Vui lÃ²ng Ä‘Äƒng nháº­p Ä‘á»ƒ gá»­i láº¡i email xÃ¡c minh." };

  if (user.emailVerifiedAt) {
    return { ok: true, message: "Email cá»§a báº¡n Ä‘Ã£ Ä‘Æ°á»£c xÃ¡c minh." };
  }

  const key = `verify:${user.id.toString()}`;
  const limit = await checkRateLimit(key, 3, 15 * 60 * 1000);
  if (!limit.allowed) {
    return { ok: false, message: rateLimitMessage(limit.retryAfterSeconds) };
  }

  try {
    await sendVerificationEmail(user.id, user.email, user.name);
    return { ok: true, message: "Email xÃ¡c minh Ä‘Ã£ Ä‘Æ°á»£c gá»­i. Vui lÃ²ng kiá»ƒm tra há»™p thÆ°." };
  } catch (err) {
    console.error("[resendVerificationEmailAction]", err);
    return { ok: false, message: "KhÃ´ng thá»ƒ gá»­i email. Vui lÃ²ng thá»­ láº¡i sau." };
  }
}

