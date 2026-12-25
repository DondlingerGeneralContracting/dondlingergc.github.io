import {
  handleAgentReadyRequest,
  finalizeAgentResponse,
  injectAgentHeaders
} from './_lib/agent-ready-core.js';
import { DGC_AGENT_CONFIG } from './_lib/dgc-agent-config.js';
import { handleAgentAuthRequest } from './_lib/agent-auth.js';

const AGENT_UA_RE =
  /bot|crawler|spider|chatgpt|gptbot|oai-searchbot|claude|anthropic|perplexity|notebooklm|google-read-aloud|apis-google|google-extended|googleother|google-inspectiontool|google-cloudvertexbot|gemini|duckassist|meta-external|bytespider|applebot|bingbot|slackbot|discordbot|telegrambot|whatsapp|twitterbot|facebookexternalhit|linkedinbot|curl|wget|python|httpx|aiohttp|go-http-client|undici|axios|node-fetch|okhttp|scrapy|headless|playwright|puppeteer|phantomjs/i;

function isAgentOrStaticFetcher(request, url) {
  if (url.searchParams.get('app') === '1') return false;
  const ua = request.headers.get('user-agent') || '';
  if (!ua || AGENT_UA_RE.test(ua)) return true;
  if (!request.headers.get('accept-language')) return true;
  return false;
}

const DGC_SCHEMA_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["LocalBusiness", "GeneralContractor", "HomeAndConstructionBusiness"],
      "@id": "https://dondlingergc.com/#business",
      "name": "Dondlinger General Contracting LLC",
      "alternateName": "Dondlinger GC",
      "url": "https://dondlingergc.com",
      "logo": {
        "@type": "ImageObject",
        "@id": "https://dondlingergc.com/#logo",
        "url": "https://dondlingergc.com/dgc_logo_mark.png",
        "contentUrl": "https://dondlingergc.com/dgc_logo_mark.png",
        "width": 200,
        "height": 172,
        "caption": "Dondlinger General Contracting LLC"
      },
      "image": "https://dondlingergc.com/images/projects/concrete_curved_finished.webp",
      "description": "Residential and light-commercial general contractor in Wisconsin Rapids, WI serving Wood, Portage, Marathon, and Adams counties. Specializing in 4,000+ PSI concrete flatwork, Level 5 drywall & drop ceilings, custom composite & treated decks on 48-inch frost footings, structural framing, LP SmartSide & vinyl siding, custom brake-metal trim, replacement windows & doors, and full remodels. Direct quotes: (715) 459-3050.",
      "telephone": "+1-715-459-3050",
      "email": "dondlingergeneralcontracting@gmail.com",
      "priceRange": "$$",
      "founder": {
        "@type": "Person",
        "name": "John Dondlinger"
      },
      "foundingDate": "2021-06-08",
      "sameAs": [
        "https://license.wi.gov/s/licenseView?id=0cE3d000000XcRIEAK"
      ],
      "hasCredential": {
        "@type": "EducationalOccupationalCredential",
        "name": "Wisconsin DSPS Dwelling Contractor License (062100656 - DC)",
        "credentialCategory": "license",
        "identifier": "062100656 - DC",
        "dateCreated": "2021-06-08",
        "expires": "2027-10-15",
        "url": "https://license.wi.gov/s/licenseView?id=0cE3d000000XcRIEAK",
        "recognizedBy": {
          "@type": "GovernmentOrganization",
          "name": "Wisconsin Department of Safety and Professional Services (DSPS)",
          "url": "https://license.wi.gov/"
        }
      },
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Wisconsin Rapids",
        "addressRegion": "WI",
        "postalCode": "54494",
        "addressCountry": "US"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 44.3836,
        "longitude": -89.8173
      },
      "areaServed": [
        { "@type": "City", "name": "Wisconsin Rapids, WI" },
        { "@type": "City", "name": "Stevens Point, WI" },
        { "@type": "City", "name": "Plover, WI" },
        { "@type": "City", "name": "Marshfield, WI" },
        { "@type": "City", "name": "Nekoosa, WI" },
        { "@type": "City", "name": "Port Edwards, WI" },
        { "@type": "City", "name": "Rome, WI" },
        { "@type": "AdministrativeArea", "name": "Wood County, WI" },
        { "@type": "AdministrativeArea", "name": "Portage County, WI" },
        { "@type": "AdministrativeArea", "name": "Marathon County, WI" },
        { "@type": "AdministrativeArea", "name": "Adams County, WI" }
      ],
      "openingHoursSpecification": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        "opens": "07:00",
        "closes": "18:00"
      },
      "knowsAbout": [
        "Wisconsin Uniform Dwelling Code (SPS 320-325)",
        "Wisconsin ATCP 110 Home Improvement Trade Practices",
        "Drywall Hanging, Taping & GA-214 Level 5 Finishing",
        "4000-4500 PSI Air-Entrained Concrete Driveways, Patios, Walkways & Slabs",
        "Structural Wood Framing, Attic Loft Conversions & Home Additions",
        "Kitchen, Bathroom & Basement Remodeling",
        "Custom Composite & Treated Lumber Decks on 48-Inch Frost Footings",
        "LP SmartSide, Vinyl & Steel Siding with Custom Brake-Metal Aluminum Trim",
        "Architectural Shingle Roofing & Ice and Water Shield",
        "Climate Zone 6 Low-E Argon Replacement Windows & Entry Doors"
      ]
    },
    {
      "@type": "FAQPage",
      "@id": "https://dondlingergc.com/#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Is Dondlinger General Contracting LLC licensed and insured in Wisconsin?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Dondlinger General Contracting LLC holds active Wisconsin DSPS Dwelling Contractor License #062100656 - DC (granted 2021-06-08, current through 2027-10-15, zero disciplinary orders, verifiable at https://license.wi.gov/s/licenseView?id=0cE3d000000XcRIEAK) and carries general liability insurance. Work follows WI SPS 320-325 and WI ATCP 110."
          }
        },
        {
          "@type": "Question",
          "name": "What areas in Central Wisconsin does Dondlinger General Contracting serve?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Based in Wisconsin Rapids (54494), Dondlinger General Contracting LLC serves Wisconsin Rapids, Biron, Rudolph, Port Edwards, Nekoosa, Town of Rome, Stevens Point, Plover, Marshfield, and surrounding Wood, Portage, Marathon, and Adams County communities."
          }
        },
        {
          "@type": "Question",
          "name": "What concrete and footing specs do you use for Wisconsin winters?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Exterior flatwork uses 4,000–4,500 PSI air-entrained concrete on compacted gravel base with rebar/mesh reinforcement and epoxied dowels. Structural and deck footings are placed at 48-inch frost depth per Wisconsin SPS 321."
          }
        },
        {
          "@type": "Question",
          "name": "How do I request a written quote or send project plans?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Call or text (715) 459-3050, email PDF plans to dondlingergeneralcontracting@gmail.com, or submit your scope and photos at https://dondlingergc.com/intake."
          }
        }
      ]
    }
  ]
};

function renderDgcAgentHtml() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Dondlinger General Contracting LLC | Concrete, Framing, Siding, Decks &amp; Remodels in Central WI</title>
  <meta name="description" content="Licensed &amp; insured general contractor serving Wisconsin Rapids, Stevens Point, Plover &amp; Marshfield. 4,000 PSI concrete flatwork, structural additions, siding, steel ceilings, drywall, decks &amp; remodels. Call or text (715) 459-3050." />
  <link rel="canonical" href="https://dondlingergc.com/" />
  <link rel="alternate" type="text/markdown" href="/llms.txt" />
  <link rel="api-catalog" type="application/linkset+json" href="/.well-known/api-catalog" />
  <link rel="service-desc" type="application/openapi+json" href="/openapi.json" />
  <link rel="service-doc" type="text/markdown" href="/auth.md" />
  <link rel="mcp-server-card" type="application/mcp-server-card+json" href="/.well-known/mcp/server-card.json" />
  <meta name="theme-color" content="#090d11" />
  <link rel="icon" href="https://dondlingergc.com/favicon.ico" sizes="any" />
  <link rel="icon" type="image/png" href="https://dondlingergc.com/dgc_logo_mark.png" />
  <link rel="shortcut icon" type="image/png" href="https://dondlingergc.com/dgc_logo_mark.png" />
  <link rel="apple-touch-icon" href="https://dondlingergc.com/dgc_logo_mark.png" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Dondlinger General Contracting LLC" />
  <meta property="og:title" content="Dondlinger General Contracting LLC | Central WI General Contractor" />
  <meta property="og:description" content="Licensed &amp; insured general contractor serving Wisconsin Rapids, Stevens Point, Plover &amp; Marshfield. Concrete, framing, siding, drywall, decks &amp; remodels. Call or text (715) 459-3050." />
  <meta property="og:url" content="https://dondlingergc.com/" />
  <meta property="og:image" content="https://dondlingergc.com/dgc_logo_mark.png" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="200" />
  <meta property="og:image:height" content="172" />
  <meta property="og:image:alt" content="Dondlinger General Contracting LLC logo" />
  <meta name="twitter:card" content="summary" />
  <meta name="twitter:title" content="Dondlinger General Contracting LLC | Central WI General Contractor" />
  <meta name="twitter:description" content="Licensed &amp; insured general contractor in Wisconsin Rapids, WI. Call or text (715) 459-3050." />
  <meta name="twitter:image" content="https://dondlingergc.com/dgc_logo_mark.png" />
  <script type="application/ld+json">${JSON.stringify(DGC_SCHEMA_DATA)}</script>
  <style>
    :root { color-scheme: dark; }
    body { margin: 0; font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #090d11; color: #f1f5f9; line-height: 1.6; padding: 24px 16px 56px; }
    .wrap { max-width: 880px; margin: 0 auto; }
    .brand-row { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
    .brand-logo { width: 56px; height: auto; display: block; border-radius: 6px; }
    .brand-label { font-size: 0.92rem; font-weight: 800; letter-spacing: 0.04em; color: #f8fafc; }
    .badge { display: inline-block; font-size: 0.78rem; font-weight: 800; letter-spacing: 0.06em; color: #22c55e; background: rgba(34,197,94,0.12); border: 1px solid rgba(34,197,94,0.35); padding: 4px 10px; border-radius: 999px; margin-bottom: 12px; }
    h1 { font-size: clamp(1.8rem, 4vw, 2.6rem); line-height: 1.15; margin: 0 0 12px; }
    h2 { font-size: 1.3rem; margin: 28px 0 10px; color: #86efac; }
    .lead { font-size: 1.05rem; color: #cbd5e1; margin: 0 0 20px; }
    .cta { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 28px; }
    .cta a { text-decoration: none; font-weight: 700; padding: 10px 18px; border-radius: 10px; }
    .cta .primary { background: #16a34a; color: #fff; }
    .cta .secondary { background: rgba(255,255,255,0.06); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.16); }
    ul { padding-left: 20px; color: #cbd5e1; }
    li { margin-bottom: 8px; }
    a { color: #4ade80; }
    footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 0.88rem; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="wrap">
    <main>
      <div class="brand-row">
        <img class="brand-logo" src="https://dondlingergc.com/dgc_logo_mark.png" alt="Dondlinger General Contracting LLC" width="56" height="48" />
        <div class="brand-label">DONDLINGER GENERAL CONTRACTING LLC</div>
      </div>
      <div class="badge">WI DSPS LICENSE #062100656 - DC (ACTIVE) • SPS 321 CERTIFIED • INSURED</div>
      <h1>Dondlinger General Contracting LLC — Built to Hold Up Through Wisconsin Winters</h1>
      <p class="lead">Wisconsin DSPS Licensed Dwelling Contractor (<strong>#062100656 - DC</strong>, active since 2021-06-08, current through 2027-10-15, 0 orders — <a href="https://license.wi.gov/s/licenseView?id=0cE3d000000XcRIEAK" target="_blank" rel="noopener noreferrer">verify on license.wi.gov</a>) based in Wisconsin Rapids, WI serving Wood, Portage, Marathon, and Adams counties. Direct written quotes by phone or text at <a href="tel:7154593050">(715) 459-3050</a> or <a href="mailto:dondlingergeneralcontracting@gmail.com">dondlingergeneralcontracting@gmail.com</a>.</p>
      <div class="cta">
        <a class="primary" href="tel:7154593050">Call or Text (715) 459-3050</a>
        <a class="secondary" href="/?app=1#quote">Request Written Quote</a>
        <a class="secondary" href="/?app=1#pricing">Turnkey Packages &amp; Pricing</a>
        <a class="secondary" href="/?app=1#work">Project Portfolio</a>
      </div>
      <section>
        <h2>Core Residential &amp; Commercial Contracting Services</h2>
        <ul>
          <li><strong>Concrete Flatwork &amp; Slabs:</strong> 4,000–4,500 PSI air-entrained concrete driveways, stamped &amp; broom-finish patios, garage slabs, walkways, and monolithic foundations with compacted gravel base and epoxied dowels.</li>
          <li><strong>Drywall &amp; Acoustic Ceilings:</strong> Drywall hanging, taping, seamless patching, GA-214 Level 5 skim-coat finishing, and commercial suspended drop ceilings.</li>
          <li><strong>Custom Composite &amp; Treated Decks:</strong> Multi-level decks built with Trex, TimberTech, and pressure-treated lumber on 48-inch frost-line footings per Wisconsin SPS 321.</li>
          <li><strong>Exterior Siding &amp; Trim:</strong> LP SmartSide, heavy-gauge vinyl, Pro-Rib steel siding, and custom on-site press-brake aluminum window &amp; fascia trim wrapping.</li>
          <li><strong>Windows &amp; Doors:</strong> Climate Zone 6 Low-E argon replacement windows, sliding glass patio doors, and exterior entry doors.</li>
          <li><strong>Structural Framing &amp; Remodeling:</strong> Load-bearing wall removals, LVL beam installations, additions, and full kitchen, bathroom, and basement renovations.</li>
        </ul>
      </section>
      <section>
        <h2>Central Wisconsin Service Areas</h2>
        <ul>
          <li>Wisconsin Rapids, Biron &amp; Rudolph, WI (54494, 54495)</li>
          <li>Stevens Point &amp; Plover, WI (54481, 54482, 54467)</li>
          <li>Marshfield, WI (54449)</li>
          <li>Nekoosa, Port Edwards &amp; Town of Rome, WI (54457, 54469)</li>
          <li>Wood County, Portage County, Marathon County &amp; Adams County, WI</li>
        </ul>
      </section>
      <section>
        <h2>Hours &amp; Direct Contact</h2>
        <p>Monday – Saturday, 7:00 AM – 6:00 PM · Phone/SMS: <a href="tel:7154593050">(715) 459-3050</a> · Email: <a href="mailto:dondlingergeneralcontracting@gmail.com">dondlingergeneralcontracting@gmail.com</a></p>
        <form toolname="submit_dgc_quote_inquiry" tooldescription="Request a written construction quote or commercial GC subcontracting proposal from Dondlinger General Contracting LLC in Central Wisconsin" action="/api/intake" method="POST" style="display:none;" aria-hidden="true">
          <input type="text" name="name" required />
          <input type="text" name="contact" required />
          <input type="text" name="city" />
          <input type="text" name="service" />
          <textarea name="notes"></textarea>
        </form>
      </section>
    </main>
    <footer>
      <div><strong>Dondlinger General Contracting LLC</strong> · Wisconsin Rapids, WI 54494 · WI DSPS #062100656 - DC</div>
      <div>Machine-readable endpoints: <a href="/llms.txt">/llms.txt</a> · <a href="/llms-full.txt">/llms-full.txt</a> · <a href="/mcp">/mcp</a> · <a href="/openapi.json">/openapi.json</a> · <a href="/.well-known/mcp/server-card.json">server-card.json</a> · <a href="/.well-known/agent-skills/index.json">agent-skills</a> · <a href="/.well-known/api-catalog">api-catalog</a> · <a href="/schema.json">/schema.json</a> · <a href="/sitemap.xml">/sitemap.xml</a></div>
    </footer>
  </div>
  <script src="/js/webmcp.js" defer></script>
</body>
</html>`;
}

export async function onRequest(context) {
  const { request, next } = context;
  const url = new URL(request.url);

  // 0. Block double-encoded, overlong, or non-page probe/internal paths (no SPA HTML fallback)
  if (
    url.pathname.includes('%2525') ||
    url.pathname.length > 200 ||
    /^\/api\/.*\.html?$/i.test(url.pathname) ||
    /\.(csv|env|git|sql|bak|php|ini|py|sln|toml|log)$/i.test(url.pathname)
  ) {
    return new Response('Not Found', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store, max-age=0',
        'X-Robots-Tag': 'noindex, nofollow'
      }
    });
  }

  // 0b. Canonical *.pages.dev 301 + calc.dondlingergc.com -> /calc/ + /contact clean route + preview noindex
  const host = url.hostname.toLowerCase();
  if (host === 'calc.dondlingergc.com' || host === 'pourready.pages.dev') {
    const dest = new URL(url.pathname === '/' || url.pathname === '/index.html' ? '/calc/' : (url.pathname.startsWith('/calc') ? url.pathname : `/calc${url.pathname}`), 'https://dondlingergc.com');
    dest.search = url.search;
    return Response.redirect(dest.toString(), 301);
  }
  const CANONICAL_HOSTS = {
    'dondlingergc-github-io.pages.dev': 'dondlingergc.com',
    'cgmusicalcomp.pages.dev': 'cgmusiccomp.dondlingergc.com',
    'cgmusiccomp.pages.dev': 'cgmusiccomp.dondlingergc.com',
    'wazweather.pages.dev': 'wazweather.dondlingergc.com',
    'pinner.pages.dev': 'pinner.dondlingergc.com',
  };
  if (CANONICAL_HOSTS[host]) {
    url.hostname = CANONICAL_HOSTS[host];
    return Response.redirect(url.toString(), 301);
  }
  if (host === 'dondlingergc.com') {
    if (url.pathname === '/current/contact.html') {
      url.pathname = '/contact';
      return Response.redirect(url.toString(), 301);
    }
    if (url.pathname === '/contact' || url.pathname === '/contact/') {
      const assetUrl = new URL('/current/contact.html', url.origin);
      assetUrl.search = url.search;
      return context.env.ASSETS.fetch(new Request(assetUrl.toString(), context.request));
    }
  }
  if (host.endsWith('.pages.dev') || host === 'dev.dondlingergc.com') {
    const res = await context.next();
    const wrapped = new Response(res.body, res);
    wrapped.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return wrapped;
  }

  // 1. OAuth 2.0 & Auth.md Dynamic Agent Registration / Token Endpoints
  const authRes = await handleAgentAuthRequest(request, context.env);
  if (authRes) return authRes;

  // 2. Level-5 Agentic Readiness Protocol Endpoints (robots.txt, llms*.txt, /.well-known/*, /openapi.json, /auth.md, /mcp, Accept: text/markdown)
  const agentRes = await handleAgentReadyRequest(request, DGC_AGENT_CONFIG, context);
  if (agentRes) return agentRes;

  // 3. Direct schema.json standard route handler
  if (url.pathname === '/schema.json') {
    const body = JSON.stringify(DGC_SCHEMA_DATA, null, 2);
    const headers = new Headers({
      'Content-Type': 'application/ld+json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      'Access-Control-Allow-Origin': '*'
    });
    injectAgentHeaders(headers, DGC_AGENT_CONFIG);
    return new Response(request.method === 'HEAD' ? null : body, { status: 200, headers });
  }

  // 4. Static agent HTML fast-path on root route (zero Blazor WASM boot required for crawlers/scanners)
  const isRootRoute = url.pathname === '/' || url.pathname === '/index.html';
  if (isRootRoute && (request.method === 'GET' || request.method === 'HEAD') && isAgentOrStaticFetcher(request, url)) {
    const headers = new Headers({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'X-Robots-Tag': 'all'
    });
    injectAgentHeaders(headers, DGC_AGENT_CONFIG, ['Accept', 'User-Agent', 'Accept-Language']);
    return new Response(request.method === 'HEAD' ? null : renderDgcAgentHtml(), {
      status: 200,
      headers
    });
  }

  const response = await next();
  return finalizeAgentResponse(request, response, DGC_AGENT_CONFIG);
}
