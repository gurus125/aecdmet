"use server";

import { prisma } from "@/lib/db";
import { createOrder, razorpayConfigured, verifyCheckoutSignature } from "@/lib/razorpay";
import { markPaid } from "@/lib/payments";
import { rateLimited } from "@/lib/ratelimit";

export async function startPayment(token: string) {
  if (!razorpayConfigured()) return { error: "Online payment is not available right now. Please contact the association." };
  if (await rateLimited("pay", 20)) return { error: "Too many attempts. Please try again later." };
  const a = await prisma.membershipApplication.findFirst({ where: { payToken: token } });
  if (!a || a.amount <= 0) return { error: "This payment link is not valid." };
  if (a.paid) return { error: "This application has already been paid." };
  try {
    const order = await createOrder(a.amount * 100, `app_${a.id}`, { applicationId: a.id, name: a.fullName, email: a.email });
    await prisma.payment.create({
      data: { applicationId: a.id, name: a.fullName, email: a.email, phone: a.phone, amount: order.amount, orderId: order.id },
    });
    return { orderId: order.id, amount: order.amount, keyId: process.env.RAZORPAY_KEY_ID!, name: a.fullName, email: a.email, phone: a.phone, description: `${a.category} membership` };
  } catch (e) {
    console.error("[pay]", (e as Error).message);
    return { error: "Could not start the payment. Please try again in a moment." };
  }
}

export async function confirmPayment(orderId: string, paymentId: string, signature: string) {
  if (!verifyCheckoutSignature(orderId, paymentId, signature)) return { ok: false, error: "Payment could not be verified." };
  await markPaid(orderId, paymentId);
  return { ok: true };
}

export async function paymentFailed(orderId: string) {
  await prisma.payment.updateMany({ where: { orderId, status: "created" }, data: { status: "failed" } });
}
