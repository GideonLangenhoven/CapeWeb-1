# CapeWeb SEO Action Plan — Items requiring action outside the codebase

The other items from the audit are implemented in code. These three need to be done by a human (you), and tracked.

## 1. Local citations — submit NAP everywhere

**NAP must match exactly across every listing:**

```
CapeWeb Digital Solutions
301 Long Street, Cape Town, 8001, Western Cape, South Africa
+27 71 614 5061
info@capeweb.co.za
https://capeweb.co.za
```

Submit/claim at:

- [ ] Google Business Profile — https://business.google.com (highest priority, do this first)
- [ ] Bing Places for Business — https://www.bingplaces.com
- [ ] Apple Business Connect — https://businessconnect.apple.com
- [ ] Facebook Page — https://facebook.com (also pulls from Instagram)
- [ ] LinkedIn Company Page
- [ ] Yelp South Africa — https://za.yelp.com
- [ ] Hotfrog ZA — https://www.hotfrog.co.za
- [ ] Brabys — https://www.brabys.com
- [ ] Yalwa ZA — https://www.yalwa.co.za
- [ ] BizCommunity — https://www.bizcommunity.com
- [ ] Cape Town Tourism membership directory — https://www.capetown.travel
- [ ] South Africa Web — https://www.saweb.co.za
- [ ] Snupit — https://www.snupit.co.za
- [ ] Cylex ZA — https://www.cylex.co.za

After each submission, paste the listing URL into a tracking sheet so you can reference & maintain.

## 2. Backlinks from current clients

Ask each client to add a small "Built by CapeWeb" link in their footer pointing to https://capeweb.co.za. Target HTML:

```html
<a href="https://capeweb.co.za" rel="noopener" title="Web design Cape Town by CapeWeb">
  Built by CapeWeb
</a>
```

Clients to contact:

- [ ] Nurturing Growth — Alicia Pieterse (https://nurturing-growth.co.za)
- [ ] Sol-Power (https://sol-power.co.za)
- [ ] Cape Kayak Adventures — Tracy & Arthur Fincham (https://kayak.co.za)
- [ ] Aonyx Marine — Kirshia Govender (https://aonyxmarine.co.za)
- [ ] BookingTours (https://bookingtours.co.za)

Five high-relevance Cape Town backlinks beat 50 random ones.

## 3. Speed audit (run after deploy)

```bash
npx lighthouse https://capeweb.co.za \
  --only-categories=performance,seo,accessibility,best-practices \
  --view
```

Target scores: Performance ≥ 90, SEO ≥ 95, A11y ≥ 90, Best Practices ≥ 95.

If LCP > 2.5s or CLS > 0.1, the most likely culprits are:

- The 946 kB `CapeWebBlueprint` chunk → already split into `pillars-1-5/6-10/11-15/16-19`. If the `/learn` page is slow, lazy-load each pillar individually.
- The locomotive-scroll bundle on every page → already split into `vendor-locomotive`.
- Large hero images → run them through `squoosh.app` and serve `.webp`.
- Hosting Firebase region — check `apphosting.yaml` location matches your audience (set to `africa-south1` if it isn't).

## 4. Pre-rendering — partially done, needs one more step

`react-snap` is installed and configured in `package.json` (look for the `reactSnap` block and the `npm run prerender` / `npm run build:prerender` scripts). **It will hang on this app right now** because the homepage runs continuous loops that never let react-snap declare the page "idle":

- `gsap.ticker.add(tickerUpdate)` in `src/pages/Home.js` (added to harden the keyhole scroll)
- locomotive-scroll's `requestAnimationFrame` loop
- YouTube iframe API load (still has dead refs from the removed video section)

**To make pre-rendering work**, detect react-snap's user agent and short-circuit those loops. react-snap sets `navigator.userAgent` to include `ReactSnap`. Add this guard at the top of each animation `useEffect`:

```js
const isPrerender = typeof navigator !== 'undefined' && navigator.userAgent.includes('ReactSnap');
if (isPrerender) return;
```

Files to add the guard to:

- `src/pages/Home.js` — locomotive + gsap + ticker
- `src/hooks/useLocomotiveScroll.js` — locomotive
- `src/hooks/useColorChange.js` — gsap
- `src/components/Hero.js` and any other animation hosts

Once those guards are in place, run `npm run build:prerender`. The build directory will then contain `services/index.html`, `resources/index.html`, etc., which Firebase serves before falling back to the SPA rewrite.

### Alternative — `vite-plugin-prerender-spa` (if react-snap proves brittle)

```bash
npm i -D vite-plugin-prerender-spa
```

In `vite.config.js`:

```js
import prerender from 'vite-plugin-prerender-spa';

plugins: [
  treatJsFilesAsJsx,
  react(),
  prerender({
    routes: ['/', '/services', '/work', '/resources', '/contact', '/about', '/privacy'],
    rendererOptions: { renderAfterTime: 5000 },
  }),
],
```

Either way, after the first prerender run, **agents and crawlers receive fully-rendered HTML** — the single biggest unlock for AI search visibility.

---

### Old (now resolved) note

I attempted `react-snap` install earlier; it timed out on Chromium download. That step is now complete — package + Chromium are installed, scripts are wired. The remaining work is the `ReactSnap` UA-guard above.

### Option A — `react-snap` (simple, slightly stale)

```bash
npm i -D react-snap
```

Add to `package.json`:

```json
"scripts": {
  "build": "vite build && react-snap"
},
"reactSnap": {
  "source": "build",
  "include": ["/", "/services", "/work", "/resources", "/contact", "/about", "/privacy"],
  "puppeteerArgs": ["--no-sandbox", "--disable-setuid-sandbox"]
}
```

Then `npm run build` produces `build/services/index.html`, `build/resources/index.html`, etc. — Firebase serves these directly before falling back to the SPA rewrite.

### Option B — `vite-plugin-prerender-spa` (Vite-native, modern)

```bash
npm i -D vite-plugin-prerender-spa
```

In `vite.config.js`:

```js
import prerender from 'vite-plugin-prerender-spa';

plugins: [
  treatJsFilesAsJsx,
  react(),
  prerender({
    routes: ['/', '/services', '/work', '/resources', '/contact', '/about', '/privacy'],
    rendererOptions: { renderAfterTime: 5000 }, // wait for locomotive scroll + lazy chunks
  }),
],
```

Either way, after the first prerender run, **agents and crawlers receive fully-rendered HTML** — the single biggest unlock for AI search visibility.

## 5. Re-audit cadence

- Monthly: GBP posts (1×/week), respond to every review within 24h, fresh photos.
- Quarterly: Lighthouse run + entity-alignment recheck.
- Annually: full audit using the prompt in your AI workflow.
