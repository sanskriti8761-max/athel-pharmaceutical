# Athel Pharmaceutical — website

A multi-page, animated website for Athel Pharmaceutical, built with React, Vite and TypeScript.
Everything on it comes from the Athel visual-aid PDF: the logo, the colours, and all 26 products with their compositions. The 3D pack images come from the Athel Master Product List spreadsheet.

---

## https://athel-pharmaceutical.vercel.app


## 1. See it on your own computer

You need one free program first: **Node.js**.

1. Go to <https://nodejs.org>, download the version marked **LTS**, and install it like any other program.
2. Unzip this project. You will get a folder called `athel-pharmaceutical`.
3. Open a terminal **inside that folder**:
   - **Windows:** open the folder in File Explorer, click the address bar, type `cmd`, press Enter.
   - **Mac:** open the *Terminal* app, type `cd ` (with a space), drag the folder onto the Terminal window, press Enter.
4. Type this and press Enter. It downloads the building blocks the site needs (about a minute, only needed once):
   ```
   npm install
   ```
   **You should see:** a line like `added 150 packages`. Yellow "warn" lines are fine.
5. Type this and press Enter:
   ```
   npm run dev
   ```
   **You should see:** `Local: http://localhost:5173/`
6. Open that address in your browser. The site is running. Leave the terminal open while you work; when you save a file the browser updates by itself. Press `Ctrl + C` in the terminal to stop.

**If it did not work**

| What you see | What to do |
| --- | --- |
| `'npm' is not recognized` / `command not found: npm` | Node.js is not installed, or the terminal was open before you installed it. Install it, close the terminal, open a new one. |
| `ENOENT ... package.json` | The terminal is not inside the project folder. Repeat step 3. |
| The page is blank | Look at the terminal for red text. It names the file and line with the problem — usually a missing quote or comma in something you just edited. |

---

## 2. Change the content (no coding needed)

### `src/data/company.ts` — everything about the company
Open it in any text editor (VS Code is free and good). Type your text between the quotes and save.

**The rule the site follows: nothing is invented, and anything missing is hidden.** An empty value simply does not appear. A whole section with nothing in it disappears, and its link leaves the menu, until you fill it in.

| To switch on… | Fill in… |
| --- | --- |
| Every **Connect with us** button (opens the visitor's email app) | `email` |
| Phone and WhatsApp on the Contact page and footer | `phone`, `whatsapp` |
| "Our story" on Home and About | `story` |
| Mission and Vision on About | `mission`, `vision` |
| **Meet the People** page and menu link | one block per person in `people` |
| **Legacy** page and menu link | `legacy.history` and/or `legacy.uncle` |
| **Business Partners** page and menu link | one block per partner in `partners` |
| Milestones (shown as "being compiled" until then) | blocks in `milestones` |

Each list has a ready-to-copy example in a comment right above it.

**Seeing what is still missing:** set `draft: true` at the top of the file. The site then shows a yellow "To add" label wherever something is empty and keeps every page in the menu. Set it back to `false` before you publish.

> Two addresses are filled in: the Kashipur address printed on the packs ("Marketed by"), and the Prayagraj regional office. Check both are what you want public.

### Photographs
1. Put the picture in `public/people/` (people) or `public/partners/` (partner logos), for example `public/people/father.jpg`.
2. In `company.ts` write its name: `photo: './people/father.jpg'`.

The site never uses stock photos. A person with no photograph is shown without a picture frame.

### Products — from the Master Product List spreadsheet
The product list is built from **Athel Pharmaceuticals - Master Product List.xlsx**: names, salts and strengths (the *Components* sheet), dosage form, pack size, MRP, class, storage and "Marketed by". To update the website after changing the spreadsheet:

```
pip install openpyxl
python3 scripts/build_products.py "path/to/Athel Pharmaceuticals - Master Product List.xlsx"
```
**You should see:** `26 products; 97 component lines` (the numbers follow the spreadsheet). The catalogue, product pages, Universe, Composition Explorer and Order page all rebuild from it.

- **New product:** also add one line for it to the `META` table at the top of `scripts/build_products.py` (site name, slug, group).
- **Not shown on the site on purpose:** indications/usage text, excipients, manufacturer names and licence numbers. They stay in the spreadsheet.
- **Groups:** the seven groups (Gastro & Liver Care, Anti-infectives…) are a navigation aid chosen from the compositions; rename them in `CATEGORIES` in `src/data/products.ts`.
- **Composition environments:** a product page takes a calcium, iron, electrolyte or vitamin theme automatically from its salts. To force or switch one off for a product, use `ENV_OVERRIDE` in `src/data/products.ts`, e.g. `{ 'grovel': 'none' }`.

### Pack images
Every product has two 3D pack images in `src/assets/packs/`, matched by file name: `<slug>-1.webp` (main view) and `<slug>-2.webp` (second angle). To replace one or add one for a new product, drop a file with that name into the folder (`.webp`, `.jpg` or `.png`).

### The logo
`src/assets/athel-logo.png` was cropped from the visual-aid PDF. If you have the original logo file (PNG, transparent background), save it over that file for a crisper result.

### Colours, fonts and the colour stories
`src/styles/tokens.css` holds every colour, size and animation speed. The eight colour stories and taglines on the About page are in the `PALETTE` list at the top of `src/pages/About.tsx`.

---

## 3. Forms: Contact and Order Products

Both forms are honest about what they do, and say so on the page. Neither ever shows a confirmation unless a real service accepted the message.

| Situation | What the button does |
| --- | --- |
| Nothing set up (how it ships) | Says online submission is not switched on, and copies the message/enquiry as text. |
| `email` filled in `company.ts` | Opens the visitor's own email app with everything filled in. They press Send there. |
| A form service or your own backend connected | Sends directly; confirms only if the service accepts it. |

**To connect a form service (free):**
1. Create an account at <https://formspree.io> and make a form. It gives you an address like `https://formspree.io/f/abcdwxyz`.
2. In the project folder, copy `.env.example` and name the copy `.env`.
3. Paste the address after `VITE_FORM_ENDPOINT=`. For a separate inbox for supply enquiries, also set `VITE_ORDER_ENDPOINT=`.
4. Stop the site (`Ctrl + C`) and start it again (`npm run dev`).

For the live site on GitHub: repository → **Settings → Secrets and variables → Actions → Variables**, add the same names, and add these lines under `- run: npm run build` in `.github/workflows/deploy.yml`:
```
        env:
          VITE_FORM_ENDPOINT: ${{ vars.VITE_FORM_ENDPOINT }}
          VITE_ORDER_ENDPOINT: ${{ vars.VITE_ORDER_ENDPOINT }}
```

**For a future backend:** the Order page sends one JSON object by POST to `VITE_ORDER_ENDPOINT`:
```
{ "type": "supply-enquiry", "submittedAt": "<ISO date>",
  "business": { "name", "contactPerson", "businessType", "phone", "email", "city", "state", "gstin", "drugLicenceNo", "notes" },
  "items": [ { "slug", "product", "brand", "form", "packSize", "quantity" } ] }
```
Any API that answers with a 2xx status will work. The Order page is an **enquiry**: it takes no payment and confirms nothing by itself.

---

## 4. Put it on the internet with GitHub Pages (free)

1. Make a free account at <https://github.com>.
2. Install **GitHub Desktop** from <https://desktop.github.com> and sign in.
3. In GitHub Desktop: **File → Add local repository →** choose the `athel-pharmaceutical` folder. It will say the folder is not a repository yet — click **create a repository**, then **Create repository**.
4. Click **Publish repository** (top right). Untick "Keep this code private" (free GitHub Pages needs a public repository). Click **Publish**.
5. On github.com open your new repository → **Settings → Pages**. Under **Build and deployment → Source** choose **GitHub Actions**.
6. Open the **Actions** tab. A job called "Deploy to GitHub Pages" will be running (if not, click it, then **Run workflow**). In about two minutes it turns green.
7. Go back to **Settings → Pages**. Your address is shown at the top: `https://YOUR-USERNAME.github.io/athel-pharmaceutical/`

From now on, whenever you change something: open GitHub Desktop, type a short note in the box at the bottom left, click **Commit to main**, then **Push origin**. The live site updates itself in about two minutes.

**If it did not work**
- *The Actions job is red:* click it and read the red step. Almost always it is a typo in a file you edited — the message names the file and line.
- *The site is a blank white page:* make sure step 5 says **GitHub Actions**, not "Deploy from a branch".
- *Works locally but a photo is missing online:* file names are case-sensitive online. `Father.JPG` and `father.jpg` are different.

**Why addresses contain `#`** — pages look like `…/#/products`. That is deliberate: it is what lets every page, refresh and shared link work on GitHub Pages without any server set-up. The trade-off is that search engines index the site mostly as one page. If you later move to Netlify or Vercel, change `HashRouter` to `BrowserRouter` in `src/App.tsx` to get plain addresses.

To check the finished site before publishing: `npm run build` (makes the `dist` folder) then `npm run preview`.

---

## 5. What is in the site

| Page | Address | What it does |
| --- | --- | --- |
| Home | `/` | Opening sequence, mouse-reactive molecule, scroll story, pinned portfolio strip, group constellation, business ecosystem, the capsule (open it: seven molecules float out; hover for product names, click for an animated catalogue), supply-enquiry band |
| Products | `/products` | **Catalogue** (search; filters for group, dosage form, salt, class and composition family; seven sort orders; compare up to three), **Universe** (interactive node map), **Packaging** gallery |
| Product | `/products/<slug>` | One template for every product: salts and strengths, pack facts, MRP, storage, two 3D views, composition environment, related products, "Add to supply enquiry" |
| Explorer | `/explorer` | Every salt and product as a network. Click a composition: the view glides to it and the panel shows its products, forms, groups and co-ingredients. Search, A–Z index, mind map |
| About | `/about` | Company, values, business model, the eight brand colours with their stories, milestones (pending) |
| People | `/people` | Profiles from `company.ts` (hidden until added) |
| Legacy | `/legacy` | Business history and tribute from `company.ts` (hidden until added) |
| Partners | `/partners` | Distributors, stockists and partners from `company.ts` (hidden until added) |
| Order | `/order` | Supply enquiry: pick products and quantities, business details, send |
| Contact | `/contact` | Addresses, contact details that exist, validated enquiry form |

Across the site: a scroll-progress line at the top, a looped section rail on wide screens (one node per section, a marker that follows your position, a return arrow back to the start), a progress ring on the floating quick-menu orb, custom cursor (desktop), page transitions, light and dark themes, and one easter egg (click the logo five times quickly).

**Accessibility:** keyboard navigation everywhere including graph nodes and capsule molecules, visible focus rings, skip link, labelled forms, dialogs that trap and return focus, and full `prefers-reduced-motion` support.

### How the code is organised
```
src/
  data/        company.ts                   <- company content you edit
               products.generated.ts        <- built from the spreadsheet by scripts/build_products.py
               products.ts                  <- groups, environments, helpers
  styles/      tokens.css (design system), global.css
  components/  Molecule, Intro, Cursor, Ambient, GraphCanvas, Capsule3D, ProductCard, ...
  pages/       Home, Products, ProductDetail, Explorer, About, Legacy, Contact, NotFound
  lib/         transition (page transitions), scroll (scroll story), motion (helpers)
public/        favicon, robots.txt, people/ and partners/ (your photographs and logos)
scripts/       build_products.py (spreadsheet -> product database)
```

### Libraries, and why
- **React + Vite + TypeScript** — structure and fast builds
- **React Router** — real pages with real addresses, back and forward
- **GSAP + ScrollTrigger** — intro, page transitions, scroll storytelling
- **D3 (force, zoom, drag)** — the Universe and the Composition Explorer
- **Three.js** — the 3D capsule only; downloaded only when you scroll near it, with a flat SVG fallback if 3D is unavailable
- **Lucide** — icons

Deliberately left out, to keep the site light: Framer Motion (GSAP already covers it), Lenis smooth-scroll (native scrolling is kept so nothing is hijacked), Lottie and React Three Fiber (not needed for one 3D object).

### What was tested
In headless Chrome at desktop and phone sizes: navigation, intro, the capsule (open, hover tooltip, catalogue, search, opening a product), every catalogue filter and sort, product pages and their environments, the Explorer (node counts against the data, focus, details panel), the Order page (quantities, validation, enquiry text, no false confirmation), About colour stories, hidden sections, People / Legacy / Partners with test data, the mailto button, reduced motion, and no sideways overflow at 390 px. No console errors.

Not tested: real phones and Safari, a live GitHub Pages deployment, and delivery through a real form service or email address.

---

## 6. A note on content

This is a company and portfolio website for healthcare professionals and trade partners. It shows product names, salts, strengths, dosage forms, pack sizes, MRP and storage as recorded in the Master Product List. Indications, usage directions and promotional claims are intentionally **not** shown. The footer carries a disclaimer; edit it in `src/data/company.ts`.
