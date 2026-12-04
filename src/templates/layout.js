import { site, suburbs } from '../data/site.js';
import { header, footer, esc, quoteModal } from './components.js';

export function localBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': ['LocalBusiness', 'HomeAndConstructionBusiness'],
    '@id': `${site.url}/#business`,
    name: site.name,
    alternateName: site.legalName,
    url: `${site.url}/`,
    telephone: site.phoneRaw,
    email: site.email,
    image: `${site.url}/images/logo-full.webp`,
    logo: `${site.url}/images/logo-full.webp`,
    slogan: site.tagline,
    description: 'Scheduled, set-day lawn mowing and garden care for homes, rentals and strata across Ipswich and Springfield, QLD.',
    priceRange: '$$',
    // Service-area business: no street address is published.
    address: { '@type': 'PostalAddress', addressLocality: site.suburb, addressRegion: site.state, postalCode: site.postcode, addressCountry: 'AU' },
    geo: { '@type': 'GeoCoordinates', latitude: site.geo.lat, longitude: site.geo.lng },
    areaServed: [
      { '@type': 'City', name: 'Ipswich', sameAs: 'https://en.wikipedia.org/wiki/Ipswich,_Queensland' },
      ...suburbs.map((s) => ({ '@type': 'Place', name: `${s}, QLD` })),
    ],
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '07:00', closes: '18:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday'], opens: '07:00', closes: '13:00' },
    ],
    sameAs: [site.gbp, site.mapsPlace, site.facebook],
    aggregateRating: { '@type': 'AggregateRating', ratingValue: site.rating, reviewCount: site.reviewCount, bestRating: '5' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog', name: 'Lawn and garden services',
      itemListElement: ['Lawn Mowing', 'Hedge Reduction', 'Gardening', 'Pressure Cleaning', 'Rubbish Removal', 'Mulch Laying', 'Weed Control', 'Sprinkler Installation', 'Irrigation'].map((n) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: n } })),
    },
  };
}

export function faqSchema(items) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
}

export function breadcrumbSchema(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${site.url}${it.href}` })) };
}

// Spam guard: a capture listener that sees every quote-form submit first and stops obvious bots (filled honeypot,
// sent within 3 seconds, Turnstile still running) before anything is sent. The lead endpoint ignores submissions that fill the honeypot.
// main.js supplies the full check (window.__bygSpamCheck); until it loads, the honeypot and the 3-second rule apply.
const spamGuard = `(function(){var t0=Date.now();window.__bygT0=t0;addEventListener('submit',function(e){var f=e.target;if(!f||!f.matches||!f.matches('form[data-quote-form]'))return;var hp=f.querySelector('.hp input');var r=window.__bygSpamCheck?window.__bygSpamCheck(f):(hp&&hp.value?'honeypot':(Date.now()-t0<3000?'too-fast':''));if(r){e.preventDefault();e.stopImmediatePropagation();try{f.dispatchEvent(new CustomEvent('byg:blocked',{detail:r}))}catch(x){}}},true)})();`;

export function page({ title, description, path, body, schema = [], onDark = true, noindex = false, ogImage = '/images/front-yard-mulch-garden-bed-ipswich-1000.webp', assetHash = '', preload = null }) {
  const canonical = `${site.url}${path}`;
  const json = [localBusinessSchema(), ...schema].map((s) => `<script type="application/ld+json">${JSON.stringify(s).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta name="theme-color" content="#2C3990">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${site.url}${ogImage}">
<meta property="og:locale" content="en_AU">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${site.url}${ogImage}">
<meta name="geo.region" content="AU-QLD">
<meta name="geo.placename" content="Raceview, Ipswich">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/images/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/images/icon-180.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
${preload ? `<link rel="preload" as="image" href="${preload.href}"${preload.srcset ? ` imagesrcset="${preload.srcset}" imagesizes="${preload.sizes}"` : ''} fetchpriority="high">` : ''}
<link rel="stylesheet" href="/assets/main.css?v=${assetHash}">
<script>${spamGuard}</script>
${site.clarityId ? `<script type="text/javascript">
    (function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "${site.clarityId}");
</script>` : ''}
${json}
</head>
<body>
${header({ onDark })}
<main id="main">
${body}
</main>
${footer()}
${path === '/contact/' || path === '/thank-you/' ? '' : quoteModal(path)}
<script src="/assets/main.js?v=${assetHash}" defer></script>
<script src="https://api.closebot.com/scripts/cb.js?source=NOaznR477jeopRlH" async></script>
</body>
</html>`;
}
