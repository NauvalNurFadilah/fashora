import crypto from "crypto";
import Midtrans from "midtrans-client";
import { env } from "./env";

export const snap = new Midtrans.Snap({
  isProduction: env.midtransIsProduction,
  serverKey: env.midtransServerKey,
  clientKey: env.midtransClientKey,
});

export const verifyMidtransSignature = (
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string
): boolean => {
  if (!env.midtransServerKey || !signatureKey) return false;
  const payload = `${orderId}${statusCode}${grossAmount}${env.midtransServerKey}`;
  const expected = crypto.createHash("sha512").update(payload).digest("hex");
  return expected === signatureKey;
};
