#!/usr/bin/env node
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = join(__dirname, '..', 'public');

const FILES = readdirSync(PUBLIC_DIR)
  .filter((f) => f.endsWith('.html') && f !== 'article-downloads.html');

const LOGO_SVG = `<svg class="cw-logo" viewBox="0 0 220 60" xmlns="http://www.w3.org/2000/svg" aria-label="CapeWeb">
  <defs>
    <linearGradient id="cw-red" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FF5C6A"/>
      <stop offset="1" stop-color="#E13B4D"/>
    </linearGradient>
  </defs>
  <g>
    <path d="M2 8 H100 L94 52 H8 Z" fill="url(#cw-red)"/>
    <text x="51" y="36" text-anchor="middle" fill="#fff" font-family="Inter, system-ui, sans-serif" font-size="20" font-weight="900" letter-spacing="2">CAPE</text>
  </g>
  <g>
    <path d="M120 8 H218 L212 52 H126 Z" fill="url(#cw-red)"/>
    <text x="169" y="36" text-anchor="middle" fill="#fff" font-family="Inter, system-ui, sans-serif" font-size="20" font-weight="900" letter-spacing="2">WEB</text>
  </g>
</svg>`;

const STYLE_BLOCK = `    <style>
        :root {
            --ink:        #0a0d18;
            --ink-soft:   #1a1f2c;
            --paper:      #f7f4ee;
            --paper-soft: #ece6da;
            --rule:       #d8d2c4;
            --accent:     #E13B4D;
            --accent-2:   #ff8a5b;
            --mint:       #a3f7bf;
            --cyan:       #05dfd7;
            --plum:       #240b36;
            --lemon:      #fff591;
            --serif:      "Fraunces", "Playfair Display", Georgia, serif;
            --sans:       "Inter", system-ui, -apple-system, sans-serif;
        }

        * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }

        body {
            margin: 0;
            padding: 0;
            font-family: var(--sans);
            background: #1a1f2c;
            color: var(--ink);
        }

        .page {
            position: relative;
            width: 210mm;
            min-height: 297mm;
            padding: 24mm 22mm 28mm;
            background: var(--paper);
            color: var(--ink);
            overflow: hidden;
            margin: 24px auto;
            page-break-after: always;
            box-shadow: 0 30px 80px rgba(0,0,0,.45);
        }

        .page::before {
            content: "";
            position: absolute;
            inset: 0;
            background:
                radial-gradient(circle at 8% 4%, rgba(225,59,77,.06), transparent 28%),
                radial-gradient(circle at 92% 96%, rgba(36,11,54,.06), transparent 28%);
            pointer-events: none;
        }

        .cw-logo { width: 92px; height: auto; display: block; }

        .topbar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 28px;
            padding-bottom: 14px;
            border-bottom: 1px solid var(--rule);
            position: relative;
        }
        .topbar .meta {
            font-size: 10px;
            font-weight: 700;
            letter-spacing: .22em;
            text-transform: uppercase;
            color: var(--ink-soft);
            opacity: .7;
        }

        /* Cover page */
        .cover {
            background: var(--ink);
            color: #fff;
            padding: 26mm 22mm 30mm;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }
        .cover::after {
            content: "";
            position: absolute;
            right: -120px;
            bottom: -120px;
            width: 360px;
            height: 360px;
            border-radius: 50%;
            background: radial-gradient(circle at 30% 30%, var(--accent), transparent 70%);
            opacity: .55;
            filter: blur(2px);
        }
        .cover .topbar { border-bottom-color: rgba(255,255,255,.18); }
        .cover .topbar .meta { color: rgba(255,255,255,.7); }
        .cover .eyebrow {
            display: inline-block;
            font-size: 10px;
            font-weight: 800;
            letter-spacing: .28em;
            text-transform: uppercase;
            background: var(--accent);
            color: #fff;
            padding: 8px 14px;
            border-radius: 999px;
            margin-bottom: 26px;
        }
        .cover h1 {
            font-family: var(--serif);
            font-weight: 700;
            font-size: 64px;
            line-height: 1.02;
            margin: 0 0 22px 0;
            letter-spacing: -0.02em;
        }
        .cover h1 em { font-style: italic; color: var(--accent-2); }
        .cover .lede {
            font-size: 18px;
            line-height: 1.55;
            color: rgba(255,255,255,.82);
            max-width: 520px;
            font-weight: 300;
        }
        .cover-footer {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            position: relative;
            z-index: 2;
        }
        .cover-footer .imprint {
            font-size: 11px;
            letter-spacing: .18em;
            text-transform: uppercase;
            color: rgba(255,255,255,.55);
        }
        .cover-footer .credit {
            font-size: 13px;
            font-weight: 600;
            color: rgba(255,255,255,.85);
        }

        /* Inner pages typography */
        h2, h3 { font-family: var(--serif); font-weight: 700; letter-spacing: -0.01em; }
        h2 { font-size: 28px; margin: 0; }
        h3 { font-size: 18px; margin: 0 0 12px 0; }

        p { font-size: 13.5px; line-height: 1.7; color: var(--ink-soft); margin: 0 0 14px 0; }
        strong { color: var(--ink); }

        .section-title {
            display: flex;
            align-items: center;
            gap: 18px;
            margin: 36px 0 20px;
        }
        .section-number {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 38px;
            height: 38px;
            border-radius: 50%;
            background: var(--ink);
            color: #fff;
            font-family: var(--sans);
            font-size: 13px;
            font-weight: 800;
            letter-spacing: .04em;
            flex-shrink: 0;
        }
        .section-heading { color: var(--ink); }

        .content-grid {
            display: grid;
            grid-template-columns: 1.05fr 1fr;
            gap: 28px;
            margin-bottom: 28px;
        }

        .visual-block {
            background: var(--ink);
            color: #fff;
            border-radius: 14px;
            padding: 26px 26px 28px;
            position: relative;
            overflow: hidden;
        }
        .visual-block::before {
            content: "";
            position: absolute;
            inset: 0;
            background: linear-gradient(135deg, rgba(225,59,77,.18), transparent 60%);
            pointer-events: none;
        }
        .visual-block h3 { color: #fff; font-size: 17px; margin-bottom: 14px; position: relative; }

        .checklist { list-style: none; padding: 0; margin: 0; position: relative; }
        .checklist li {
            display: flex;
            gap: 12px;
            margin-bottom: 12px;
            font-size: 13.5px;
            line-height: 1.55;
            color: rgba(255,255,255,.85);
        }
        .checklist li::before {
            content: "";
            flex-shrink: 0;
            width: 16px;
            height: 16px;
            margin-top: 4px;
            border-radius: 4px;
            background: var(--accent);
            background-image: linear-gradient(45deg, transparent 45%, #fff 45%, #fff 55%, transparent 55%),
                              linear-gradient(-45deg, transparent 45%, #fff 45%, #fff 55%, transparent 55%);
            background-size: 60% 60%;
            background-repeat: no-repeat;
            background-position: center;
        }
        .checklist li strong { color: #fff; }

        .highlight-box, .pullquote {
            position: relative;
            margin: 30px 0;
            padding: 20px 24px 22px 28px;
            border-left: 4px solid var(--accent);
            background: var(--paper-soft);
            border-radius: 0 10px 10px 0;
            font-family: var(--serif);
            font-size: 18px;
            line-height: 1.45;
            color: var(--ink);
            font-style: italic;
        }
        .highlight-box::before {
            content: "\\201C";
            position: absolute;
            top: -16px;
            left: 14px;
            font-size: 64px;
            color: var(--accent);
            line-height: 1;
            font-family: var(--serif);
        }

        .pull-stat {
            display: flex;
            align-items: baseline;
            gap: 14px;
            padding: 18px 22px;
            background: var(--ink);
            color: #fff;
            border-radius: 12px;
            margin: 22px 0;
        }
        .pull-stat .num {
            font-family: var(--serif);
            font-size: 44px;
            font-weight: 700;
            color: var(--accent-2);
            line-height: 1;
        }
        .pull-stat .label { font-size: 13px; color: rgba(255,255,255,.85); }

        .accent-rule {
            height: 4px;
            width: 56px;
            background: var(--accent);
            border-radius: 4px;
            margin: 0 0 22px;
        }

        .page-footer {
            position: absolute;
            left: 22mm;
            right: 22mm;
            bottom: 14mm;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding-top: 14px;
            border-top: 1px solid var(--rule);
            font-size: 10.5px;
            letter-spacing: .12em;
            text-transform: uppercase;
            color: var(--ink-soft);
            opacity: .75;
        }
        .page-footer .cw-logo { width: 64px; }

        /* Back cover */
        .back-cover {
            background: var(--ink);
            color: #fff;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            padding: 26mm 22mm 30mm;
        }
        .back-cover .topbar { border-bottom-color: rgba(255,255,255,.18); }
        .back-cover .topbar .meta { color: rgba(255,255,255,.7); }
        .back-cover h2 {
            font-family: var(--serif);
            font-size: 44px;
            line-height: 1.05;
            color: #fff;
            margin: 0 0 18px 0;
            letter-spacing: -0.02em;
        }
        .back-cover .cta-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-top: 26px;
        }
        .back-cover .cta-card {
            background: rgba(255,255,255,.05);
            border: 1px solid rgba(255,255,255,.1);
            border-radius: 14px;
            padding: 22px;
        }
        .back-cover .cta-card .label {
            font-size: 10px;
            letter-spacing: .22em;
            text-transform: uppercase;
            color: rgba(255,255,255,.55);
            margin-bottom: 8px;
        }
        .back-cover .cta-card a {
            color: var(--accent-2);
            text-decoration: none;
            font-size: 16px;
            font-weight: 600;
            word-break: break-all;
        }
        .back-cover .signoff {
            font-size: 12px;
            letter-spacing: .18em;
            text-transform: uppercase;
            color: rgba(255,255,255,.55);
            margin-top: 30px;
        }

        @media print {
            body { background: none; }
            .page { margin: 0; box-shadow: none; page-break-after: always; }
        }
    </style>`;

const buildCover = (title, subtitle) => `
    <div class="page cover">
        <div class="topbar">
            ${LOGO_SVG}
            <span class="meta">CapeWeb Resources</span>
        </div>
        <div>
            <span class="eyebrow">A CapeWeb Field Guide</span>
            <h1>${title}</h1>
            <p class="lede">${subtitle}</p>
        </div>
        <div class="cover-footer">
            <span class="imprint">Issue 01 — capeweb.co.za</span>
            <span class="credit">Built in Cape Town</span>
        </div>
    </div>
`;

const buildBackCover = () => `
    <div class="page back-cover">
        <div class="topbar">
            ${LOGO_SVG}
            <span class="meta">Let's build yours</span>
        </div>
        <div>
            <h2>You read it. Now <em style="color:#ff8a5b;font-style:italic;">do it</em>.</h2>
            <p style="color:rgba(255,255,255,.72);font-size:15px;line-height:1.6;max-width:520px;">If any of this resonated, let's talk. We'll show you how it applies specifically to your business — for free, in a 30-minute call.</p>
            <div class="cta-row">
                <div class="cta-card">
                    <div class="label">WhatsApp</div>
                    <a href="https://wa.me/27716145061">+27 71 614 5061</a>
                </div>
                <div class="cta-card">
                    <div class="label">Email</div>
                    <a href="mailto:info@capeweb.co.za">info@capeweb.co.za</a>
                </div>
                <div class="cta-card">
                    <div class="label">Book a call</div>
                    <a href="https://calendly.com/capeweb/discovery-call">calendly.com/capeweb</a>
                </div>
                <div class="cta-card">
                    <div class="label">Studio</div>
                    <a href="https://capeweb.co.za" style="word-break:normal;">301 Long Street, Cape Town</a>
                </div>
            </div>
        </div>
        <div class="signoff">CapeWeb · Built for South African businesses</div>
    </div>
`;

const buildPageFooter = () => `        <div class="page-footer">
            ${LOGO_SVG}
            <span>capeweb.co.za · WhatsApp +27 71 614 5061</span>
        </div>`;

const buildTopbar = () => `        <div class="topbar">
            ${LOGO_SVG}
            <span class="meta">CapeWeb · Field Guide</span>
        </div>
        <div class="accent-rule"></div>`;

let updated = 0;
let skipped = [];

for (const file of FILES) {
    const path = join(PUBLIC_DIR, file);
    const html = readFileSync(path, 'utf8');

    const styleStart = html.indexOf('<style>');
    const styleEnd = html.indexOf('</style>') + '</style>'.length;
    if (styleStart < 0 || styleEnd < 0) {
        skipped.push(`${file}: no <style> block`);
        continue;
    }

    const headerOpenIdx = html.indexOf('<header>');
    const headerCloseIdx = html.indexOf('</header>') + '</header>'.length;
    if (headerOpenIdx < 0 || headerCloseIdx < 0) {
        skipped.push(`${file}: no <header>`);
        continue;
    }

    const headerHtml = html.slice(headerOpenIdx, headerCloseIdx);
    const titleMatch = headerHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);
    const subtitleMatch = headerHtml.match(/<p\s+class="subtitle"[^>]*>([\s\S]*?)<\/p>/);
    const title = titleMatch ? titleMatch[1].trim() : '(Missing title)';
    const subtitle = subtitleMatch ? subtitleMatch[1].trim() : '';

    const pageOpenIdx = html.indexOf('<div class="page">');
    if (pageOpenIdx < 0) { skipped.push(`${file}: no <div class="page">`); continue; }

    const footerOpenIdx = html.indexOf('<div class="footer">');
    const footerCloseIdx = footerOpenIdx >= 0 ? html.indexOf('</div>', footerOpenIdx) + '</div>'.length : -1;
    const pageCloseIdx = html.lastIndexOf('</body>');

    const beforeStyle = html.slice(0, styleStart);
    const afterStyle = html.slice(styleEnd, pageOpenIdx);
    const inner = footerOpenIdx >= 0
        ? html.slice(html.indexOf('</header>', headerOpenIdx) + '</header>'.length, footerOpenIdx)
        : html.slice(html.indexOf('</header>', headerOpenIdx) + '</header>'.length, html.lastIndexOf('</div>', pageCloseIdx));
    const afterPage = html.slice(pageCloseIdx);

    const cover = buildCover(title, subtitle);
    const backCover = buildBackCover();
    const topbar = buildTopbar();
    const pageFooter = buildPageFooter();

    const newHtml =
        beforeStyle +
        STYLE_BLOCK +
        afterStyle +
        cover +
        '\n    <div class="page">\n' +
        topbar +
        '\n' + inner.trim() + '\n' +
        pageFooter +
        '\n    </div>\n' +
        backCover +
        '\n' +
        afterPage;

    writeFileSync(path, newHtml, 'utf8');
    updated++;
    console.log(`  upgraded: ${file}`);
}

console.log(`\nDone. Upgraded ${updated} of ${FILES.length} files.`);
if (skipped.length) {
    console.log(`Skipped ${skipped.length}:`);
    for (const s of skipped) console.log(`  - ${s}`);
}
