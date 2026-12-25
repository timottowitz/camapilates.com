// Member sign-in by emailed code. Knowing someone's address is not enough to see their name or
// enrollment: the person has to receive the code sent there.
import { v } from 'convex/values';
import { internal } from './_generated/api';
import { action, internalAction, internalMutation, internalQuery, mutation, type QueryCtx } from './_generated/server';
import { emailShell, sendEmail } from './lib/orderEmail';

const CODE_MINUTES = 10;
const MAX_TRIES = 5;
const CODES_PER_HOUR = 5;
const SESSION_DAYS = 30;
const HOUR = 60 * 60 * 1000;

const clean = (email: string) => email.trim().toLowerCase().slice(0, 254);

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function findMember(ctx: QueryCtx, email: string) {
  const payment = await ctx.db.query('whopPayments').withIndex('by_email', (q) => q.eq('email', email)).order('desc').first();
  if (payment?.paymentStatus === 'completed') {
    return {
      type: 'paid_member',
      planId: payment.planId,
      planName: payment.planName,
      fullName: payment.fullName || 'Alumna Verificada',
      cohort: payment.cohort || '2026',
    };
  }
  const reg = await ctx.db.query('certificationPreRegistrations').withIndex('by_email', (q) => q.eq('email', email)).first();
  if (!reg) return null;
  return {
    type: reg.status === 'enrolled' ? 'enrolled_student' : 'preregistered',
    planId: 'plan_waitlist',
    planName: reg.status === 'enrolled' ? 'Alumna Matriculada' : 'Lista de Espera 50% OFF',
    fullName: reg.fullName || 'Aspirante Registrada',
    cohort: reg.selectedCohort || '2026',
  };
}

// Stores a new code and mails it, only to a member and only a few times an hour.
export const storeCode = internalMutation({
  args: { email: v.string(), code: v.string() },
  handler: async (ctx, { email, code }) => {
    if (!(await findMember(ctx, email))) return false;
    const now = Date.now();
    const row = await ctx.db.query('memberCodes').withIndex('by_email', (q) => q.eq('email', email)).unique();
    const windowStart = row && now - row.windowStart < HOUR ? row.windowStart : now;
    const sent = row && windowStart === row.windowStart ? row.sent : 0;
    if (sent >= CODES_PER_HOUR || (row && now - row.sentAt < 60_000)) return false;

    const next = {
      email,
      codeHash: await sha256(`${email}:${code}`),
      expiresAt: now + CODE_MINUTES * 60_000,
      tries: 0,
      sentAt: now,
      windowStart,
      sent: sent + 1,
    };
    if (row) await ctx.db.patch(row._id, next);
    else await ctx.db.insert('memberCodes', next);
    await ctx.scheduler.runAfter(0, internal.memberAccess.mailCode, { email, code });
    return true;
  },
});

export const mailCode = internalAction({
  args: { email: v.string(), code: v.string() },
  handler: async (_ctx, { email, code }) =>
    sendEmail(
      email,
      `${code} es tu código de acceso | Edelweiss Pilates`,
      emailShell(`
  <p>Tu código para entrar al área de alumnas es:</p>
  <p style="font-size: 32px; letter-spacing: 6px; margin: 8px 0;"><strong>${code}</strong></p>
  <p>Vale ${CODE_MINUTES} minutos. Si no lo pediste, ignora este correo.</p>`),
    ),
});

// The answer is the same whether or not the address belongs to a member.
export const requestCode = action({
  args: { email: v.string() },
  handler: async (ctx, { email }): Promise<{ ok: true }> => {
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
    await ctx.runMutation(internal.memberAccess.storeCode, { email: clean(email), code });
    return { ok: true };
  },
});

export const confirmCode = mutation({
  args: { email: v.string(), code: v.string() },
  handler: async (ctx, args) => {
    const email = clean(args.email);
    const row = await ctx.db.query('memberCodes').withIndex('by_email', (q) => q.eq('email', email)).unique();
    const failed = { ok: false as const };
    if (!row || !row.codeHash || row.expiresAt < Date.now() || row.tries >= MAX_TRIES) return failed;
    if (row.codeHash !== (await sha256(`${email}:${args.code.trim()}`))) {
      await ctx.db.patch(row._id, { tries: row.tries + 1 });
      return failed;
    }
    const member = await findMember(ctx, email);
    if (!member) return failed;

    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const session = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    await ctx.db.patch(row._id, {
      codeHash: undefined,
      sessionHash: await sha256(session),
      sessionExpiresAt: Date.now() + SESSION_DAYS * 24 * HOUR,
    });
    return { ok: true as const, session, member };
  },
});

// The address a signed-in browser belongs to, or null once the session is unknown or expired.
export async function sessionEmail(ctx: QueryCtx, session: string): Promise<string | null> {
  const sessionHash = await sha256(session);
  const row = await ctx.db.query('memberCodes').withIndex('by_session', (q) => q.eq('sessionHash', sessionHash)).first();
  return row && (row.sessionExpiresAt ?? 0) > Date.now() ? row.email : null;
}

export const hasSession = internalQuery({
  args: { session: v.string() },
  handler: async (ctx, { session }) => Boolean(await sessionEmail(ctx, session)),
});
