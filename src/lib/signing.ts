/**
 * What happens when a creator signs or declines their contract (SP-117). Server only. The PandaDoc
 * webhook runs it when PandaDoc says so, and the admin panel runs it for a lead still waiting on a
 * signature, in case that call never came through (PandaDoc doesn't try a failed call again).
 */
import { callBackend } from "./backend";
import { contractTypeOf, type ContractType } from "./contract";
import { ENQUIRY_KINDS, type EnquiryKind } from "./enquiries";
import { GROWTH_GUIDE } from "./application";
import { downloadSignedPdf, getDocument } from "./pandadoc";
import { welcomeEmail } from "./welcome";

export type SigningOutcome = "completed" | "declined" | "waiting" | "not ours";

/**
 * Checks a contract in PandaDoc and records the outcome on its lead (named in the contract's metadata;
 * anything else in the account is "not ours"). Signed: the lead moves to Signed and into Signed
 * Talent, the signed PDF goes to Drive, and the creator gets the welcome email. Declined: the lead goes
 * back to Reviewing. Safe to repeat: the backend does each step once.
 * `siteUrl` is any URL on this site (the growth guide is read from it).
 */
export async function recordSigning(docId: string, siteUrl: string, lead?: { kind: EnquiryKind; reference: string }): Promise<SigningOutcome> {
  const doc = await getDocument(docId);
  const meta = doc.metadata ?? {};
  const kind = ENQUIRY_KINDS.find((k) => k.id === meta.kind && k.creator)?.id as EnquiryKind | undefined;
  if (!kind || !meta.reference || (lead && (lead.kind !== kind || lead.reference !== meta.reference))) return "not ours";
  if (doc.status === "document.declined") {
    await callBackend("setLeadContract", { kind, reference: meta.reference, status: "Reviewing", columns: [["Contract State", "declined"]] });
    return "declined";
  }
  if (doc.status !== "document.completed") return "waiting";
  const side = ENQUIRY_KINDS.find((k) => k.id === kind)!.side;
  const type = (contractTypeOf(meta.type ?? "") || "Non-exclusive") as ContractType;
  const pdf = (await downloadSignedPdf(docId)).toString("base64");
  const signer = doc.recipients?.[0] as { first_name?: string } | undefined;
  const guideUrl = new URL(GROWTH_GUIDE[side], siteUrl);
  const guide = await fetch(guideUrl).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null);
  const welcome = {
    ...welcomeEmail(side, type, signer?.first_name ?? ""),
    attachments: guide ? [{ name: guideUrl.pathname.split("/").pop(), mimeType: "application/pdf", data: Buffer.from(guide).toString("base64") }] : [],
  };
  await callBackend("contractCompleted", { kind, reference: meta.reference, docId, type, pdf, welcome });
  return "completed";
}
