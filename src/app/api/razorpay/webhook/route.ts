import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markPaid } from "@/lib/payments";

export const runtime = "nodejs";

/**
 * Razorpay webhook (Dashboard → Webhooks → URL: https://<site>/api/razorpay/webhook,
 * events: payment.captured, order.paid, payment.failed; secret = RAZORPAY_WEBHOOK_SECRET).
 * Confirms payments even if the visitor closed the browser before the checkout callback ran.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "")) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }
  const body = JSON.parse(raw);
  const payment = body?.payload?.payment?.entity;
  const orderId: string | undefined = payment?.order_id ?? body?.payload?.order?.entity?.id;
  if (!orderId) return NextResponse.json({ ok: true });
  if (body.event === "payment.captured" || body.event === "order.paid") await markPaid(orderId, payment?.id ?? "");
  else if (body.event === "payment.failed") await prisma.payment.updateMany({ where: { orderId, status: "created" }, data: { status: "failed" } });
  return NextResponse.json({ ok: true });
}
