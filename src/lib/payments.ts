import "server-only";
import { prisma } from "./db";
import { button, layout, notifyAdmins, sendEmail, table, escapeHtml } from "./email";
import { siteOrigin } from "./site";

/** Marks a payment (and its application/member) as paid. Idempotent — safe to call from both checkout and webhook. */
export async function markPaid(orderId: string, paymentId: string) {
  const p = await prisma.payment.findUnique({ where: { orderId } });
  if (!p || p.status === "paid") return p;
  const paid = await prisma.payment.update({ where: { orderId }, data: { status: "paid", paymentId } });
  if (p.applicationId) {
    const a = await prisma.membershipApplication.update({ where: { id: p.applicationId }, data: { paid: true } });
    if (a.memberId) await prisma.member.update({ where: { id: a.memberId }, data: { feePaid: true } }).catch(() => {});
  }
  const rupees = `₹${(p.amount / 100).toLocaleString("en-IN")}`;
  const rows = table([
    ["Paid by", p.name],
    ["Amount", rupees],
    ["Razorpay payment ID", paymentId],
    ["Order ID", orderId],
    ["Date", new Date().toLocaleString("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" })],
  ]);
  const origin = await siteOrigin();
  await Promise.all([
    p.email &&
      sendEmail({
        to: p.email,
        subject: "Payment received — AEC-DMET membership",
        html: layout("Payment received", `<p>Dear ${escapeHtml(p.name)},</p><p>Thank you — we have received your membership fee. Please keep this email as your receipt.</p>${rows}`),
      }),
    notifyAdmins(`Membership fee received: ${rupees} from ${p.name}`, "Payment received", `${rows}${button(`${origin}/admin/payments`, "View payments")}`),
  ]);
  return paid;
}
