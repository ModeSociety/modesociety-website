import { createHmac, timingSafeEqual } from "node:crypto";
import { leadsChanged } from "@/lib/leads";
import { recordSigning } from "@/lib/signing";

/** a signed PDF (ready a few seconds after signing) and the email with the guide take a while */
export const maxDuration = 60;

type Event = { event?: string; data?: { id?: string; status?: string } };

/** PandaDoc's signature: HMAC-SHA256 of the raw body with the webhook's shared key, hex, in ?signature=. */
function signedByPandaDoc(raw: string, signature: string | null) {
  const key = process.env.PANDADOC_WEBHOOK_KEY?.trim();
  if (!key || !signature) return false;
  const want = Buffer.from(createHmac("sha256", key).update(raw, "utf8").digest("hex"));
  const got = Buffer.from(signature);
  return want.length === got.length && timingSafeEqual(want, got);
}

/**
 * PandaDoc tells the website when a contract changes status (SP-117). Only calls signed with the shared
 * key are accepted. A signed or declined contract is recorded on its lead (see recordSigning); the
 * admin panel checks again for any call that fails.
 */
export async function POST(req: Request) {
  const raw = await req.text();
  if (!signedByPandaDoc(raw, new URL(req.url).searchParams.get("signature"))) return new Response("Invalid signature", { status: 401 });
  let events: Event[];
  try {
    const body = JSON.parse(raw);
    events = Array.isArray(body) ? body : [body];
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  for (const ev of events) {
    const id = ev.data?.id;
    const status = ev.data?.status;
    if (ev.event !== "document_state_changed" || !id || (status !== "document.completed" && status !== "document.declined")) continue;
    try {
      const outcome = await recordSigning(id, req.url);
      if (outcome === "completed" || outcome === "declined") leadsChanged();
    } catch (err) {
      console.error(`[pandadoc webhook] ${status} ${id}:`, (err as Error).message);
      return new Response("Not processed", { status: 500 });
    }
  }
  return Response.json({ ok: true });
}
