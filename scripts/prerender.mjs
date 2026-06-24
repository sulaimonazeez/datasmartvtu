// scripts/prerender.mjs
// Runs after `vite build` — injects per-route title + canonical into static HTML
// Zero dependencies — uses only Node.js built-ins

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '../dist');

// ── Route definitions ─────────────────────────────────────
// Add every public route here with its unique title + description
const routes = [
  {
    path: '/',
    title: "PayStar – Nigeria's #1 VTU Platform | Cheap Data, Airtime & Bills",
    description: "Nigeria's fastest VTU platform. Buy cheap MTN, Airtel, Glo & 9mobile data, instant airtime, DSTV, GOTV, electricity tokens and exam pins.",
    canonical: 'https://paystar.com.ng/',
  },
  {
    path: '/pricing',
    title: "PayStar Pricing 2025 | Nigeria's Cheapest VTU Rates – Data, Airtime & Bills",
    description: "PayStar has Nigeria's most affordable VTU rates. MTN 1GB at ₦270, Airtel 2GB at ₦520, instant airtime top-up. Free plan available. Pro resellers earn up to 5%.",
    canonical: 'https://paystar.com.ng/pricing',
  },
  {
    path: '/reseller',
    title: "Start a VTU Business in Nigeria | PayStar Reseller Program",
    description: "Become a PayStar VTU reseller. Earn daily from data, airtime and bill payments. Manage sub-resellers, set your own prices, build your brand.",
    canonical: 'https://paystar.com.ng/reseller',
  },
  {
    path: '/login',
    title: "Login – PayStar VTU Platform Nigeria",
    description: "Log in to your PayStar account to buy data, airtime, pay bills and manage your wallet.",
    canonical: 'https://paystar.com.ng/login',
  },
  {
    path: '/accounts/create',
    title: "Create Free Account – PayStar Nigeria VTU Platform",
    description: "Sign up for a free PayStar account. Start buying cheap data and airtime instantly. No credit card required.",
    canonical: 'https://paystar.com.ng/accounts/create',
  },
  {
    path: '/buy-data',
    title: "Buy Cheap Data Bundles Nigeria 2025 | MTN, Airtel, Glo, 9mobile – PayStar",
    description: "Buy the cheapest SME data bundles in Nigeria. MTN, Airtel, Glo and 9mobile at wholesale prices. Instant delivery, 24/7.",
    canonical: 'https://paystar.com.ng/buy-data',
  },
  {
    path: '/buy-data/mtn',
    title: "Buy MTN Data Bundle Nigeria 2025 | Cheapest SME Data – PayStar",
    description: "MTN data bundles at Nigeria's lowest prices. 1GB from ₦270, 2GB from ₦490. SME data, instant delivery, 24/7 availability.",
    canonical: 'https://paystar.com.ng/buy-data/mtn',
  },
  {
    path: '/buy-data/airtel',
    title: "Buy Airtel Data Bundle Nigeria 2025 | Cheapest Rates – PayStar",
    description: "Airtel data bundles at Nigeria's lowest prices. 1GB from ₦280, 2GB from ₦520. SME data, instant delivery on PayStar.",
    canonical: 'https://paystar.com.ng/buy-data/airtel',
  },
  {
    path: '/buy-data/glo',
    title: "Buy Glo Data Bundle Nigeria 2025 | Cheapest Rates – PayStar",
    description: "Glo data bundles at Nigeria's lowest prices. 1GB from ₦250, 2GB from ₦470. Instant SME data delivery on PayStar.",
    canonical: 'https://paystar.com.ng/buy-data/glo',
  },
  {
    path: '/buy-data/9mobile',
    title: "Buy 9mobile Data Bundle Nigeria 2025 | Cheapest Rates – PayStar",
    description: "9mobile data bundles at Nigeria's lowest prices. 1GB from ₦280, 2GB from ₦520. Instant delivery on PayStar.",
    canonical: 'https://paystar.com.ng/buy-data/9mobile',
  },
  {
    path: '/buy-airtime',
    title: "Buy Cheap Airtime Nigeria | MTN, Airtel, Glo, 9mobile – PayStar",
    description: "Buy discounted airtime for all Nigerian networks. Earn up to 6.5% cashback as a reseller. Instant top-up on PayStar.",
    canonical: 'https://paystar.com.ng/buy-airtime',
  },
  {
    path: '/cable-tv',
    title: "Pay DSTV, GOTV & Startimes Subscription Nigeria – PayStar",
    description: "Renew DSTV, GOTV and Startimes subscriptions instantly on PayStar. All bouquets available. Fastest cable TV payment in Nigeria.",
    canonical: 'https://paystar.com.ng/cable-tv',
  },
  {
    path: '/electricity',
    title: "Buy Electricity Token Nigeria | NEPA PHCN Prepaid Units – PayStar",
    description: "Buy electricity tokens for all DisCos — IKEDC, EKEDC, AEDC, EEDC and more. Instant token delivery on PayStar Nigeria.",
    canonical: 'https://paystar.com.ng/electricity',
  },
  {
    path: '/exam-pins',
    title: "Buy WAEC, NECO & NABTEB Result Checker Pins Nigeria – PayStar",
    description: "Buy WAEC, NECO and NABTEB result checker scratch cards instantly. Delivered to your phone in seconds on PayStar.",
    canonical: 'https://paystar.com.ng/exam-pins',
  },
  {
    path: '/auto-purchase',
    title: "Auto Purchase & Scheduled Recharge Nigeria – PayStar",
    description: "Set up automatic data and airtime purchases on PayStar. Never run out of data again. Schedule recurring top-ups for yourself or customers.",
    canonical: 'https://paystar.com.ng/auto-purchase',
  },
  {
    path: '/about',
    title: "About PayStar | Nigeria's Trusted VTU Platform",
    description: "Learn about PayStar — Nigeria's fastest and most trusted VTU platform. Our mission, team, and commitment to affordable connectivity.",
    canonical: 'https://paystar.com.ng/about',
  },
  {
    path: '/contact',
    title: "Contact PayStar Nigeria | Support & Help Center",
    description: "Get in touch with PayStar support. WhatsApp, email, and live chat available. We respond within 1 hour.",
    canonical: 'https://paystar.com.ng/contact',
  },
  {
    path: '/privacy-policy',
    title: "Privacy Policy – PayStar Nigeria",
    description: "Read PayStar's privacy policy. How we collect, use and protect your data on Nigeria's leading VTU platform.",
    canonical: 'https://paystar.com.ng/privacy-policy',
  },
  {
    path: '/terms',
    title: "Terms & Conditions – PayStar Nigeria",
    description: "Read PayStar's terms and conditions. Rules governing use of Nigeria's fastest VTU platform.",
    canonical: 'https://paystar.com.ng/terms',
  },
  {
    path: '/refund-policy',
    title: "Refund Policy – PayStar Nigeria",
    description: "PayStar's refund policy for failed transactions. Fast, transparent refunds to your wallet. Pro users: 2hrs. Elite users: 30 seconds.",
    canonical: 'https://paystar.com.ng/refund-policy',
  },
  {
    path: '/api-docs',
    title: "PayStar API Documentation | VTU API Nigeria",
    description: "Integrate PayStar's VTU API into your app. REST API, webhooks, sandbox environment, and code samples for Node.js, Python and PHP.",
    canonical: 'https://paystar.com.ng/api-docs',
  },
  {
    path: '/developers',
    title: 'PayStar VTU API Documentation | Nigeria Data & Airtime API',
    description: 'Integrate PayStar VTU API into your app. Buy data, airtime, and pay bills programmatically. HMAC authentication, idempotency keys, full SDK. Start in 10 minutes.',
    canonical: 'https://paystar.com.ng/developers',
  },
  {
    path: '/docs',
    title: 'PayStar Developer Docs | VTU API for Nigeria',
    description: 'Full API documentation for the PayStar VTU platform. Data bundles, airtime top-up, cable TV, electricity via REST API.',
    canonical: 'https://paystar.com.ng/docs',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy – PayStar Nigeria',
    description: 'How PayStar collects, uses, and protects your personal data. NDPR compliant.',
    canonical: 'https://paystar.com.ng/privacy',
  },
  {
    path: '/terms',
    title: 'Terms of Service – PayStar Nigeria',
    description: 'PayStar terms and conditions. Understand your rights and responsibilities when using our VTU platform.',
    canonical: 'https://paystar.com.ng/terms',
  },
  {
    path: '/refund',
    title: 'Refund Policy – PayStar Nigeria',
    description: 'All failed transactions are refunded automatically within 5 minutes. Read our full refund and dispute policy.',
    canonical: 'https://paystar.com.ng/refund',
  },
];

// ── Main ──────────────────────────────────────────────────

const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf-8');

let successCount = 0;
let errorCount = 0;

for (const route of routes) {
  try {
    // Build output directory path
    const routeDir = route.path === '/'
      ? DIST
      : path.join(DIST, route.path);

    fs.mkdirSync(routeDir, { recursive: true });

    // Inject canonical + per-route meta into <head>
    const injection = [
      `  <link rel="canonical" href="${route.canonical}" />`,
      `  <meta name="description" content="${route.description.replace(/"/g, '&quot;')}" />`,
      `  <meta property="og:title" content="${route.title.replace(/"/g, '&quot;')}" />`,
      `  <meta property="og:description" content="${route.description.replace(/"/g, '&quot;')}" />`,
      `  <meta property="og:url" content="${route.canonical}" />`,
      `  <meta name="twitter:title" content="${route.title.replace(/"/g, '&quot;')}" />`,
      `  <meta name="twitter:description" content="${route.description.replace(/"/g, '&quot;')}" />`,
    ].join('\n');

    const html = template
      // Replace default title
      .replace(
        /<title>.*?<\/title>/,
        `<title>${route.title}</title>`
      )
      // Inject meta tags just before </head>
      .replace('</head>', `${injection}\n</head>`);

    fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf-8');
    console.log(`✅  ${route.path}`);
    successCount++;
  } catch (err) {
    console.error(`❌  ${route.path} — ${err.message}`);
    errorCount++;
  }
}

console.log(`\n🚀 Prerender complete — ${successCount} routes built, ${errorCount} errors`);
