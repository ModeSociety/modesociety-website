/**
 * The redesign's forms (mockup scripts in public/site/media/*.js and the privacy page) send through
 * the site's existing endpoints, so every submission still lands in the admin panel's Leads, the
 * Google Sheet and the team's emails exactly as before:
 *
 * - For talent (9 steps)  → /api/forms/creator (uploads via /api/forms/upload)
 * - For brands (3 steps)  → /api/forms/brand
 * - Privacy request       → /api/forms/brand, marked PRIVACY REQUEST (there is no privacy endpoint yet)
 */
import { APP_OPTIONS, blankApplication, type Application } from "@/lib/application";
import { SERVICES } from "@/lib/forms";
import { encodeFile, postJson } from "@/lib/upload";

const started = Date.now();
const elapsed = () => Date.now() - started;

const vals = (f: HTMLFormElement, name: string) =>
  [...f.querySelectorAll<HTMLInputElement>(`[name="${name}"]`)].filter((x) => x.checked).map((x) => x.value);
const val = (f: HTMLFormElement, name: string) => {
  const el = f.querySelector<HTMLInputElement>(`[name="${name}"]`);
  if (!el) return "";
  if (el.type === "radio" || el.type === "checkbox") return vals(f, name)[0] || "";
  return el.value.trim();
};
const honey = (f: HTMLFormElement) => f.querySelector<HTMLInputElement>('[name="website_url"]')?.value || "";

async function upload(file: File, maxDim = 2400, quality = 0.86) {
  const enc = await encodeFile(file, maxDim, quality);
  const { fileId } = await postJson<{ fileId: string }>("/api/forms/upload", { filename: enc.filename, mimeType: enc.mimeType, data: enc.data });
  return fileId;
}

/** The profile photo's square crop (centre), which the admin panel shows as the creator's thumbnail. */
async function squareThumb(file: File): Promise<File> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height);
  const c = document.createElement("canvas");
  c.width = c.height = Math.min(512, s);
  c.getContext("2d")!.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, c.width, c.height);
  const blob = await new Promise<Blob>((r) => c.toBlob((b) => r(b!), "image/jpeg", 0.9));
  return new File([blob], "profile-thumbnail.jpg", { type: "image/jpeg" });
}

async function creator(f: HTMLFormElement, photos: File[]) {
  const based = val(f, "based") as Application["based"];
  const country = based === "Australia" ? "Australia" : val(f, "country");
  const region = based === "Australia" ? val(f, "au_state") : country === "United States" ? val(f, "us_state") : val(f, "region");
  const others: Application["others"] = [];
  for (let k = 1; k <= 6; k++) {
    const platform = val(f, `plat${k}`);
    if (platform) others.push({ platform, link: val(f, `plat${k}_link`), followers: val(f, `plat${k}_followers`) });
  }
  const filesOf = (name: string) => [...(f.querySelector<HTMLInputElement>(`[name="${name}"]`)?.files || [])];
  const photoIds = await Promise.all(photos.slice(0, 6).map((p) => upload(p)));
  const profileThumb = photos[0] ? await upload(await squareThumb(photos[0]), 512, 0.9) : "";
  const screenshots = await Promise.all(filesOf("insights").slice(0, 6).map((p) => upload(p)));
  const kit = filesOf("media_kit")[0];
  const mediaKit = kit ? await upload(kit) : val(f, "media_kit_link");
  const opts = APP_OPTIONS.talent;
  const allTicked = [0, 1, 2, 3, 4].every((i) => f.querySelector<HTMLInputElement>(`[name="agree${i}"]`)?.checked);
  const found = val(f, "found");
  const a: Application = {
    ...blankApplication(),
    legalName: val(f, "legal"),
    creatorName: val(f, "creator"),
    email: val(f, "email"),
    mobile: val(f, "mobile"),
    dob: val(f, "dob"),
    guardianName: val(f, "g_name"),
    guardianEmail: val(f, "g_email"),
    guardianPhone: val(f, "g_phone"),
    based,
    country,
    region,
    uaePermit: val(f, "uae_permit"),
    addressType: val(f, "addr_type") as Application["addressType"],
    address1: val(f, "address1"),
    address2: val(f, "address2"),
    suburb: val(f, "suburb"),
    postcode: val(f, "postcode"),
    photos: photoIds,
    profileThumb,
    mainPlatform: val(f, "main_platform"),
    mainLink: val(f, "main_link"),
    mainFollowers: val(f, "main_followers"),
    avgViews: val(f, "avg_views"),
    others,
    mediaKit,
    screenshots,
    niches: vals(f, "niche"),
    work: vals(f, "work"),
    audienceCountry: val(f, "aud_country"),
    adultShare: val(f, "adult_share"),
    collaborations: val(f, "collabs"),
    represented: val(f, "represented") as Application["represented"],
    agency: val(f, "rep_name"),
    discovery: found,
    referrer: val(f, "referrer"),
    discoveryOther: found === "Other" ? "Other (not specified on the form)" : "",
    representation: val(f, "rep") === "Exclusive" ? "Exclusive (20% commission)" : "Non-exclusive (30% commission)",
    agreements: allTicked ? [...opts.agreements] : [],
    tips: Boolean(f.querySelector<HTMLInputElement>('[name="tips"]')?.checked),
  };
  return postJson<{ reference: string }>("/api/forms/creator", { side: "talent", application: a, website_url: honey(f), elapsed: elapsed() });
}

async function brand(f: HTMLFormElement) {
  const picked = vals(f, "services");
  const funding = val(f, "funding");
  const found = val(f, "found");
  const message = val(f, "more");
  const project = [
    message || "(no message)",
    "",
    `Services: ${picked.join(", ") || "none chosen"}`,
    `Needs funding: ${funding || "-"}`,
    `Found us: ${found || "-"}`,
    "Enquiry terms: agreed",
  ].join("\n");
  const fields = {
    brand: val(f, "brand"),
    website: val(f, "site"),
    name: val(f, "name"),
    email: val(f, "email"),
    services: picked.filter((s) => (SERVICES as readonly string[]).includes(s)),
    project,
    budget: val(f, "budget"),
    timeline: val(f, "timeline"),
    notes: `Funding: ${funding || "-"} · Found us: ${found || "-"}`.slice(0, 200),
  };
  return postJson<{ reference: string }>("/api/forms/brand", { fields, website_url: honey(f), elapsed: elapsed() });
}

async function privacy(f: HTMLFormElement) {
  const fields = {
    brand: `PRIVACY REQUEST: ${val(f, "name")}`,
    website: "Privacy request (website privacy page)",
    name: val(f, "name"),
    email: val(f, "email"),
    services: [],
    project: [
      "PRIVACY REQUEST from the Privacy Policy page (not a brand enquiry).",
      `Who: ${val(f, "who") || "-"}`,
      `Request: ${vals(f, "req").join(", ") || "-"}`,
      "",
      val(f, "details") || "(no details)",
    ].join("\n"),
    budget: "Not sure yet",
    timeline: "As soon as possible",
    notes: "Privacy request",
  };
  return postJson<{ reference: string }>("/api/forms/brand", { fields, website_url: honey(f), elapsed: Math.max(elapsed(), 8_000) });
}

export const mockForms = { creator, brand, privacy };
