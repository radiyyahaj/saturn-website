# saturn.africa

Marketing site for Saturn. Four pages, no build step. Plain HTML, CSS and vanilla JavaScript, plus GSAP from cdnjs on the foundation page for the announcement bar.

---

## Structure

```
.
├── index.html              Homepage
├── ventures.html           Saturn ventures
├── ecosystem.html          Saturn ecosystem
├── foundation.html         Saturn startup school
├── mentor.html             Mentor interest form, live on the foundation page
├── apply.html              Full Startup School application. PARKED, nothing links to it
├── orbit-embed.html        Orbit widget, loaded in an iframe by index.html
│
├── assets/
│   ├── css/site.css        The whole design system, one file
│   ├── css/apply.css       Application page only
│   ├── js/
│   │   ├── site.js         Nav, scroll reveals, counters, contact form
│   │   ├── hero.js         ASCII Saturn canvas, homepage only
│   │   ├── announce.js     Announcement bar letter animation (GSAP), foundation only
│   │   ├── apply.js        Application flow, validation, localStorage, Formspree submit
│   │   └── interest.js     The two short interest forms
│   ├── fonts/              FG Futurist (Acid Grotesk is unused, see below)
│   └── img/
│       ├── brand/          Saturn mark, per vertical marks
│       ├── heroes/         Vertical landing images, 1x and 2x
│       ├── cards/          Card backgrounds (homepage, ventures, ecosystem)
│       ├── buttons/        Apply / mentor / fund artwork, foundation page
│       └── logos/          Partner and client logos
│
└── docs/
    ├── DESIGN-SYSTEM.md    Colours, type, components, animation, breakpoints
    └── handoffs/           Approved content briefs
```

---

## Running it locally

No build step. Either open `index.html` directly, or serve it:

```bash
python3 -m http.server 8000
```

Then visit http://localhost:8000

A server is better than opening the file directly, because the homepage loads `orbit-embed.html` in an iframe.

---

## Deploying to Vercel

Vercel detects this as a static site. No framework preset, no build command, no output directory.

1. Push to GitHub
2. Import the repo in Vercel
3. Framework preset: **Other**. Leave build and output settings empty.
4. Deploy, then point `saturn.africa` at it in Vercel's domain settings

`vercel.json` sets long cache headers on `/assets` so the hero images are only downloaded once per visitor.

---

## Before this goes live

**Fonts are trial versions.** `FG_FuturistTRIAL-Light.otf` is an evaluation file. It cannot be used on a public site or redistributed in a public repository. Buy the web licence and replace the file, keeping the same filename, or make this repository private until then.

The site now sets FG Futurist for both display and body, matching the ecosystem decks. `FFF-AcidGrotesk-UltraLight-TRIAL.otf` is no longer referenced by any stylesheet but is still sitting in `assets/fonts/` — delete it when you are sure you do not want it back, since an unused trial font in a public repo is the same licensing exposure for no benefit.

`--font-mono` asks for SF Mono, which is not self-hosted. Mac visitors get it; everyone else falls back to their system monospace. The decks ship `SF-Mono-Regular.otf`, but Apple's licence does not allow serving it from a website, so this needs a licensed mono if the mono voice matters off Mac.

**Links waiting on a destination.** Each is marked `data-pending` in the HTML with a `TODO` comment above it, and `site.js` swallows the click so nothing jumps to the top of the page. To activate one, replace the `href` and delete `data-pending`.

| Page | Link | Waiting on |
|---|---|---|
| foundation.html | Apply, mentor, or fund: "Become a mentor" | Mentor typeform |
| foundation.html | "Read more about the program" | Program detail page |

**The application is open.** `apply.html` is live and indexed; the foundation page's announcement bar and its four buttons all point at it. The founder interest form (`register.html`) has been removed, and `/register` and `/register.html` both redirect to `/apply` in `vercel.json` so links shared before the switch still work. `mentor.html` is unchanged and still uses `interest.js`.

**Formspree is still on the free tier: 50 submissions a month.** The application and the mentor form post to the same endpoint, so they share that allowance. Watch it once the application link goes out to a list, because submissions over the cap are rejected and the applicant sees the error state, not a thank you.

**Preview the application without filling it in:** `apply.html?preview=1` adds a bar at the bottom that walks every screen, including the three endings. Nothing is saved or submitted in preview mode.

**The application (apply.html) posts to the same Formspree form** as JSON, subject `School 001 application | name | business`, reply to set to the applicant. Free plan limits: 50 submissions a month across the contact form and applications together, no auto reply to the applicant, no file uploads (the photo question takes a link instead). Upgrade the form before applications open in earnest.

**The contact form posts to Formspree** (`formspree.io/f/xwvrdawj`), carried over from the previous saturn.africa site. Confirm submissions still reach the right inbox.

**PDF attachment on the contact form is switched off.** Formspree only forwards file uploads on a paid plan, so the field is out of the markup for now. The styling (`.file-pick` in `site.css`) and the validation (`site.js`, PDF only, 10MB cap) are still in place. Once the form is upgraded, add `enctype="multipart/form-data"` to the `<form>` tag and drop this block after the Message field:

```html
<div class="field field-file">
  <label for="f-file">Pitch deck (optional)</label>
  <div class="file-pick">
    <input id="f-file" name="attachment" type="file" accept="application/pdf,.pdf">
    <label for="f-file" class="file-btn">Choose file</label>
    <span class="file-name" data-empty="PDF, up to 10MB">PDF, up to 10MB</span>
  </div>
</div>
```

**NPC registration number.** Every footer carries "Saturn Foundation NPC · Registration no. [pending]". Replace `[pending]` in all four HTML files once CIPC issues the number.

**Two client logos are hidden.** Virgin Active and Abby Health are still being pitched, so their tiles are commented out (search for "hidden until the pitch lands") in `ecosystem.html` and `index.html`. Delete the comment markers to show them again.

**No privacy policy yet.** The contact form collects personal data, which POPIA requires you to account for.

---

## Notes

- The ecosystem page was rewritten on 7 October 2026. The original copy came from `docs/handoffs/saturn-ecosystem-website-handoff.md`, which tracked Entelect's homepage closely. Check new briefs against the competitor they are likely drafted from before building to them.

- Hero images are served at two resolutions through CSS `image-set()`. Retina screens pull the `@2x` files, everything else gets the smaller ones. Do not compress them harder — the film grain is the artwork and it resists compression, so quality costs almost nothing here.
- `docs/DESIGN-SYSTEM.md` is the reference for colours, the Saturn lockup, spacing rhythm and every component.
