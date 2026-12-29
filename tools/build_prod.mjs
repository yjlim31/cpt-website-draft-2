// Builds the copy of the site that goes on Vercel, into dist/. GitHub Pages keeps serving the draft from the repo root.
// SITE_LIVE=1      remove noindex and add the Search Console tag (set only on launch day)
// SITE_TRACKING=1  carry over the old site's Google and Meta tags, all behind cookie consent
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const DRAFT = 'https://yjlim31.github.io/cpt-website-draft-2';
const SITE = 'https://cpttraining.my';
const live = process.env.SITE_LIVE === '1';
const tracking = process.env.SITE_TRACKING === '1';

const OUT = 'dist';
const SKIP = new Set(['.git', '.gitignore', '.nojekyll', '.vercel', 'dist', 'tools', 'node_modules', 'README.md', 'vercel.json',
  // old "moved" pages: vercel.json redirects these addresses instead
  'leadership-expedition.html', 'staff-appreciation.html']);
const TEXT = new Set(['.html', '.xml', '.txt']);

// IDs copied from the tags on the current cpttraining.my
const GSC = '<meta name="google-site-verification" content="bU1Kd7GZsLH2Dut_2oZIWQlx5rlEifmk-phul6pfRkY">';
const TAGS = `<script type="text/plain" data-consent="analytics">(function(w,d,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName('script')[0],j=d.createElement('script');j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i;f.parentNode.insertBefore(j,f)})(window,document,'dataLayer','GTM-55H5DTXD');</script>
<script type="text/plain" data-consent="marketing">!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','1000184445353033');fbq('track','PageView');</script>
<script type="text/plain" data-consent="marketing">window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=AW-17707690613';document.head.appendChild(s);gtag('js',new Date());gtag('config','AW-17707690613');
document.addEventListener('click',function(e){if(e.target.closest('a[href*="wa.me/"],a[href*="api.whatsapp.com/"]'))gtag('event','conversion',{send_to:'AW-17707690613/tJLPCL-xkMQbEPXU1_tB'})});</script>`;

// the privacy notice says "no tracking"; it has to change together with the tags
const PRIVACY = [
  ['This website does not use analytics, advertising or tracking cookies. It stores one small record in your browser to remember your cookie choice. If we add analytics or marketing tools in the future, they will run only after you allow them',
   'This website stores one small record in your browser to remember your cookie choice. It also uses analytics tools (Google Tag Manager) and marketing tools (Meta Pixel and Google Ads). These run only after you allow them'],
  ['Laman web ini tidak menggunakan kuki analitik, pengiklanan atau penjejakan. Ia hanya menyimpan satu rekod kecil dalam pelayar anda untuk mengingati pilihan kuki anda. Jika kami menambah alat analitik atau pemasaran pada masa hadapan, alat itu hanya akan berjalan selepas anda membenarkannya',
   'Laman web ini menyimpan satu rekod kecil dalam pelayar anda untuk mengingati pilihan kuki anda. Ia juga menggunakan alat analitik (Google Tag Manager) dan alat pemasaran (Meta Pixel dan Google Ads). Alat ini hanya berjalan selepas anda membenarkannya'],
];
const changed = new Set();

function walk(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (dir === '.' && SKIP.has(e.name)) continue;
    const src = join(dir, e.name);
    if (e.isDirectory()) { walk(src); continue; }
    const dst = join(OUT, relative('.', src));
    mkdirSync(join(dst, '..'), { recursive: true });
    if (!TEXT.has(extname(e.name))) { copyFileSync(src, dst); continue; }
    let t = readFileSync(src, 'utf8').replaceAll(DRAFT, SITE);
    if (e.name.endsWith('.html')) {
      if (live) t = t.replace(/\s*<meta [^>]*content="noindex"[^>]*>/, '').replace('</head>', `${GSC}\n</head>`);
      if (tracking) {
        t = t.replace('</head>', `${TAGS}\n</head>`);
        PRIVACY.forEach(([a, b], i) => { if (t.includes(a)) { t = t.replace(a, b); changed.add(i); } });
      }
    }
    writeFileSync(dst, t);
  }
}

rmSync(OUT, { recursive: true, force: true });
walk('.');
if (tracking && changed.size !== PRIVACY.length) throw new Error('privacy notice wording changed: update PRIVACY in tools/build_prod.mjs');
console.log(`built ${OUT}/ live=${live} tracking=${tracking}`);
