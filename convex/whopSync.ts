// Course and membership sales, learned by asking Whop's API with our key. Nothing calls in, so
// there is no webhook to forge and no port to open. Order payments are settled in orderPayments.ts.
import { v } from 'convex/values';
import { internal } from './_generated/api';
import { internalAction } from './_generated/server';
import { WHOP_ACCOUNT_ID, isPaid, money, whop } from './orderPayments';

const WINDOW_MS = 14 * 24 * 60 * 60 * 1000;

const PLAN_NAMES: Record<string, string> = {
  plan_YzaZpRKnkEZ63: 'Curso de Pilates en línea',
  plan_UhtJhB86yvRil: 'Pre-reserva Sede Querétaro ($400 MXN)',
  plan_EWWSjvyc3X7Nb: 'Pre-reserva Sede Monterrey ($400 MXN)',
  plan_PhK89KCzisw49: 'Pre-reserva Oficial ($400 MXN)',
  plan_tUBQoR2eJxv5v: 'Apartado Oficial de Lugar ($4,500 MXN)',
  plan_hqgjSBEjElw3C: 'Certificación Completa Reformer (48 Horas)',
  plan_QGF4bCYeJj2Nr: 'Curso Online 10 Módulos + Certificado Digital',
  plan_ojBC2a7IkCXNT: 'Pase VIP Info Day & Acceso Comunidad Whop',
};
const COHORTS: Record<string, string> = {
  plan_UhtJhB86yvRil: 'queretaro-nov-2026',
  plan_EWWSjvyc3X7Nb: 'monterrey-dec-jan-2026-2027',
};

type Sale = Parameters<typeof isPaid>[0] & {
  customer_email?: string | null;
  variant_id?: string | null;
  user?: { id?: string; name?: string | null; username?: string | null } | null;
};

export const recent = internalAction({
  // dryRun reports what would be recorded, without names or addresses.
  args: { dryRun: v.optional(v.boolean()) },
  handler: async (ctx, { dryRun }) => {
    const result = await whop(`/payments?account_id=${WHOP_ACCOUNT_ID}&first=50`);
    if (!result.ok) {
      console.error('Whop sales check failed:', result.status);
      return { ok: false as const, status: result.status };
    }
    const listed = result.body as { data?: Sale[] } | Sale[];
    const payments = Array.isArray(listed) ? listed : (listed.data ?? []);
    const sales = payments.filter(
      (p) => isPaid(p) && !p.metadata?.order_number && Date.parse(p.paid_at ?? '') > Date.now() - WINDOW_MS,
    );

    let recorded = 0;
    let withoutEmail = 0;
    for (const sale of sales) {
      const email = sale.customer_email;
      if (!email) {
        withoutEmail += 1;
        continue;
      }
      if (dryRun) continue;
      const planId = sale.variant_id ?? 'whop-plan';
      await ctx.runMutation(internal.whopPayments.recordPayment, {
        email,
        fullName: sale.user?.name ?? sale.user?.username ?? undefined,
        planId,
        planName: PLAN_NAMES[planId] ?? 'Whop Membership',
        amount: money(sale.total) || 0,
        currency: sale.currency ?? 'mxn',
        receiptId: sale.id,
        whopUserId: sale.user?.id,
        cohort: COHORTS[planId],
        source: 'whop-api',
      });
      recorded += 1;
    }
    if (withoutEmail) console.error(`Whop sales check: ${withoutEmail} paid sales came without an email address`);
    return { ok: true as const, listed: payments.length, sales: sales.length, recorded, withoutEmail };
  },
});
