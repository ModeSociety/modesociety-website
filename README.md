# Mode Society — website

The website for [Mode Society](https://www.modesociety.com.au), an Australian boutique talent & creator agency.
It's an animated, playable site with a simple admin panel. All content and form submissions live in **Google Drive + Google Sheets**, so there's no database to run.

```
Visitor ──► Next.js site (Vercel) ──► Google Apps Script web app ──► Google Drive folder
                    ▲                  (runs as the Drive owner)       ├─ Mode Society — Website Data (Sheet)
Admin ─ Google sign-in ─┘                                              ├─ Home Page 1 / 2 / 3, About Us 1, Instagram, Services, Our Work, Featured In, Intro Video/…
                                                                       ├─ Website Images/<slot>/…   (admin uploads)
                                                                       ├─ Talent Applications/<date — name>/…
                                                                       └─ _Incoming Uploads (auto-cleaned)
```


> **Redesign, 3 Dec 2026.** The public Mode Society pages (Home, Services, About, For brands, For talent, Get in touch, Privacy) now draw Asha's approved redesign mockup (28 Nov 2026) as designed: each page's markup, styles and scripts are in `src/site/pages/*.ts`, rendered by `src/components/site/MockPage.tsx`, with media in `public/site/media/`. `scripts/port-mockup.py` re-makes them from the mockup's `site/` folder. Our work and Featured in are removed (they redirect home). The forms still post to `/api/forms/*` (`src/components/site/mockForms.ts`), so Leads, the Sheet and the emails work as before; the privacy request form arrives as a Brand calls lead marked PRIVACY REQUEST until it has its own endpoint. **Not yet connected:** the admin panel's Pages & text, page builder, Images and Colours & fonts no longer change these pages (to be reconnected later). `/admin` and ModeSociety Tech (`/tech`, modesocietytech.com) are unchanged.

> **Speed, 3 Dec 2026.** Photos are WebP sized for their slot (the floating Home photos use `public/site/media/thumbs/`), videos are re-compressed with a still frame each, and `src/components/site/onScreenVideos.ts` plays a video only while it's on screen (none for reduced motion or data saver). The floating photos and the logo glitches only work while they're on screen / once per frame. All of it is done by `scripts/port-mockup.py` (needs ffmpeg), so a re-port stays fast.

---

## Feature walkthrough

Style: editorial, like a fashion magazine. A white `#FFFFFF` page with burgundy `#7F090D` type; some sections are solid burgundy ("What we bring to the table", "What you can expect from us", the footer, which rises out of a band of halftone dots). Headlines are tall condensed capitals (**Anton**) with an italic serif accent (**Instrument Serif**), small labels and buttons are monospace (**IBM Plex Mono**), and body text is **Inter Tight**. Sections open with a numbered rule, e.g. *(01) The agency ——— Boutique · female-led · Melbourne*. A red `#AA1F1F` marker circles *fit* in the hero, underlines a phrase or two in body text and strikes through the creators' frustrations on For talent, and photos carry a light film grain. The look comes from the client's Pinterest moodboard (*Mode Society → Website*).

### The public site

| Where | What it does |
| --- | --- |
| **Header** | The logo on the left; text links (About us · For brands · For talent · Services · Our work · Featured in) and a **Contact us** button on the right. Since 17 Nov 2026 nothing links to ModeSociety Tech: the two businesses are separate (no Talent | Tech switch, no Tech item in the menu or footer). Smaller screens get a menu button that opens a full-screen burgundy index of every page. |
| **Home: hero** | A magazine-cover masthead: *MODE SOCIETY* set edge to edge across the top (stacked on phones, with the tagline and buttons straight underneath and the photos landing below them) with small cover lines above it. Over it is the interactive wall, defaulting to **Gravity**: polaroids tumble in from above and pile up, then visitors can grab and throw them. The drop waits until the intro curtain has lifted and the first photos have loaded, so it's always seen (on phones it used to finish behind the curtain). Pinboard, Scatter and Orbit can be chosen in the admin panel instead; in Pinboard, double-click a card to unpin it and carry it back up the board to pin it again. Visitors can't switch modes. |
| **Home: intro film** | *Meet Mode Society.*: a landscape film under the hero, playing muted as a preview until someone presses **Play with sound**. It comes from the Drive folder *Intro Video*, or from a YouTube or Vimeo link pasted under *Pages & text → Home → Intro film*. Hidden until there's a film. |
| **Home: the agency** | A 3D orbit of creator videos (from the Drive folder *Home Page 2*) beside the "external PR team" intro and a **Get to know us** button. |
| **Home: services** | Four white cards on burgundy (Influencer campaigns, UGC content, Event guest lists, Funding), each with its name at the top and a small number at the foot, dealt out as you scroll. Hover (or tap) a card to flip it and read more. Funding links to Grant Help. |
| **Home: selected work** | Four pieces from the *Our work* gallery under "Selected work.", linking to the Our work page. |
| **Brands** | "Brands", with "our creators have worked with" underneath, then a two-row slideshow of logos sliding in opposite directions. Add as many logos as you like in the admin panel (or the Drive folder *Home Page 3*). |
| **Featured in (home)** | "As seen in.": the publication logos and the three latest features (cover photo, publication, headline, a short teaser and **Read more**). Hidden until there's at least one press logo or feature. |
| **Let's work together** | For brands / For talent as big type rows (the default **Type reveal** style); Split, Tilt and Blinds are alternatives in the admin panel. |
| **Results infographic** | An animated sales line, bar comparisons and spend rings comparing returns with Mode Society against an in-house marketer, plus a table view. *The figures are illustrative until real ones are added in `src/lib/content.ts`.* |
| **Footer** | Solid burgundy, with a band of halftone dots above it that grows out of the page into the footer. It has "We'll bring it to life.", an enquiry button (no public email), Instagram, TikTok and LinkedIn icons, **Mode Society Pty Ltd**, and the logo in white animating letter by letter (Magnetic / Swing / Static). |
| **About us** (`/about`) | The quote; *Our story* and *What we are* drop-downs; the team photo (Drive folder *About Us 1*); "Creators your customers actually trust." with the services as drop-downs beside the video orbit; then the infographic and the swipe cards. |
| **For brands** (`/work-with-us`) | "Let's work together." with the PR-team intro and an Instagram grid (Drive folder *Instagram*). Then the four services, the quote, *What you can expect from us* swipe cards, the infographic and the brand logos. The **Book a call** form sits at the bottom. |
| **For talent** (`/apply-to-be-a-creator`) | "Thinking of signing?", the struck-through frustrations (now quicker), what to expect from signing to getting paid, what we do for you, flexible representation and the brand logos. The **Apply now** form sits at the bottom. |
| **Services** (`/services`) | Asha's priced services for creators and brands (18 Nov 2026): the title *Grow with intention*, the intro, then one card per service with its tiers (name, price in AUD + GST, what's included), a *Free for exclusive creators* badge on the two strategy services, a note where the copy has one, and the footer note. Every tier has a **Book now** button (see *Service bookings* below). Services, tiers, prices and the badge are edited in Pages & text → Services → *Services and prices*, which also has **How the services are shown**: *Animated* (the page's original look, the default: one service at a time beside the pinwheel, each tier a step with its price and Book now; the arrows, swipe or the names underneath move between services) or *Cards* (every service at once). The old step-by-step brand services are still in the Pages library as *Services, step by step*. |
| **Our work** (`/our-work`) | "Work/ archive": a contents-style index of the brands our creators have worked with (from the brand logos) beside a gallery of campaign photos and videos, each captioned *001 — …* from its file name. Admin slot *Our work — gallery* / Drive folder *Our Work*. Ends with "Want to be next?". |
| **Featured in** (`/featured-in`) | "Featured in." over a blurred red *Press*, then the publication logos (admin slot *Featured in — press logos* / Drive folder *Featured In*) and every feature, the newest one large. Each feature opens its own page (`/featured-in/<name>`) with the headline, cover photo, the full article, more photos, a link to the original and *More features*. Features are written in the admin panel's **Featured in** tab. Until there's one, the page says the press page is on its way and shows the brands our creators have worked with. |
| **Contact us** (`/get-in-touch`) | Two cards: For talent and For brands. Picking one opens its form. `/contact` and the retired `/partner-with-us` redirect here. |
| **Forms** | **Talent**: what you do; each channel with its follower count and engagement screenshots; niche; what you want from an agency; whether you're signed elsewhere; 18+ consent. **Book a call**: brand, website/Instagram, services, project, budget, timeline. Both end with "Thanks! We'll be in touch." |
| **Everywhere** | Smooth scrolling and the normal system cursor. Visitors with *reduced motion* switched on get a calm, static version. |

### The creator application (both sites)

Since 17 Nov 2026 one application, which is also the onboarding form, serves both businesses (Asha's *Creator_Application_Form_and_Terms*): on Mode Society's *For talent* page and *Get in touch → talent*, and in the Tech contact section's creator tab. Nine steps with a progress bar; Next stays disabled until the step is valid (what's missing is listed), and the answers are kept in the browser if it closes (photos aren't): About you (under 18 asks for a guardian) · Where you're based (eligible countries and blocked regions from *Applications*; a blocked one shows Asha's red *Unable to sign*; UAE needs a permit number) · Postal address for PR packages · Headshots (1–6, at least 1080 × 1080 px; the first is the profile photo, cropped in a circle) · Socials (a link or @handle, saved as the profile link; media kit PDF up to 3 MB or a link) · Content (Tech adds games and setup) · Discovery · Representation (exclusive 20% / non-exclusive 30%, with Asha's explanation behind (i)) · Agreements (five required ticks, the terms in a pop-up). The server checks every step again (`src/lib/application.ts`, shared with the form), saves a consent record (time, IP, terms version) and the NSW / QLD / International tags, and writes the row by column name (`submitCreator`). The applicant sees Asha's thank-you and the site's Creator Growth Guide (`public/guides`), and gets one auto-reply with the guide's link.

### ModeSociety Tech: `/tech`

The gaming & tech side of Mode Society: streamers, content creators and esports athletes, and the gaming, tech and telco brands that work with them. Since 6 Nov 2026 it is **one page** in Asha's v3.5 design (hand-off and mockup in `C:\MS Edits\Edit 5\ModeSocietyTech-Redesign-v3.5`): a video-game UI made of frosted glass, with pixel stepped corners, keycap buttons, a pixel cursor, a boot-style loader and a scroll *XP* meter. Type: Schibsted Grotesk 900, Martian Mono and Press Start 2P (the *pixel* words, typed between `*stars*`). Rules from Asha: no chrome or liquid-metal effects, no barcodes, serial numbers or star dingbats, no AI imagery, no game screenshots or footage.

Top to bottom: the loader; the nav (logo, the 20-segment XP meter, a keycap **MENU** that opens one frosted glass screen with links 01–05 and the two buttons; it closes with ×, the backdrop, Esc or a link; no Talent | Tech switch); the hero (*Not just gaming.*, status chips, the P1 brands / P2 creators cards); the lime and ink ticker; the welcome film; *Who we are* (`#who`); *Campaigns* (`#campaigns`, four frosted glass objects drawn with SVG clip paths and a blur filter); *What we run* (`#services`, the bento); *House rules*; *Get in touch* (`#contact`); *Questions* (`#faq`); the footer (socials in Asha's order: X, Discord, Instagram, TikTok, LinkedIn, Facebook; a link left empty is hidden; no link back to Mode Society).

**The welcome film** (Asha's *Welcome to Mode Society Tech*, 55 s) sits in a frosted glass frame under the ticker. It plays muted on a loop while on screen (not for people who prefer less motion); **Play with sound** plays it from the start with controls. It is built in, re-encoded from the 78 MB Drive original: `public/tech/welcome-1080.mp4` (16 MB), a 720p cut for phones (10 MB) and `welcome-poster.jpg`. To swap it, paste a YouTube, Vimeo, `.mp4` or Google Drive link under *Pages & text → ModeSociety Tech → Home → Welcome film*. A Drive link plays in Drive's own player, because Drive's download address cannot play in a `<video>` on another site (Google marks it same-site only).

**House rules** (`/tech/house-rules`, modesocietytech.com/house-rules once split; 18 Nov 2026): the rules behind the home page's House rules section (18+ creators, audience checks, in-house briefs, disclosed paid posts) and the published no-go sponsors, linked from that section and the footer; words in Pages & text → House rules. The no-go list itself is the House rules section's tags (Home), which also feed the brand form. The rules are built in: the Tech creator application takes 18+ only and asks what share of the creator's audience is 18+ (under 75% is tagged on the lead); the Tech brand form asks brands to confirm they aren't a no-go sponsor, and an enquiry that mentions betting, casinos, case-opening and the like is flagged in Leads (*Screening*) for a person to check.

**Services** (`/tech/services`, modesocietytech.com/services once the domains split): Tech's priced services in the Tech design, the same way as Mode Society's (Pages & text → Services on the Tech side), linked from the menu (*Services & prices*). The menu's section links and the footer buttons lead back to the home page's sections from any Tech page.

**The form**: the *I'm a brand* tab is the brand enquiry from Asha's spec (17 Nov 2026; Tech Brand Enquiries tab). Level 1 is the brand (company, contact, role, work email, optional phone, website, industry, market); level 2 is the campaign (goals, types and platforms, optional creator types and audience, budget in AUD excl. GST, a start date from today, optional details, an optional brief or deck, how they heard about us, and the privacy tick). The brief is a PDF, PPTX or DOCX up to 3 MB uploaded here (Asha's spec allows 25 MB, but uploads pass through the website, which takes 4.5 MB a request), or a link to a bigger one; an uploaded brief goes to *Talent Applications/ModeSociety Tech/Brand Briefs* in Drive and is attached to the email. The page and the server check it with the same rules (`src/lib/tech-brand.ts`). The brand sees Asha's thank-you and gets one auto-reply with the same message (replies go to Tech's contact email); a form sent within 8 seconds of the page opening, or with the hidden field filled in, is thanked and dropped. The *I'm a creator* tab is the creator application (below), Tech's version. Any button with `data-tab="brand|creator"` opens its tab; `/tech#apply` opens the creator tab.

**Editing:** every section is a block in the page builder (*Pages* → Tech → Home), and every word is in *Pages & text* (*ModeSociety Tech* → *Home* and *Shared sections* → *Navigation and loading screen*, *Footer*); the defaults are the design's copy, word for word. The Tech *Colours & fonts* change the design's royal blue, ink, background and fonts. Code: `src/components/tx/`, `src/app/tech/tx.css` (the mockup's CSS, scoped to `.tx`), wording `techSite.*` in `src/lib/copy.ts`.

**Retired:** For brands, For creators, Our talent and Contact redirect to `/tech#campaigns`, `#apply`, `#who` and `#contact`. The landing-only mode and its launch switch are gone. The roster is still kept in the admin panel (*Roster*), but the page doesn't show it.

### The admin panel: `/admin`

Sign in with Google. Only approved accounts get in.

The panel is shared, but it shows one business at a time: **Talent · Tech** at the top switches between them (the panel takes that business's colours and logo: burgundy for Mode Society, navy and royal blue for ModeSociety Tech), and each browser remembers its choice. The panel opens on **Leads** (always one click away in the header); every other section is in the **☰** menu, which slides in from the left. On a computer the menu can stay open beside the page (remembered); on a phone it covers the page and closes after a choice, a tap outside or Esc. The menu's **Links** group (opens and closes, remembered) holds Open Google Sheet, Website folder and, on Talent, Talent applications. On *Tech*, Leads shows only Tech brands and Tech creators, Insights only `/tech` traffic and Tech leads, and Images only the Tech slots. The Roster tab is Tech-only; Animations is talent-only.

- **Pages & text:** the wording of every section on both sites, page by page, under *Mode Society* and *ModeSociety Tech* (*Shared sections* holds the ones that appear on several pages: the services cards, the pull quote, the footer, the form introductions…). Open a section, change it and **Save**; it's live within a few seconds. In headings, each line is a line of the heading and words in `*stars*` get the accent style (the italic serif on the talent site, blue gradient type on Tech). Lists (FAQs, cards, steps, services) can be added to, reordered and deleted; most sections can be switched off with *Show this section on the site*; **Reset to original** brings back the first wording. Saved in the *Content* tab of the Sheet; everything not edited keeps the wording in `src/lib/copy.ts`.
- **Pages (the page builder):** every page on both sites is a list of blocks, top to bottom, laid out like Squarespace. Pick a page, then:
  - **Add** a block: a general one (banner, text, image, image + text, gallery, video, quote, cards, numbers, questions, buttons, brand logos, an enquiry form, space or a line) or any of that side's *designed sections* (the polaroid hero, the flip cards, the character select…), which can also be placed on other pages. Drag or use the arrows to reorder; hide, duplicate or delete with the icons.
  - **Content:** a general block's own heading, text, photos (shown whole, never cropped), buttons and cards. A designed section shows its wording editors from *Pages & text*; wording saves live straight away, wherever the section appears.
  - **Style**, for any block: background (as designed, soft tint, brand colour or any colour), a background photo with a darkening slider, text and accent colours, heading and body fonts, animation (fade up, slide in, zoom, reveal wipe, parallax, or none), space above and below, width, text alignment, and whether it shows on phones, computers or both. A block left alone is drawn exactly as designed.
  - Every change is saved as a **draft** a moment after the last edit, and the **preview** beside the list (computer or phone) reloads with it. Click any words or photo in the preview to open that block with the field selected (hovering names the field); a designed section's photo points to its *Images & video* slot (`src/components/admin/pickField.ts` matches the click against the block's saved words). **Publish** puts the page live; **Discard** throws the draft away; **Back to the original design** removes the page's saved layout.
  - Stored in the *Content* tab: `layout.<page>` (live) and `layoutDraft.<page>` (draft), each a JSON list of blocks. A page with no `layout.` row is drawn as designed. Blocks added with the earlier *Blocks on this page* panel (`blocks.<page>` rows) are carried into the page at the spot they were placed. Code: `src/lib/builder.ts` (block types, styles, default layouts), `src/components/builder/` (drawing), `src/components/admin/BuilderTab.tsx` (editor), `/api/admin/layout`.
  - **Single elements:** click anything in the preview (a button, a heading, a small label, a line, a photo, the nav or the footer) to open just that element: its words (the one field they come from) and its own look: text, background and line colour, font, size, weight, capitals, italic, or hidden. **Select the box around it** steps out to the row or card it sits in (for lines and card backgrounds). The look applies in the preview as it changes. Element styles are saved with the block (`els`, keyed by where the element sits in the block) and written as CSS for that block only; the nav's and footer's are saved per side as `chrome.<side>` / `chromeDraft.<side>` and published with the page. Clicks in the preview never navigate; Alt + click uses the page normally (e.g. to open a dropdown).
  - Every word in the designed sections has a field in *Pages & text*, including the tags in brackets, the counts (`{n} pieces`, `{n} question{s}`), the hover hints, the numbers section's series names, colours, line-chart figures, budget rings and figures table, the navigation (*Navigation*), and Tech's small labels (*Small words*). The section numbers (01, 02…) were removed.
  - An admin who has used the builder browses the site in preview (Next.js draft mode: fresh content, drafts showing), with a bar at the bottom and **Exit preview**.
- **Colours & fonts:** for each side, the main colour, the accent (or text) colour and the background, and the headline, accent and body fonts from a short list of Google fonts that suit the design. A preview card shows the choice before saving, and **Back to original** undoes one. Only what's been changed is written into the pages, so nothing moves until someone edits it. Stored as `theme…` / `techTheme…` rows in the *Settings* tab (options in `src/lib/theme.ts`). The Tech side's 3D m and grid floor keep their blues.
- **Featured in (Talent):** add, edit, reorder or hide press features. Each has the publication, headline, date, a short teaser (for the home page and the list), the full article, a link to the original and photos (the first is the cover). The article is plain text: a blank line starts a new paragraph, `## ` a subheading, `> ` a pull quote, `- ` a bullet, plus `**bold**`, `*italic*` and `[link](https://…)`; **Preview** shows it as it will look. The top three show on the home page. Stored in the *Featured In* tab of the Sheet; photos go into *Website Images/press.photos* in Drive.
- **Roster (Tech):** keeps the ModeSociety Tech roster (not shown on the redesigned page): add, edit, reorder, feature or hide creators, with a photo, @, type, niche, region, each channel's link and follower count (e.g. `84K`) and an optional quote. Below the list are the *For brands* key numbers (combined total views, campaigns delivered). Stored in the *Tech Roster* tab, which can be edited in the Sheet too.
- **Leads** (called Enquiries until 16 Nov 2026): every talent application, brand call booking and Tech brand/creator enquiry, read straight from the Google Sheet, newest first. Each type (e.g. Talent, Brand calls) has one tab per status, each with its count, and search looks inside the open tab; a type shows a *new* count. Open one to read every answer, see a talent's engagement screenshots (shown only to signed-in admins; the files stay private in Drive: the list shows small thumbnails kept by the website; hovering one on a computer shows a zoom window beside the cursor; a click opens it large inside the panel, where the arrows, arrow keys or scroll wheel move through that lead's images and a click outside, × or Esc closes it), follow each channel to the creator's profile (handles become links), email them, or change its status, which is saved back to the Sheet. Tech brand leads list Asha's columns (company, contact, industry, budget, start date, platforms, date received, status), and an uploaded brief has a *Download the brief* link. Creator leads go New → Reviewing → Contract sent → Signed (or Declined); brand leads go New → Contacted → Proposal sent → Won (or Lost). Statuses from before 16 Nov 2026 show as the nearest new one (Contacted → Reviewing for creators, Signed / Booked → Signed or Won, a declined brand → Lost); run `setup` once after updating the backend so the Sheet's status dropdowns match. A lead moves to its new tab as soon as its status changes. On the Declined or Lost tab a lead can be moved back by changing its status, or deleted for good one by one or all at once. Deleting removes the Sheet row and, for a talent application, moves its screenshots folder to the Drive bin (kept 30 days); only rows marked Declined or Lost can be deleted.
- **Signed Talent** (18 Nov 2026): the open business's signed creators. **+ Add signed talent** adds a creator who signed outside the website (details, contract type, signed date, an optional photo and a link to the contract): they get a short row in the creator tab (*Source*: added in admin) and their Signed Talent row, so everything else works as for anyone. A creator also joins when their lead is marked **Signed** (once; the contract type and commission come from the representation they chose in the application). The list shows photo, name, main channel (a link), followers, contract, location, signed date and next renewal, with search, filters (contract, platform, country) and *No Mode email in bio yet*. A click opens the profile: the application in sections (contact, location and postal address, socials, work, more), the photos, and the contract (type, commission, signed date, renewal date, the 14-day opt-out window, the signed contract and application folder links). An admin can tick **Mode email in bio** after checking the creator's bios, set an exclusive creator's dedicated email (name@modesociety.com.au, or name@modesocietytech.com for Tech), and correct the contract type or signed date (needed for creators from the old form, which had no representation). Exclusive contracts renew on each anniversary of the signed date (Melbourne dates); non-exclusive contracts don't renew. The data is the Sheet's *Signed Talent* tab, which holds only the application's Reference and the contract; everything else is read from the application row, so nothing is copied.
- **Insights:** site traffic for the last 7, 30 or 90 days, each compared with the period before:
  - **Organic search visits** (visits from Google, Bing and other search engines without ads), visitors, visits, page views and enquiries as a share of visits.
  - A daily chart of visits by source (organic search, social, direct, referral, campaign/ads), with a hover breakdown and a table view.
  - Top pages, top referring sites, devices and countries.
  - **Business:** talent applications and brand call bookings (Tech: brand enquiries and creator applications).

- **Images:** every image slot is listed with the Drive folder it reads from. Files dropped into that folder appear automatically (marked *from Drive*), and anything uploaded in the panel takes priority. You can upload, reorder, describe (**Aa**) or clear images. Brand logos have their white backgrounds removed on upload. Videos go straight into the Drive folders, because they're too large to upload through the site.
- **Animations:** the hero mode (or *rotate*), the Let's work together style, the footer logo and the page intro.
- **Applications:** for each business, the countries creators can apply from (Asha's starting list: Australia, United States, United Kingdom, Japan, United Arab Emirates) and the regions blocked within them (California, New York), one per line. A creator choosing an unlisted country or a blocked region sees the red *Unable to sign* message and can't continue. Saved as `eligibility.<side>.countries` / `.blocked` rows in the *Settings* tab; the form updates within seconds.
- **Access:** add or remove Google accounts, and choose what each one can open: both businesses, Mode Society only or ModeSociety Tech only (the *Side* column of the Admins tab; blank = both). An admin limited to one business only gets that side in the panel, and every admin route refuses the other (leads, wording, pages, images, colours, Insights, Emails). Only an admin of both sees Access. The site owner and the Drive owner are permanent and always have both.

### Service bookings (both sites)

Each tier's **Book now** button opens a short form with the service and tier already chosen: name, email, creator or brand, socials or website, and goals. The server checks the tier is still on that site's Services page and takes the price from there. Each booking is a lead (Leads → *Service bookings*: New → Confirmed → Invoiced → Paid, or Cancelled), and is emailed to the side's creators' or brands' inbox as set in Emails (by default Mode Society creators → pr@, brands → brands@; Tech → techadmin@ and patrick@). The team confirms each booking and sends an invoice by hand: nothing is paid online. The same spam trap as the other forms applies (5 seconds).

### Drive folders (inside the website folder; `setup` creates them)

| Folder | Used for |
| --- | --- |
| **Home Page 1** | The logo (the first `.svg` in the folder) and the hero polaroids (photos). |
| **Home Page 2** | Videos (MP4) and photos for the orbit on Home and About. |
| **Home Page 3** | Brand logos for "Brands our creators have worked with". PNGs with transparent backgrounds look best. |
| **About Us 1** | The team photo. |
| **Instagram** | Posts for the For brands hero grid. |
| **Services** | Photos and videos for the pinwheel on the Services page. |
| **Our Work** | Campaign photos and videos for the Our work page. The file name becomes the caption, e.g. `03-Teddi Lab — UGC.jpg` shows as *003 — Teddi Lab — UGC* (the `03-` only sets the order). |
| **Featured In** | Logos of publications Mode Society has been featured in. |
| **Tech Brands** | ModeSociety Tech: logos of brands Tech creators have worked with. |
| **Tech Video** | No longer used: the Tech welcome film is built into the site (see *ModeSociety Tech*). |
| **Intro Video** | The landscape intro film (MP4) on the home page. A YouTube or Vimeo link under *Pages & text* takes its place. |

Files show in name order, so prefix them `01-`, `02-` and so on to control the order. Media in these folders is set to "anyone with the link can view" so the site can display it.

### Where the data lives (Google Sheet: *Mode Society — Website Data*)

| Tab | Contents |
| --- | --- |
| **Talent** | One row per application: each channel's handle and follower count, links to the screenshots, and a **Status** dropdown. |
| **Book a Call** | Brand bookings: services, project, budget and timeline. |
| **Schedule** | No longer used (the admin panel's Schedule was removed on 16 Nov 2026). Its rows are kept; nothing reads them. |
| **Visits** | One row per page view (time, page, source, referring site, campaign, anonymous session/visitor ids, device, country). Rows older than ~13 months are removed automatically. |
| **Tech Brand Enquiries** | ModeSociety Tech brand enquiries, one column per answer (Company, Contact Name, Industry, Budget, Start Date, Platforms, the rest of the form and the Brief), with a **Status** dropdown. Columns are added by name the first time they're needed; enquiries from before 17 Nov 2026 keep their old columns (category, formats, the campaign, timeline). Blue header and tab. |
| **Tech Creator Applications** | ModeSociety Tech creator applications: handle, what they're applying as, channels with follower counts, niche, region and the 18+ confirmation. |
| **Content** | The wording edited in the admin panel (Pages & text): one row per edited section, its text as JSON. Delete a row to put that section back to the original wording. Also each page's blocks from the page builder (`layout.<page>`, and `layoutDraft.<page>` while there are unpublished changes); delete a `layout.` row to put a page back as designed. |
| **Featured In** | The press features (admin panel → Featured in): publication, headline, date, teaser, article, link, photo file IDs and whether it's shown. Keep the *ID* column. |
| **Service Bookings** / **Tech Service Bookings** | Book now bookings from each site's Services page: name, email, creator or brand, service, tier, price, socials or website, goals, with a **Status** dropdown (New, Confirmed, Invoiced, Paid, Cancelled). |
| **Signed Talent** | One row per signed creator, both businesses (*Side*: talent or tech): the application's *Reference*, the contract (type, commission, signed date, PandaDoc ID, contract link), *Mode Email In Bio*, *Dedicated Email* and the *Renewal Reminders* log. Rows are added when a lead is marked Signed; keep the *Reference* column. |
| **Tech Roster** | The ModeSociety Tech roster (admin panel → Roster). One row per creator, with a link and follower column pair per platform. Keep the *ID* column. |
| **Images**, **Settings**, **Admins** | Written by the admin panel. |

Every new form submission is also **emailed to that form's inbox** (from the account that runs the backend): Mode Society creator applications to `pr@modesociety.com.au` and brand call bookings to `brands@modesociety.com.au`, ModeSociety Tech forms to `techadmin@modesociety.com.au` and `patrick@modesociety.com.au` (a Tech form never goes to a Mode Society inbox). Each email comes with the answers laid out and *Reply-To* set to the sender, so replying answers them directly. A talent application's engagement screenshots are attached to its email (up to about 20 MB; anything past that is noted in the email and stays in the application folder). The addresses can be changed per side under **Emails** in the admin panel (Tech can't be pointed at pr@ or brands@); saved addresses come first. The `NOTIFY_EMAIL` script property still moves Mode Society creator applications (and `off` stops every form's emails); it never moves Tech mail. The Sheet row is written first, so a mail failure never loses an enquiry.

---

## Setup

You'll need **four values**. The steps below say where to get each one.

| Env var | What it is | Where it comes from |
| --- | --- | --- |
| `APPS_SCRIPT_URL` | Backend URL, ending in `/exec` | Step 2 |
| `APPS_SCRIPT_SECRET` | Shared password between the site and the backend | You make it up (step 2) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Lets "Sign in with Google" work | Step 3 |
| `SESSION_SECRET` | Signs admin login cookies | You make it up (step 4) |
| `PANDADOC_API_KEY` | Sends creator contracts through PandaDoc (live site) | PandaDoc, signed in as admin@modesociety.com.au: Settings → Developer Dashboard → Configuration → production key |
| `PANDADOC_WEBHOOK_KEY` | Lets PandaDoc tell the site a contract was signed (calls without it are refused) | PandaDoc → Developer Dashboard → Webhooks → the subscription's shared key (see *Contracts* below) |
| `PANDADOC_STAGING_API_KEY` | The same, for local and preview testing: contracts sent with it are marked [DEV] and aren't binding | The same page → sandbox key |

Optional: `OWNER_EMAIL` (defaults to `rubayathdrjb@gmail.com`) and `NEXT_PUBLIC_SITE_URL`. See `.env.example`. The PandaDoc keys stay on the server (never `NEXT_PUBLIC_`): the live site (Vercel Production) uses `PANDADOC_API_KEY`; anywhere else the staging key is used when it is set, so a test never sends a live contract. `/api/admin/pandadoc` (signed in) shows which key and account are connected.

### 1. The website folder in Google Drive (optional)

`setup` (step 2) creates a **Mode Society Website** folder in the account's My Drive by itself. Only if you want to use an existing folder instead: open it and copy the **folder ID** from the URL (`https://drive.google.com/drive/folders/`**`1AbCdEf…`**) for `ROOT_FOLDER_ID` below.

### 2. Deploy the backend (Google Apps Script)

> **Renewal reminders:** `setup` adds a daily trigger (8 am) that runs `renewalReminders`. 30 days before each exclusive creator's renewal date, the creator gets one email with the renewal date, the opt-out window (the 14 days before it) and where to send an opt-out (admin@modesociety.com.au, or admin@modesocietytech.com for Tech), as clause 3.4 of the exclusive agreement promises; that business's creator-application inbox gets one email too. A creator with no email on file isn't emailed, and the admins' email says so. Each reminder is logged in the creator's *Renewal Reminders* cell, so it's never sent twice; a missed day is caught up the next morning.

> **Updating an existing backend?** Paste the new `Code.gs` (and `appsscript.json` if it changed: it lists the permissions, e.g. sending the enquiry emails), run `setup` again and approve any new permission (it adds any missing tabs, folders and columns, such as the *Tech* tabs, the *Tech Brands*, *Tech Video* and *Intro Video* folders, the *Content* and *Featured In* tabs without touching existing data; the one exception: the retired *Partnerships* tab and the partnership offers in it are deleted once), then use **Deploy → Manage deployments → ✎ → Version: New version** so the URL stays the same.

Do this **signed in as the owner of that Drive**.

1. Go to <https://script.google.com> → **New project**. Name it *Mode Society Backend*.
2. Replace the contents of `Code.gs` with [`google-apps-script/Code.gs`](google-apps-script/Code.gs).
3. Open **Project Settings** (⚙) → tick **Show "appsscript.json" manifest file**. Then replace that file's contents with [`google-apps-script/appsscript.json`](google-apps-script/appsscript.json).
4. Still in **Project Settings → Script properties**, add:
   - `SHARED_SECRET`: a long random string. Generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`. This same value becomes `APPS_SCRIPT_SECRET`.
   - `OWNER_EMAIL`: the address of the account that owns the Drive (a permanent admin, alongside Vercel's `OWNER_EMAIL`)
   - `ROOT_FOLDER_ID` (optional): an existing folder's ID from step 1. Leave it out and `setup` makes the folder.
   - `NOTIFY_EMAIL` (optional): where Mode Society creator applications are emailed. Defaults to `pr@modesociety.com.au`; comma-separate several addresses, or set `off` to stop every form's emails. Tech forms ignore it.
5. Back in the editor, select the **`setup`** function and click **Run**. Approve the permissions prompt. On a personal Gmail you'll see "Google hasn't verified this app": click **Advanced → Go to Mode Society Backend**. This is your own script, so that's expected. `setup` creates the folder (if needed), the Sheet, the sub-folders and a nightly clean-up job, and logs their links. Running it again is safe.
6. **Deploy → New deployment →** type **Web app**. Set *Execute as* to **Me** and *Who has access* to **Anyone**. Click **Deploy** and copy the **Web app URL**. That's `APPS_SCRIPT_URL`.

> "Anyone" is safe here. Every request must carry `SHARED_SECRET`, which only the website knows, so the web app refuses anything else.
> When you change `Code.gs` later, use **Deploy → Manage deployments → ✎ → Version: New version**. That keeps the same URL.

### 3. Create the Google sign-in Client ID

1. Go to <https://console.cloud.google.com/> and create a project (e.g. *Mode Society Website*).
2. Open **APIs & Services → OAuth consent screen**. Choose **External** and fill in the app name and support email. No extra scopes are needed. Then click **Publish app**. The app only asks for basic email/profile, so Google doesn't require a review.
3. Open **APIs & Services → Credentials → Create credentials → OAuth client ID**. Choose **Web application**.
4. Under **Authorised JavaScript origins**, add every address the admin panel will be opened from:
   - `http://localhost:3000`
   - your Vercel URL, e.g. `https://mode-society.vercel.app`
   - the real domain, e.g. `https://www.modesociety.com.au`

   Redirect URIs aren't needed.
5. Copy the **Client ID** (`…apps.googleusercontent.com`). That's `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.

### 4. Session secret

Generate `SESSION_SECRET` with `node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"`.

### 5. Run locally

```bash
npm install
cp .env.example .env.local   # fill in the four values
npm run dev                  # http://localhost:3000 and http://localhost:3000/admin
```

**No Google yet?** You can run everything against a local fake backend:

```bash
npm run mock-backend         # terminal 1 (stores data in ./.mock-backend)
# .env.local:
#   APPS_SCRIPT_URL=http://localhost:4545
#   APPS_SCRIPT_SECRET=mock-secret
#   SESSION_SECRET=<anything 32+ chars>
#   ADMIN_DEV_BYPASS=true    # adds a "Dev sign-in" button on /admin (dev server only)
npm run dev                  # terminal 2
```

With no backend configured at all, the site still runs on its built-in placeholder images.

### 6. Deploy (Vercel)

1. Push this repo to GitHub, then **Import** it at <https://vercel.com/new>.
2. Add the environment variables from the table above (leave `ADMIN_DEV_BYPASS` out), then deploy.
3. Add the deployed URL to the OAuth client's **Authorised JavaScript origins** (step 3.4).
4. When you're ready, point the `modesociety.com.au` domain at Vercel (**Project → Settings → Domains**).

> Vercel's free Hobby plan is for non-commercial use. For the agency's live site, use Vercel Pro, or deploy the same repo to Netlify.

---

## Moving the backend to Mode Society's Google account

Nothing in the code changes. Do all of this **signed in as the Mode Society Google account**.

1. **Backend:** follow *2. Deploy the backend* with a **new** `SHARED_SECRET`, and set the script property `OWNER_EMAIL` to the Mode Society account's own address. After deploying, open the Web app URL in a browser: it should show `{"ok":true,"service":"mode-society-backend"}`.
2. **Sign-in:** the old Client ID was disabled, so follow *3. Create the Google sign-in Client ID* in this account. Add the site's Vercel address (e.g. `https://modesociety-website.vercel.app`) and the real domain, if it's live, to *Authorised JavaScript origins*.
3. **Vercel** (Project → Settings → Environment Variables, Production): set `APPS_SCRIPT_URL`, `APPS_SCRIPT_SECRET` and `NEXT_PUBLIC_GOOGLE_CLIENT_ID` to the new values (`SESSION_SECRET` and `OWNER_EMAIL` can stay), then **Deployments → ⋯ → Redeploy**. `NEXT_PUBLIC_…` values are built into the site, so the redeploy is required.
4. **Check:** sign in at `/admin` with either owner address (Vercel's `OWNER_EMAIL` and the script's `OWNER_EMAIL` are both permanent admins), re-add the team under **Access**, then send one test enquiry and confirm it lands in the Sheet.
5. **Content:** the new Drive folders start empty, so the site shows its built-in images until media is added. Drop files into the folders (see *Drive folders*) or upload in the admin panel. Nothing carries over from the old account's Drive.

## Domain: modesociety.com.au

The domain is registered at **Squarespace**, which also runs its DNS. **Keep it there.** Only the two website records change. Everything else, especially the **MX record (`smtp.google.com`)** and the **TXT records** (SPF, `google-site-verification`), must stay or Google Workspace email stops.

1. **Vercel** → the project → **Settings → Domains**: add `www.modesociety.com.au`, then `modesociety.com.au` and choose **Redirect to www.modesociety.com.au**. Vercel lists the DNS records it wants.
2. **Squarespace** → **Domains → modesociety.com.au → DNS**:
   - Delete the **Squarespace Defaults** website records (four `A` records on `@`: 198.185.159.144/145 and 198.49.23.144/145, and the `www` `CNAME` to `ext-sq.squarespace.com`).
   - Add the records Vercel shows. Usually `A` `@` → `76.76.21.21` and `CNAME` `www` → `cname.vercel-dns.com`. If Vercel gives different values, use Vercel's.
   - Leave MX and TXT records alone.
3. Wait until Vercel shows **Valid Configuration** (minutes, occasionally a few hours). The SSL certificate is automatic.
4. **Vercel → Settings → Environment Variables:** `NEXT_PUBLIC_SITE_URL` = `https://www.modesociety.com.au`, then **Redeploy**.
5. **Google Cloud → Google Auth Platform → Clients:** add `https://www.modesociety.com.au` to *Authorised JavaScript origins*, so admin sign-in works on the new address.
6. Only then cancel the Squarespace **website** plan, making sure the **domain** stays registered and on auto-renew.

> Vercel's free Hobby plan is for non-commercial use. For the agency's live site, upgrade the project to **Vercel Pro**.

## Domain: modesocietytech.com (ModeSociety Tech)

ModeSociety Tech has its own domain since 17 Nov 2026 (bought 10 Nov at **Namecheap**). The same code and the same Vercel project serve both businesses: `src/proxy.ts` looks at the domain of each request. The admin panel stays on www.modesociety.com.au.

1. **Vercel** → the project → **Settings → Domains**: add `modesocietytech.com`, then `www.modesocietytech.com` and choose **Redirect to modesocietytech.com**. Vercel lists the DNS records it wants.
2. **Namecheap** → **Domain List → modesocietytech.com → Manage → Advanced DNS**: delete the parking records (the `CNAME` `www` → `parkingpage.namecheap.com` and the `URL Redirect` on `@`) and add the records Vercel shows. Usually `A` `@` → `76.76.21.21` and `CNAME` `www` → `cname.vercel-dns.com`; if Vercel gives different values, use Vercel's. Leave any `MX`/`TXT` email records alone.
3. Wait until Vercel shows **Valid Configuration** for both.
4. **Vercel → Settings → Environment Variables** (Production): `NEXT_PUBLIC_TECH_SITE_URL` = `https://modesocietytech.com`, then **Redeploy**. This switches the split on. Until it is set, nothing changes and the Tech page stays at `/tech`, so the code can go live before the DNS does.

With it set: modesocietytech.com shows the Tech page at its root, and www.modesocietytech.com redirects to it. www.modesociety.com.au/tech and the old Tech pages redirect there permanently (one hop, so search engines move their ranking): `/tech` → the root, `/tech/brands` → `#campaigns`, `/tech/creators` → `#apply` (opens the creator form), `/tech/talent` → `#who`, `/tech/contact` → `#contact`; tracking codes (`?utm_…`) are kept. The two sites share no pages: a Mode Society page asked for on modesocietytech.com (e.g. `/about`, or `/admin`) redirects to the same page on www.modesociety.com.au; only what the Tech page itself loads (`/media/…` photos, the `/og` share image, public files, the form API) is served there. Each domain has its own `robots.txt` and `sitemap.xml` (modesocietytech.com lists only the Tech page; Mode Society's drops `/tech`).
5. **Google Search Console:** add `modesocietytech.com` as a new *Domain* property (verify with the TXT record Search Console gives, added at Namecheap like step 2), then submit `https://modesocietytech.com/sitemap.xml` under *Sitemaps*. In the Mode Society property, *Removals* isn't needed: the 308 redirects move `/tech` over by themselves. Local and preview builds keep `/tech` unless the variable is set there too.

## Contracts (PandaDoc)

Creator contracts (18 Nov 2026) go out from the admin panel: **Leads → a creator → Send contract**. Asha's agreement for that business and type (exclusive or non-exclusive) is filled from the application, already signed by Asha (her signature is in the template), and sent through PandaDoc; the creator checks Schedule 1, adds their payment details in Schedule 2 (Part A for Australia, Part B for everyone else: only their part is in the contract) and signs. The lead moves to *Contract sent* and records the PandaDoc document, its link and the date. NSW creators can't be sent one until an admin ticks that the NSW *Information for Performers* sheet was sent. While it's unsigned, the lead has **Resend reminder** (one email, by hand) and **Void contract** (back to *Reviewing*). When the creator signs, PandaDoc tells the site: the lead moves to *Signed* and into **Signed Talent**, the signed PDF is saved to Drive → *Signed Contracts → Mode Society / ModeSociety Tech* and linked from the profile, the creator gets Asha's welcome email (by business and contract type) with the Creator Growth Guide, and the business's admins get one "[Name] signed" email. All of this happens once, however often PandaDoc calls. A declined contract puts the lead back in *Reviewing*. Payment details are never copied: the Signed Talent profile reads them from the signed contract, masked, and **Reveal** (logged with who and when, in the *Payment Reveals* column) shows them in full.

**Setting it up (once):**

1. **The templates.** On a computer with this repo, Asha's pack and her signature (kept out of the repo, which is public), run `python scripts/build-contract-templates.py "<Asha's pack folder>" "<signature PNG>" "<output folder>"` (needs `pip install python-docx`). It makes the four agreements with the PandaDoc field tags (white text, hidden under the fields) and Asha's signature.
2. Upload the four `.docx` files to Drive → the website folder → **Contracts** (`setup` makes the folder), open each with **Google Docs**, and keep the Google Docs, named exactly: *Mode Society Exclusive Talent Agreement*, *Mode Society Non-Exclusive Talent Agreement*, *Mode Society Tech Exclusive Talent Agreement*, *Mode Society Tech Non-Exclusive Talent Agreement*. Delete the `.docx` copies. Asha can edit the wording in the Docs at any time: the next contract uses it. Keep the `{…}` tags, the *Part A:* / *Part B:* headings and the `{{BASED}}` line as they are.
3. Redeploy the backend and run `setup` again: it makes *Contracts* and *Signed Contracts*, and asks for the new Google Docs permission.
4. In PandaDoc (admin@modesociety.com.au): **Settings → Integrations / Marketplace → Manual status change** on (Void uses it; without it a voided contract is deleted instead). **Settings → Notifications**: turn off the "document completed" email to recipients, so the welcome email is the only one the creator gets.
5. **The webhook:** PandaDoc → Developer Dashboard → **Webhooks → Create**: URL `https://www.modesociety.com.au/api/pandadoc/webhook`, event **Document state changed**. Copy its **shared key** into Vercel as `PANDADOC_WEBHOOK_KEY` (Production) and redeploy.
6. Contracts go out from admin@modesociety.com.au's PandaDoc, into its *Mode Society* and *Mode Society Tech* folders (made on the first send). PandaDoc's sandbox (the staging key, used off the live site) only sends to people inside the PandaDoc organisation, so a test send to anyone else shows PandaDoc's "outside of your organization" error: that's expected.

## Google Business Profile: ModeSociety Tech

ModeSociety Tech is its own business, so it gets its own Google Business Profile (Mode Society keeps its existing one). Asha (or whoever holds the Tech Google login) creates it; it takes about 15 minutes, then Google's verification.

**The profile's content** (ready to paste):

| Field | Value |
| --- | --- |
| Business name | ModeSociety Tech (exactly as on the site: Google's rules don't allow extra keywords in the name) |
| Primary category | Talent agency |
| Additional categories | Marketing agency; Internet marketing service |
| Location | No shop front: choose *No* to "Do you want to add a location customers can visit?" (a service-area business, so no street address is shown) |
| Service areas | Melbourne VIC, Sydney NSW, Brisbane QLD, Perth WA, Adelaide SA, Canberra ACT, Victoria, New South Wales, Queensland, Australia (up to 20 are allowed) |
| Website | https://modesocietytech.com (once the domain is live; until then https://www.modesociety.com.au/tech) |
| Email (in *Contact*) | techadmin@modesociety.com.au (Tech's public contact address, as set in the admin panel → Emails) |
| Phone | Optional: Asha's choice (a mobile can be left off) |
| Hours | Leave empty (by appointment) |
| Logo | `public/brand/tech-512.png` (512 × 512, the gradient M) |
| Cover photo | `public/tech/welcome-poster.jpg` |
| Description (679 of 750 characters) | ModeSociety Tech is a talent and creator agency for streamers, content creators and esports athletes. We connect gaming, tech and telco brands with creators their audiences actually trust, and run the whole campaign: the creator brief, casting, contracts, delivery and reporting. Campaigns include sponsored streams and videos, game key drops, product reviews, event and LAN activations, esports sponsorships and ambassador programs. For creators, we handle brand partnerships, pitching, invoicing and paperwork, and help them grow with strategy sessions, channel audits, clip editing and more. Based in Melbourne, working with creators and brands across Australia and worldwide. |
| Services (optional) | The service names from the Services page: Social Media Strategy Session, Ongoing Strategy Support, Channel Audit, Stream Highlights & Clips, YouTube Video Editing, Email & SMS Marketing, Content Calendar & Captions, Media Kit & Sponsorship Deck, UGC Scripts & Concepts, Long-Form to Short-Form Repurposing |

**Setting it up:**

1. Sign in to Google with the account that should own the profile (the Tech admin account, e.g. techadmin@modesociety.com.au, so it doesn't depend on one person), and open https://business.google.com/create.
2. Enter the business name and the primary category from the table, then **Next**.
3. *Do you want to add a location customers can visit?* → **No**. Add the service areas from the table.
4. Add the website and (optionally) a phone number. Skip the offers to buy a domain or ads.
5. **Verify.** Google picks the method: for a service-area business it's usually a short video (show the business name on a screen or document, a work you do, and that you manage the business: e.g. open the admin panel at /admin and the Tech site), sometimes a phone call, text or email. Video reviews take up to 5 business days.
6. Once verified, fill in the rest from the table: description, additional categories, email, logo, cover photo and services.
7. Add Asha (and anyone else who should manage it) under **Business Profile settings → People and access** as an Owner or Manager.
8. Copy the profile's link (**Share profile** in the profile on Google Search or Maps) and paste it into the admin panel: **Pages & text → ModeSociety Tech → Shared sections → Footer → Google Business Profile link**, then **Save**. The site then tells Google that the profile and modesocietytech.com are the same business (it isn't shown on the page).

## Search (SEO)

**Built into the site** (wording in `src/lib/seo.ts`; FAQ answers in `src/lib/content.ts`):

- A search title and description for every page, sized to show in full on Google; canonical URLs; `en-AU`.
- `/sitemap.xml` and `/robots.txt`. Search engines and AI assistants (ChatGPT, Perplexity, Claude, Gemini…) may crawl everything except `/admin` and `/api`. *Featured in* stays out of search until it has press; each feature then gets its own page in the sitemap, with article data for Google.
- Structured data (schema.org): Mode Society as an organisation and professional service in Melbourne, with its socials, services and team; the website; breadcrumbs; and the FAQs on *For brands* and *For talent*.
- A branded share image for every page (`/og?title=…`), used by Google, iMessage, WhatsApp, LinkedIn and so on. An image uploaded to the admin slot *Social share image* replaces it on the home page.
- The old Squarespace addresses (`/home`, `/contact`, …) redirect permanently, so existing Google results keep working.
- Speed and accessibility, which Google also ranks on: compressed photos (AVIF/WebP at the size shown), videos that load only when on screen, and labelled forms. Lighthouse (mobile, Oct 2026): SEO 100, accessibility 100, best practices 100; performance 86–93 on most pages, 72–87 on the home page (its animated hero varies between runs).

**To do after the domain moves** (only an account owner can do these):

1. **Google Search Console** (search.google.com/search-console): the domain already has a `google-site-verification` record, so it may already be verified under one of your Google accounts. If not, add a *Domain* property and verify it with the TXT record it gives you, in Squarespace DNS. Then **Sitemaps** → submit `https://www.modesociety.com.au/sitemap.xml`, and use **URL inspection → Request indexing** on the home, For brands, For talent and Services pages.
2. **Bing Webmaster Tools**: *Import from Google Search Console*. This also covers DuckDuckGo, Yahoo and ChatGPT search, which use Bing's index.
3. **Google Business Profile** (business.google.com): the single biggest lever for "talent agency Melbourne"-type searches and Maps. Set it up as a service-area business in Melbourne, with a primary category such as *Talent agency* or *Marketing agency*, the website link, photos and services. Then ask happy brands and talent for Google reviews.
4. **Links in**: point the Instagram, TikTok and LinkedIn bios at `https://www.modesociety.com.au`; add a link from Grant Help's site; list Mode Society on Australian business and creator/influencer-agency directories.
5. **Keep it fresh**: name the brand in each *Our work* file (`03-Teddi Lab — UGC.jpg`), add press to *Featured in* when it happens, and watch **Organic search visits** in the admin panel's Insights.

## Visit tracking & privacy

**Privacy policies** (18 Nov 2026): Mode Society's at `/privacy`, ModeSociety Tech's at `/tech/privacy` (modesocietytech.com/privacy once split), linked from both footers, the creator application's terms, the Tech brand form's consent tick and the booking form. The wording is in `src/lib/privacy.ts` (one text, each business's own name, contact address and site) and describes what the site and backend actually do: keep it in step when that changes. Asha checks the wording before it goes live.

The site counts visits itself; there's no Google Analytics, cookie banner or third-party tracker. Each page view sends the page, where the visit came from (the referring site's domain and any `utm_` campaign tags) and two random ids kept in the visitor's own browser: one per browser, to count unique visitors, and one per tab session, to count visits. No names, emails, IP addresses or cookies are stored. The country comes from Vercel's edge network. The tracker ignores bots and browsers with *Do Not Track* switched on, and skips anyone signed in to the admin panel, so the team's own browsing isn't counted. Counting starts from the day this version goes live.

## Troubleshooting

**Forms and uploads fail with "You can't access this item because it is in violation of our Terms of Service".**
Google has blocked the Apps Script web app itself. This happens most often to brand-new Google accounts that publish a web app open to "Anyone". The site can't work around it.
1. Sign in to the account that owns the script, open <https://script.google.com> and look for a warning on the project. Google usually emails the account too; follow its **request a review** link.
2. While the review is pending, or if it's refused, set the backend up again under an established Google account (ideally Mode Society's Google Workspace) by following *Backend setup*. Then update `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET` in Vercel.

**Admin sign-in shows "Access blocked: The OAuth client was disabled" (`disabled_client`).**
Google has disabled the sign-in Client ID, usually as part of the same account review. Open <https://console.cloud.google.com/apis/credentials> as the owning account; the project or client will show the reason. Appeal there, or create a new project and OAuth Client ID under an established account. Then update `NEXT_PUBLIC_GOOGLE_CLIENT_ID` in Vercel and redeploy.

**`origin_mismatch`.** Add the exact site address (e.g. `https://modesociety-website.vercel.app`) to the OAuth client's *Authorised JavaScript origins*.

## Project map

```
google-apps-script/     Backend: paste into script.google.com
scripts/mock-backend.mjs  Local stand-in for the backend
src/lib/copy.ts         Every editable section (fields, labels, original wording). Add a section here and it appears under Pages & text.
src/lib/content.ts      The original wording copy.ts starts from (services, about, talent, FAQs, form intros, infographic)
src/lib/slots.ts        Every image slot (and its Drive folder) and animation option. Add a slot here and it appears in the admin panel.
src/lib/backend.ts      Calls Apps Script; caches site content (refreshed instantly on admin save)
src/lib/auth.ts         Google ID-token verification, allowlist, session cookie
src/components/home/wall/engines.ts   The four hero modes
src/components/services/              The Services page: priced services, Book now, and the old showcase (pinwheel + animated steps)
src/components/work/, press/          Our work gallery/teaser and Featured in (press logos, feature cards)
src/components/site/Editorial.tsx     Editorial pieces: section rules, red marker strokes, fit-to-width type
src/components/admin/                 Admin panel (Leads, Insights, Pages, Pages & text, Featured in, Images, Colours & fonts, Roster, Animations, Access)
src/lib/builder.ts                    Page builder: block types, block styles, each page's designed layout
src/components/builder/               Draws a page from its blocks: PageRender, Frame (a block's style), Generic (general blocks), talent.tsx / tech.tsx (designed sections)
src/app/tech/, src/components/tx/     ModeSociety Tech (/tech): one page in Asha's v3.5 design (tx.css), its sections and form
src/lib/tech.ts         ModeSociety Tech roster types and form options
src/components/site/Tracker.tsx       Anonymous page-view tracking (→ /api/track → Visits tab)
src/app/(site)/…        Public pages
src/app/admin/          Admin panel
src/app/media/[id]      Serves a Drive image through the site (used until uploads are link-viewable, and for drafts in preview)
```

## Notes & limits

- Uploaded images are resized in the browser (max 2400 px) to keep uploads fast and under the host's 4.5 MB request limit. Transparent PNGs, such as logos, stay transparent.
- **Speed.** Visitors never wait on the Google backend, which takes several seconds to answer:
  - Pages are served from Vercel's cache (functions run in Sydney, `vercel.json`). Site content is cached for 10 minutes; an admin save marks it stale, and the main pages are requested straight after the save so they rebuild in the background (`src/lib/refresh.ts`). Visitors are served the previous version until the new one is ready, a few seconds later.
  - The backend keeps its answer to `getSite` for 5 minutes (Apps Script CacheService), cleared by any save, so a rebuild takes about a second. Files dropped into the Drive media folders show within about 5–15 minutes.
  - Photos uploaded in the admin panel are made viewable by link (they're on the public site anyway) and load straight from Google's image servers, resized by Next.js. Talent application screenshots stay private. If an organisation policy blocks link sharing, the site keeps serving uploads through `/media`.
  - A thin bar runs along the top the moment a link is clicked, and buttons sink slightly when pressed.
- Built-in images come from *MS Edits/Website Assets* (optimised into `public/assets`), and the logo is vectorised from `Logo.PNG` (`public/brand/logo.svg`). Anything put in the Drive folders replaces them. Videos over ~7 MB weren't bundled; add them to Drive *Home Page 2* instead.
- Still to supply (marked `TODO` in `src/lib/content.ts` and `src/lib/forms.ts`): the LinkedIn URL (the icon stays hidden until it's set), real infographic figures, the final budget and timeline options, the full AI "Where we draw the line" text, and the talent-agreement wording for *Flexible representation*. For ModeSociety Tech, see the placeholders note under *ModeSociety Tech*.
- Every public form (the creator application on both sites, Book a call, the Tech brand enquiry) has a spam trap (`src/lib/spam.ts`): a hidden field people never see, and a minimum time from opening the form to sending it (15 seconds for the creator application, 8 for the brand forms). A caught form is thanked and dropped, so real people see no change and a bot can't tell. There is also basic rate limiting (5 sends per form per 30 minutes from one address). Cloudflare Turnstile can be added once there's a Cloudflare site key.
