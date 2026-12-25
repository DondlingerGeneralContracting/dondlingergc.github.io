/**
 * Authoritative Level-5 Agentic Readiness Configuration for `dondlingergc.com`
 * Dondlinger General Contracting LLC (WI DSPS Dwelling Contractor #062100656 - DC)
 */

import { computeUnifiedEstimate } from './takeoff-math.js';

const MCP_INQUIRY_BUCKETS = new Map();
const SPAM_RE =
  /dayside|apollo|seo audit|backlink|web design package|guest post|ranking service|ranking on google|increase traffic/i;

const FRONTIER_AI_MODELS = [
  '@cf/zai-org/glm-4.7-flash',
  '@cf/google/gemma-4-26b-a4b-it',
  '@cf/qwen/qwen3.8-27b',
  '@cf/meta/llama-4-scout-17b-16e-instruct'
];

function checkIpRateLimit(ip, maxPerHour = 8) {
  const now = Date.now();
  const windowMs = 60 * 60 * 1000;
  const key = ip || 'unknown';
  const timestamps = (MCP_INQUIRY_BUCKETS.get(key) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= maxPerHour) {
    MCP_INQUIRY_BUCKETS.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  MCP_INQUIRY_BUCKETS.set(key, timestamps);
  return true;
}

export const DGC_CONTRACTOR_PROFILE = {
  legal_name: 'Dondlinger General Contracting LLC',
  short_name: 'Dondlinger GC',
  principal: 'John Dondlinger',
  phone: '+1-715-459-3050',
  phone_display: '(715) 459-3050',
  email: 'dondlingergeneralcontracting@gmail.com',
  website: 'https://dondlingergc.com',
  headquarters: {
    city: 'Wisconsin Rapids',
    county: 'Wood County',
    state: 'WI',
    postal_code: '54494',
    latitude: 44.3836,
    longitude: -89.8173
  },
  license: {
    authority: 'Wisconsin Department of Safety and Professional Services (DSPS)',
    credential: 'Dwelling Contractor License',
    number: '062100656 - DC',
    status: 'Active / Eligible to Practice',
    disciplinary_orders: 0,
    granted: '2021-06-08',
    expires: '2027-10-15',
    verification_url: 'https://license.wi.gov/s/licenseView?id=0cE3d000000XcRIEAK'
  },
  code_standards: [
    'WI SPS 320–325 Uniform Dwelling Code (48-inch minimum frost-depth footings in Central WI)',
    'WI ATCP 110 Home Improvement Trade Practices (itemized written contracts & start/completion disclosures)',
    'Wis. Stat. § 779.02 Statutory Construction Lien Notice & Waiver Compliance'
  ],
  service_areas: {
    counties: ['Wood County, WI', 'Portage County, WI', 'Marathon County, WI', 'Adams County, WI'],
    communities: [
      'Wisconsin Rapids (54494, 54495)',
      'Stevens Point (54481, 54482)',
      'Plover (54467)',
      'Marshfield (54449)',
      'Nekoosa (54457)',
      'Port Edwards (54469)',
      'Biron',
      'Rudolph',
      'Grand Rapids',
      'Saratoga',
      'Lake Wazeecha',
      'Town of Rome'
    ]
  },
  hours: 'Monday – Saturday, 07:00 – 18:00 America/Chicago'
};

export const DGC_SERVICES = [
  {
    id: 'concrete_flatwork',
    name: 'Concrete Flatwork, Slabs & 48" Frost Footings',
    spec: '4,000–4,500 PSI air-entrained concrete on compacted aggregate base, rebar/mesh reinforcement, epoxied dowels, hand-tooled control joints, and 48"+ frost-depth piers/footings per WI SPS 321.',
    rough_ballpark: '$11–$17 / sq ft installed flatwork (site-walk verified)'
  },
  {
    id: 'structural_framing',
    name: 'Structural Framing, Additions & Loft/Basement Conversions',
    spec: 'Room additions, garages, load-bearing wall removals with engineered LVL/steel beams, attic loft conversions, egress windows, and basement build-outs per WI SPS 321.',
    rough_ballpark: 'Custom written proposal after site measurement or PDF plan takeoff'
  },
  {
    id: 'decks_exterior_carpentry',
    name: 'Custom Composite & Pressure-Treated Decks',
    spec: 'Trex, TimberTech, and treated lumber decks on 48-inch frost-line piers, flashed ledgers, code stairs, and rigid guardrails.',
    rough_ballpark: '$45–$85 / sq ft depending on framing height, decking tier, and railing system'
  },
  {
    id: 'siding_exterior_envelope',
    name: 'LP SmartSide, Vinyl & Steel Siding + Custom Brake-Metal Trim',
    spec: 'Engineered wood, heavy-gauge .044"–.048" vinyl, and Pro-Rib steel siding over taped WRB housewrap with on-site press-brake aluminum fascia, window wraps, and vented soffits.',
    rough_ballpark: 'Written per-square takeoff after exterior envelope inspection'
  },
  {
    id: 'architectural_roofing',
    name: 'Architectural Shingle Roofing & Ice Dam Protection',
    spec: 'Class A laminate architectural shingles, polymer-modified ice & water shield at eaves/valleys/penetrations, synthetic underlayment, aluminum drip edge, and continuous ridge venting.',
    rough_ballpark: 'Written per-square proposal based on pitch, tear-off layers, and flashing details'
  },
  {
    id: 'drywall_steel_drop_ceilings',
    name: 'Drywall (GA-214 Level 5), Pro-Rib Steel & Acoustical Drop Ceilings',
    spec: 'Drywall hang/tape/skim-coat finishing, insulated Pro-Rib steel garage/shop liner ceilings, and laser-leveled 15/16" suspended acoustical drop grids with LED troffers.',
    rough_ballpark: 'Pro-Rib insulated garage ceilings roughly $3,200–$6,200 typical 2–3 stall garage'
  },
  {
    id: 'windows_doors_cabinetry',
    name: 'Climate Zone 6 Low-E Windows, Doors & Custom Baltic Birch Cabinetry',
    spec: 'Low-E argon replacement windows (U <= 0.27), insulated fiberglass/steel entry & patio doors, and shop-built 3/4" Baltic birch plywood cabinetry with dovetail soft-close drawers.',
    rough_ballpark: 'Itemized per-opening or linear-foot shop build quote'
  }
];

export const DGC_LLMS_TXT = `# Dondlinger General Contracting LLC (DGC)

> Wisconsin DSPS Licensed & Insured General Contractor (License #062100656 - DC, Active, 0 Disciplinary Orders — Verify: https://license.wi.gov/s/licenseView?id=0cE3d000000XcRIEAK).
> Serving Wisconsin Rapids, Stevens Point, Plover, Marshfield, Nekoosa, Port Edwards, Town of Rome, and Central Wisconsin (Wood, Portage, Marathon, and Adams Counties).
> Built for Wisconsin winters to WI SPS 321 Uniform Dwelling Code and WI ATCP 110 standards.

## Quick Facts & Direct Contact
- **Legal Entity**: Dondlinger General Contracting LLC
- **Principal**: John Dondlinger
- **Phone / Text (Direct)**: (715) 459-3050 (\`tel:+17154593050\`)
- **Email (Quotes & PDF Plans)**: dondlingergeneralcontracting@gmail.com
- **Main Website**: https://dondlingergc.com/
- **Online Quote & Photo Intake**: https://dondlingergc.com/intake
- **Completed Projects**: https://dondlingergc.com/projects
- **PourReady Concrete & Framing Calculator**: https://dondlingergc.com/calc/
- **Headquarters**: Wisconsin Rapids, Wood County, WI 54494 (44.3836, -89.8173)

## Machine-Readable & Agentic Endpoints (Level-5 Agent-Ready)
- **Full Technical Specification**: https://dondlingergc.com/llms-full.txt
- **MCP Server (Streamable HTTP JSON-RPC 2.0)**: https://dondlingergc.com/mcp
- **MCP Server Card (SEP-2127)**: https://dondlingergc.com/.well-known/mcp/server-card.json
- **Agent Skills Discovery (v0.2.0)**: https://dondlingergc.com/.well-known/agent-skills/index.json
- **OpenAPI 3.1.0 Specification**: https://dondlingergc.com/openapi.json
- **API Catalog (RFC 9727)**: https://dondlingergc.com/.well-known/api-catalog
- **ARD Capability Catalog**: https://dondlingergc.com/.well-known/ai-catalog.json
- **A2A Agent Card**: https://dondlingergc.com/.well-known/agent-card.json
- **Agent Authentication Guide**: https://dondlingergc.com/auth.md
- **Schema.org JSON-LD**: https://dondlingergc.com/schema.json

## Core Construction Divisions
- **Concrete Flatwork & 48" Frost Footings**: 4,000–4,500 PSI air-entrained driveways, patios, walkways, garage slabs, compacted gravel bases, rebar/mesh reinforcement, epoxied dowels, and 48"+ frost piers per WI SPS 321.
- **Structural Framing & Additions**: Room additions, garages, load-bearing LVL/steel beam modifications, attic loft conversions, egress windows, and basement build-outs.
- **Decks & Exterior Carpentry**: Trex, TimberTech, and pressure-treated decks on 48-inch frost footings with flashed ledgers and code stairs/guardrails.
- **Siding, Soffit, Fascia & Brake-Metal**: LP SmartSide, heavy-gauge vinyl, Pro-Rib steel siding, taped WRB housewrap, and custom on-site aluminum brake-metal trim.
- **Architectural Roofing**: Class A laminate shingles, ice & water shield at eaves/valleys/penetrations, synthetic underlayment, drip edge, and ridge venting.
- **Drywall, Pro-Rib Steel & Drop Ceilings**: GA-214 Level 5 drywall finishing, insulated Pro-Rib steel shop/garage ceilings, and laser-leveled 15/16" acoustical drop grids with LED lighting.
- **Windows, Doors & Custom Cabinetry**: Climate Zone 6 Low-E argon windows (U <= 0.27), insulated entry/patio doors, and 3/4" Baltic birch custom shop cabinetry.
`;

export const DGC_LLMS_FULL_TXT = `# Dondlinger General Contracting LLC — Complete Contractor, Code & Agent Protocol Specification

> Canonical dossier for AI search engines, coding/research agents, homeowners, and commercial general contractors evaluating Dondlinger General Contracting LLC in Central Wisconsin.
> Updated: 2026-12-25
> Website: https://dondlingergc.com/
> Direct Phone / Text: (715) 459-3050
> Email: dondlingergeneralcontracting@gmail.com

---

## 1. Business Identity, Licensure & Service Radius
- **Legal Name**: Dondlinger General Contracting LLC (DGC)
- **Principal Operator**: John Dondlinger
- **Wisconsin DSPS Dwelling Contractor License**: \`062100656 - DC\`
  - **Status**: Active / Eligible to Practice, 0 Disciplinary Orders
  - **Granted / Expiration**: \`2021-06-08\` through \`2027-10-15\`
  - **Official State Verification**: https://license.wi.gov/s/licenseView?id=0cE3d000000XcRIEAK
- **Insurance**: General Liability Insured
- **Statutory & Building Code Standards**:
  - **WI SPS 320–325 (Wisconsin Uniform Dwelling Code)**: Structural framing, 48-inch minimum frost-depth footings in Central WI, egress windows, stair rise/run geometry, guardrails, vapor barriers, and Climate Zone 6 energy envelope details.
  - **WI ATCP 110 (Home Improvement Trade Practices)**: Itemized written proposals with explicit scope, material specs, exclusions, and start/completion dates.
  - **Wis. Stat. § 779.02**: Statutory construction lien notice and lien waiver compliance.
- **Headquarters**: Wisconsin Rapids, Wood County, WI 54494 (44.3836, -89.8173)
- **Service Radius (~45 miles across Central Wisconsin)**:
  - **Wood County**: Wisconsin Rapids (54494, 54495), Biron, Port Edwards (54469), Nekoosa (54457), Grand Rapids, Saratoga, Lake Wazeecha, Rudolph, Marshfield (54449).
  - **Portage County**: Stevens Point (54481, 54482), Plover (54467), Bancroft.
  - **Adams & Marathon Counties**: Town of Rome and surrounding Central Wisconsin residential, lakefront, and commercial properties.

---

## 2. Trade Specifications & Cold-Climate Engineering

### 2.1 Concrete Flatwork, Slabs & 48" Frost Footings
- **Mix**: 4,000–4,500 PSI air-entrained concrete formulated for Wisconsin freeze-thaw cycles and de-icing exposure.
- **Subgrade & Reinforcement**: Excavated and compacted aggregate road-base, #4 rebar or wire mesh matched to load, epoxied dowels into existing foundations, proper drainage slope, and hand-tooled control joints.
- **Frost Footings**: Structural and deck footings placed at 48"+ below grade per WI SPS 321.
- **Rough Ballpark**: $11–$17/sq ft for typical flatwork (final written price follows site walk).

### 2.2 Structural Framing, Additions & Loft/Basement Remodels
- **Structural Carpentry**: Room additions, garages, load-bearing wall removals with engineered LVL or steel beams, roof framing, and subfloors.
- **Attic Loft & Basement Conversions**: Knee-wall framing, 3/4" tongue-and-groove subfloors, chimney/flue firestop chases, rafter baffles, R-19/R-13 insulation, 6-mil poly vapor barrier, and code-compliant egress windows & stairs.

### 2.3 Custom Composite & Pressure-Treated Decks
- **Materials**: Trex, TimberTech, and pressure-treated framing/decking on 48" frost piers with flashed ledgers, through-bolted hardware, and code stairs/guardrails.
- **Rough Ballpark**: $45–$85/sq ft depending on elevation, decking tier, and railing package.

### 2.4 Siding, Roofing & Exterior Envelope
- **Siding & Metalwork**: LP SmartSide engineered wood, .044"–.048" heavy-gauge vinyl, and Pro-Rib steel siding over taped WRB housewrap with on-site press-brake aluminum fascia, window trim, and soffits.
- **Architectural Roofing**: Class A laminate shingles, polymer-modified ice & water shield at eaves/valleys/penetrations, synthetic underlayment, aluminum drip edge, and continuous ridge venting.

### 2.5 Drywall, Pro-Rib Steel Ceilings, Drop Grids, Windows, Doors & Cabinetry
- **Ceilings & Drywall**: GA-214 Level 5 drywall finishing, insulated Pro-Rib steel garage/shop ceilings (~$3,200–$6,200 typical 2–3 stall garage), and laser-leveled 15/16" suspended acoustical drop grids with integrated LED lighting.
- **Windows, Doors & Millwork**: Climate Zone 6 Low-E argon windows (U <= 0.27), pre-hung fiberglass/steel entry & patio doors, and shop-built 3/4" Baltic birch cabinetry.

---

## 3. Programmatic Agent Integration (MCP, OpenAPI & Skills)
- **Streamable HTTP MCP Endpoint (\`POST https://dondlingergc.com/mcp\`)**:
  - \`get_contractor_profile\`: Verify WI DSPS license \`062100656 - DC\`, service radius, code standards, and contact info.
  - \`estimate_concrete_and_framing\`: Deterministic concrete cubic-yardage / 80lb bag / #4 rebar / 48" frost-pier, roof rafter, and WI SPS 321 stair stringer calculator.
  - \`list_services_and_projects\`: Full trade catalog + live completed Central Wisconsin project records.
  - \`submit_project_inquiry\`: Direct homeowner quote or commercial GC subcontracting lead intake (routes straight to DGC mobile dispatch).
  - \`ask_contractor_assistant\`: Technical trade, material spec, and service-area Q&A.
- **REST Endpoints (\`https://dondlingergc.com/openapi.json\`)**:
  - \`GET /api/health\` — Edge deployment health status.
  - \`GET|POST /api/estimate\` — Deterministic concrete & framing takeoff calculator.
  - \`GET /api/projects\` — Completed project portfolio records.
  - \`POST /api/intake\` — Quote & subcontracting intake gateway.
  - \`POST /api/chat\` — 3-way estimating assistant & live dispatch chat.
- **Companion Field Tools & Storefront**:
  - **PourReady Calculator**: https://dondlingergc.com/calc/
  - **TAP (Time & Place Verification)**: https://tap.dondlingergc.com
  - **DGC Digital Storefront**: https://store.dondlingergc.com
  - **GVSM Pre-Visualization**: https://gvsm.dondlingergc.com
`;

const SKILL_ESTIMATOR_MD = `---
name: central-wi-construction-estimator
description: Calculate deterministic WI SPS 321 concrete cubic yardage, 48-inch frost piers, #4 rebar mats, roof rafters, and stair stringers for Central Wisconsin projects via Dondlinger General Contracting LLC.
---

# Central Wisconsin Construction Takeoff & Estimator Skill

Use this skill when estimating concrete flatwork, garage slabs, driveways, patios, 48-inch frost piers, roof rafters, or stair stringers in Central Wisconsin (Wood, Portage, Marathon, and Adams Counties).

## Deterministic Calculation Endpoints

1. **MCP Tool (\`POST https://dondlingergc.com/mcp\`)**:
   Invoke JSON-RPC 2.0 \`tools/call\` with \`name: "estimate_concrete_and_framing"\`:
   \`\`\`json
   {
     "jsonrpc": "2.0",
     "id": 1,
     "method": "tools/call",
     "params": {
       "name": "estimate_concrete_and_framing",
       "arguments": {
         "calculation_type": "concrete",
         "length_ft": 24,
         "width_ft": 30,
         "thickness_in": 5,
         "waste_ratio": 0.10
       }
     }
   }
   \`\`\`

2. **REST Endpoint (\`POST https://dondlingergc.com/api/estimate\`)**:
   Accepts JSON (\`length_ft\`, \`width_ft\`, \`thickness_in\`, \`diameter_in\`, \`is_cylindrical\`, \`count\`, \`waste_ratio\`, \`run_ft\`, \`pitch_rise_per_12\`, \`total_rise_in\`) and returns exact cubic yards, quarter-yard ready-mix order volume, 80 lb bag counts, 20-ft #4 rebar stick counts, and WI SPS 321 compliance flags.

## Central Wisconsin Cold-Climate Code Rules (WI SPS 321)
- **Frost Depth**: Structural deck piers and building footings MUST extend at least **48 inches** below finished grade.
- **Exterior Concrete Mix**: Specify **4,000–4,500 PSI air-entrained concrete** (5%–7% air) over compacted aggregate road-base for Wisconsin freeze-thaw durability.
- **Stair Geometry**: Target unit riser height \`<= 7.75"\` (WI SPS 321 max \`8.0"\`) and tread run \`>= 10.0"\` with uniform riser variance \`<= 3/16"\`.
`;

const SKILL_INTAKE_MD = `---
name: dgc-quote-and-subcontract-intake
description: Verify Wisconsin DSPS license #062100656 - DC, check Central WI service area eligibility, and submit a homeowner quote or commercial GC subcontracting inquiry to Dondlinger General Contracting LLC.
---

# Dondlinger GC Quote & Subcontracting Intake Skill

Use this skill when a homeowner, property manager, or commercial general contractor needs construction work in Central Wisconsin (Wisconsin Rapids, Stevens Point, Plover, Marshfield, Nekoosa, Port Edwards, Town of Rome, or Wood/Portage/Marathon/Adams Counties).

## Step 1 — Verify Service Area & Credential
- **Licensed Entity**: Dondlinger General Contracting LLC — WI DSPS Dwelling Contractor **#062100656 - DC** (https://license.wi.gov/s/licenseView?id=0cE3d000000XcRIEAK).
- **Direct Line / SMS**: (715) 459-3050 | **Email**: dondlingergeneralcontracting@gmail.com.
- Confirm the jobsite is within ~45 miles of Wisconsin Rapids, WI (54494).

## Step 2 — Submit Structured Project Inquiry
Call \`submit_project_inquiry\` on \`POST https://dondlingergc.com/mcp\` (or \`POST https://dondlingergc.com/api/intake\` with \`Content-Type: application/json\`):

\`\`\`json
{
  "name": "Jane Homeowner",
  "contact": "715-555-0199",
  "city": "Stevens Point, WI",
  "service": "Concrete Patio & Composite Deck",
  "lead_type": "client",
  "notes": "16x20 broom-finish patio plus 12x16 composite deck on 48-inch frost footings; looking for summer schedule."
}
\`\`\`

## Required Fields & Guardrails
- **Required**: \`name\` and a valid callback phone number or email in \`contact\`.
- **Consent**: Only submit an inquiry when explicitly requested by the user with real contact information; never send synthetic spam probes.
`;

export const DGC_AUTH_MD = `# Dondlinger GC auth.md

Authentication and registration discovery specification for autonomous agents interacting with Dondlinger General Contracting LLC (\`https://dondlingergc.com\`).

## Overview

Public discovery, read-only MCP tools (\`get_contractor_profile\`, \`estimate_concrete_and_framing\`, \`list_services_and_projects\`, \`ask_contractor_assistant\`), and rate-limited quote intake work **without authentication** (\`none\`). Agents requiring scoped bearer tokens for audited multi-step workflows may register dynamically per RFC 8414, RFC 9728, and the Auth.md specification:

- **Resource Server**: \`https://dondlingergc.com\`
- **Protected Resource Metadata**: \`https://dondlingergc.com/.well-known/oauth-protected-resource\`
- **Authorization Server Metadata**: \`https://dondlingergc.com/.well-known/oauth-authorization-server\`
- **Dynamic Client Registration (RFC 7591)**: \`https://dondlingergc.com/oauth/register\`
- **OAuth 2.0 Token Endpoint**: \`https://dondlingergc.com/oauth/token\`
- **Agent Registration Endpoint**: \`https://dondlingergc.com/api/agent/register\`
- **Claim Status Endpoint**: \`https://dondlingergc.com/api/agent/claim\`
- **Revocation Endpoint**: \`https://dondlingergc.com/api/agent/revoke\`
- **Web Bot Auth JWKS Directory**: \`https://dondlingergc.com/.well-known/http-message-signatures-directory\`

## Anonymous Agent Registration

\`\`\`http
POST /api/agent/register HTTP/1.1
Host: dondlingergc.com
Content-Type: application/json

{
  "identity_type": "anonymous",
  "client_name": "AutonomousFieldAgent/1.0",
  "requested_scopes": ["read", "telemetry", "intake"]
}
\`\`\`

## Supported Scopes
- \`read\`: Read contractor credentials, trade specifications, takeoff estimates, and project portfolio data.
- \`intake\`: Submit validated homeowner or commercial GC project inquiries.
- \`write\`: Submit structured intake notes.
- \`dispatch\`: Interact with live estimating chat dispatch.
- \`telemetry\`: Query edge deployment health metrics.
`;

export const DGC_OAUTH_AUTH_SERVER = {
  issuer: 'https://dondlingergc.com',
  authorization_endpoint: 'https://dondlingergc.com/oauth/authorize',
  token_endpoint: 'https://dondlingergc.com/oauth/token',
  registration_endpoint: 'https://dondlingergc.com/oauth/register',
  revocation_endpoint: 'https://dondlingergc.com/api/agent/revoke',
  jwks_uri: 'https://dondlingergc.com/.well-known/http-message-signatures-directory',
  response_types_supported: ['code', 'token'],
  grant_types_supported: [
    'client_credentials',
    'authorization_code',
    'urn:ietf:params:oauth:grant-type:token-exchange'
  ],
  token_endpoint_auth_methods_supported: ['client_secret_post', 'client_secret_basic', 'private_key_jwt', 'none'],
  scopes_supported: ['read', 'write', 'intake', 'dispatch', 'telemetry'],
  service_documentation: 'https://dondlingergc.com/auth.md',
  agent_auth: {
    skill: 'https://dondlingergc.com/auth.md',
    register_uri: 'https://dondlingergc.com/api/agent/register',
    claim_uri: 'https://dondlingergc.com/api/agent/claim',
    revocation_uri: 'https://dondlingergc.com/api/agent/revoke',
    identity_types_supported: ['identity_assertion', 'anonymous']
  }
};

export const DGC_OAUTH_PROTECTED_RESOURCE = {
  resource: 'https://dondlingergc.com',
  authorization_servers: ['https://dondlingergc.com'],
  scopes_supported: ['read', 'write', 'intake', 'dispatch', 'telemetry'],
  bearer_methods_supported: ['header'],
  resource_documentation: 'https://dondlingergc.com/auth.md'
};

export const DGC_WEB_BOT_AUTH_JWKS = {
  keys: [
    {
      kty: 'OKP',
      crv: 'Ed25519',
      kid: 'dgc-edge-web-bot-auth-2026-v1',
      use: 'sig',
      alg: 'EdDSA',
      x: 'O2onvM62pC1io6jQKm8Nc2UyFXcd4kOmOsBIoYtZ2ik',
      nbf: 1767225600
    }
  ]
};

export const DGC_OPENAPI = {
  openapi: '3.1.0',
  info: {
    title: 'Dondlinger General Contracting LLC — Public & Agent API',
    version: '2.0.0',
    summary: 'Central Wisconsin licensed general contractor takeoff calculator, portfolio, intake, and MCP server.',
    description:
      'Machine-readable REST & Streamable HTTP MCP endpoints for Dondlinger General Contracting LLC (WI DSPS Dwelling Contractor #062100656 - DC, Wisconsin Rapids, WI 54494).',
    contact: {
      name: 'Dondlinger General Contracting LLC',
      url: 'https://dondlingergc.com',
      email: 'dondlingergeneralcontracting@gmail.com'
    }
  },
  servers: [{ url: 'https://dondlingergc.com', description: 'Cloudflare Edge Production' }],
  paths: {
    '/api/health': {
      get: {
        operationId: 'getHealth',
        summary: 'Check edge deployment health status',
        responses: {
          '200': {
            description: 'Healthy edge status',
            content: { 'application/json': { schema: { type: 'object', properties: { status: { type: 'string' }, timestamp: { type: 'string' } } } } }
          }
        }
      }
    },
    '/api/estimate': {
      get: {
        operationId: 'getDefaultConcreteEstimate',
        summary: 'Compute concrete slab/pier or framing takeoff via query parameters',
        parameters: [
          { name: 'length_ft', in: 'query', schema: { type: 'number' } },
          { name: 'width_ft', in: 'query', schema: { type: 'number' } },
          { name: 'thickness_in', in: 'query', schema: { type: 'number' } },
          { name: 'diameter_in', in: 'query', schema: { type: 'number' } },
          { name: 'count', in: 'query', schema: { type: 'integer' } }
        ],
        responses: { '200': { description: 'Deterministic takeoff calculation result' } }
      },
      post: {
        operationId: 'calculateTakeoffEstimate',
        summary: 'Compute deterministic WI SPS 321 concrete slab, 48-inch frost pier, rafter, or stair stringer takeoff',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  calculation_type: { type: 'string', enum: ['concrete', 'rafter', 'stairs', 'framing'] },
                  length_ft: { type: 'number', description: 'Slab or footing length in feet' },
                  width_ft: { type: 'number', description: 'Slab or footing width in feet' },
                  thickness_in: { type: 'number', description: 'Slab thickness or pier depth in inches (48+ for WI SPS 321 frost piers)' },
                  diameter_in: { type: 'number', description: 'Cylindrical pier diameter in inches (sets cylindrical mode)' },
                  count: { type: 'integer', default: 1 },
                  waste_ratio: { type: 'number', default: 0.1 },
                  run_ft: { type: 'number', description: 'Horizontal roof rafter run in feet' },
                  pitch_rise_per_12: { type: 'number', description: 'Roof pitch rise per 12 inches of run' },
                  total_rise_in: { type: 'number', description: 'Total floor-to-floor stair rise in inches' }
                }
              }
            }
          }
        },
        responses: { '200': { description: 'Deterministic takeoff result' }, '400': { description: 'Invalid dimensions' } }
      }
    },
    '/api/projects': {
      get: {
        operationId: 'listCompletedProjects',
        summary: 'List completed Central Wisconsin construction projects',
        responses: { '200': { description: 'Project list from Cloudflare D1' } }
      }
    },
    '/api/intake': {
      post: {
        operationId: 'submitProjectIntake',
        summary: 'Submit a homeowner quote request or commercial GC subcontracting inquiry',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'contact'],
                properties: {
                  name: { type: 'string' },
                  contact: { type: 'string', description: 'Callback phone number or email address' },
                  city: { type: 'string', description: 'Central Wisconsin town or jobsite location' },
                  service: { type: 'string', description: 'Primary construction trade or scope' },
                  lead_type: { type: 'string', enum: ['client', 'contractor'] },
                  notes: { type: 'string', description: 'Dimensions, timeline, and project details' }
                }
              }
            }
          }
        },
        responses: { '200': { description: 'Lead dispatched with reference ID' }, '400': { description: 'Missing valid contact info' } }
      }
    },
    '/api/chat': {
      post: {
        operationId: 'sendEstimatingChatMessage',
        summary: 'Ask the DGC estimating assistant about trade specs, service radius, or rough ballparks',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['message'],
                properties: {
                  message: { type: 'string' },
                  sessionId: { type: 'string' },
                  name: { type: 'string' },
                  contact: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { '200': { description: 'Assistant reply and session transcript' } }
      }
    },
    '/api/agent/register': {
      post: {
        operationId: 'registerAutonomousAgent',
        summary: 'Dynamically register an autonomous agent for scoped Bearer credentials (Auth.md)',
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  identity_type: { type: 'string', enum: ['anonymous', 'identity_assertion'] },
                  client_name: { type: 'string' },
                  requested_scopes: { type: 'array', items: { type: 'string' } }
                }
              }
            }
          }
        },
        responses: { '200': { description: 'Issued Bearer JWT token' } }
      }
    },
    '/mcp': {
      post: {
        operationId: 'mcpJsonRpc',
        summary: 'Model Context Protocol (MCP) Streamable HTTP JSON-RPC 2.0 endpoint',
        responses: { '200': { description: 'JSON-RPC 2.0 response' } }
      }
    }
  }
};

async function queryD1Projects(env) {
  if (!env || !env.DB) return [];
  try {
    const { results } = await env.DB.prepare('SELECT * FROM projects ORDER BY created_at DESC LIMIT 25').all();
    return results || [];
  } catch (_) {
    return [];
  }
}

async function dispatchMcpInquiry(args, runtimeCtx) {
  const { request, env } = runtimeCtx || {};
  const ip = (request && (request.headers.get('CF-Connecting-IP') || request.headers.get('X-Forwarded-For'))) || 'unknown';
  if (!checkIpRateLimit(ip, 8)) {
    return {
      ok: false,
      _isError: true,
      error: 'Rate limit exceeded (max 8 project inquiries per hour per IP). Please call or text (715) 459-3050 directly.'
    };
  }

  const name = String(args.name || '').trim();
  const contact = String(args.contact || '').trim();
  const city = String(args.city || 'Central Wisconsin').trim();
  const service = String(args.service || 'General Contracting Scope').trim();
  const notes = String(args.notes || 'Submitted via MCP Agent').trim();
  const leadType = String(args.lead_type || 'client').toLowerCase();

  if (!name || contact.length < 5) {
    return {
      ok: false,
      _isError: true,
      error: 'Both `name` and a valid callback phone number or email in `contact` are required.'
    };
  }

  if (SPAM_RE.test(`${name} ${contact} ${notes} ${city}`)) {
    return { ok: true, lead_id: 'FILTERED', status: 'received' };
  }

  const isContractor = leadType.includes('contractor') || leadType.includes('b2b');
  const leadId = (isContractor ? 'B2B-' : 'DGC-') + Math.random().toString(36).substring(2, 8).toUpperCase();
  const timestamp = new Date().toLocaleString('en-US', { timeZone: 'America/Chicago' });

  const botToken = env && env.TELEGRAM_BOT_TOKEN;
  const groupChatId = (env && env.TELEGRAM_GROUP_CHAT_ID) || '-1005911492063';
  const leadsThreadId = Number((env && env.TELEGRAM_LEADS_THREAD_ID) || '33');
  const personalChatId = (env && env.TELEGRAM_CHAT_ID) || '8104595144';

  let telegramDispatched = false;
  if (botToken) {
    const msg =
      `🤖 *NEW [MCP-AGENT] ${isContractor ? 'CONTRACTOR B2B' : 'CLIENT QUOTE'} INTAKE*\n\n` +
      `👤 *Name:* ${name}\n` +
      `📞 *Contact:* \`${contact}\`\n` +
      `📍 *Location:* ${city}\n` +
      `🔨 *Trade / Scope:* ${service}\n\n` +
      `📝 *Details:*\n${notes}\n\n` +
      `🕒 *Timestamp:* ${timestamp}\n` +
      `🆔 *Ref ID:* \`${leadId}\``;

    try {
      const payload = {
        chat_id: groupChatId,
        text: msg.replace(/[*`_]/g, ''),
        ...(groupChatId === '-1005911492063' ? { message_thread_id: leadsThreadId } : {})
      };
      const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const tgJson = await tgRes.json().catch(() => ({}));
      telegramDispatched = Boolean(tgJson.ok);

      if (telegramDispatched && groupChatId !== personalChatId) {
        await fetch(`https://api.telegram.org/bot/${botToken}/sendMessage`.replace('/bot/', '/bot'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: personalChatId,
            text: `🔔 New MCP Agent Lead [${leadId}] — ${name} (${contact}) • ${service} in ${city}`
          })
        }).catch(() => {});
      }
    } catch (_) {
      telegramDispatched = false;
    }
  }

  return {
    ok: true,
    lead_id: leadId,
    telegram_dispatched: telegramDispatched,
    direct_phone: '(715) 459-3050',
    message: `Project inquiry ${leadId} logged for Dondlinger General Contracting LLC. For urgent scheduling or PDF plans, call/text (715) 459-3050 or email dondlingergeneralcontracting@gmail.com.`
  };
}

async function runContractorAssistant(args, runtimeCtx) {
  const question = String(args.question || args.message || '').trim();
  if (!question) {
    return { ok: false, _isError: true, error: 'Provide a `question` string.' };
  }
  const env = (runtimeCtx && runtimeCtx.env) || {};
  if (env.AI) {
    const sys =
      'You are the technical estimating assistant for Dondlinger General Contracting LLC (WI DSPS Dwelling Contractor #062100656 - DC) in Wisconsin Rapids, WI (54494), serving Central Wisconsin (~45-mile radius: Wood, Portage, Marathon, Adams counties). Answer concisely in 2-4 sentences using WI SPS 321 specs (4,000 PSI air-entrained concrete, 48-inch frost footings, rough ballparks: concrete $11-$17/sq ft, decks $45-$85/sq ft, Pro-Rib insulated garage ceilings $3,200-$6,200). Direct phone/SMS: (715) 459-3050.';
    for (const model of FRONTIER_AI_MODELS) {
      try {
        const res = await env.AI.run(model, {
          messages: [
            { role: 'system', content: sys },
            { role: 'user', content: question }
          ],
          max_tokens: 1200,
          temperature: 0.3
        });
        const msgContent = res?.choices?.[0]?.message?.content;
        const reply =
          (typeof res?.response === 'string' && res.response.trim()) ||
          (typeof msgContent === 'string' && msgContent.trim()) ||
          (Array.isArray(msgContent)
            ? msgContent.map((p) => (typeof p === 'string' ? p : p?.text || '')).join('').trim()
            : '');
        if (reply) {
          return { ok: true, answer: reply, model, direct_phone: '(715) 459-3050' };
        }
      } catch (_) {}
    }
  }
  return {
    ok: true,
    answer:
      'Dondlinger General Contracting LLC (WI DSPS #062100656 - DC) serves Wisconsin Rapids, Stevens Point, Plover, Marshfield, and Central Wisconsin (~45-mile radius) for 4,000 PSI concrete flatwork, 48" frost footings, structural framing, decks, LP SmartSide/vinyl/steel siding, roofing, drywall, and ceilings. Call or text (715) 459-3050 or use `submit_project_inquiry` for a written site-walk proposal.',
    model: 'deterministic-spec-fallback',
    direct_phone: '(715) 459-3050'
  };
}

export const DGC_AGENT_CONFIG = {
  domain: 'dondlingergc.com',
  orgName: 'Dondlinger General Contracting LLC',
  mcpServerName: 'com.dondlingergc/contractor-mcp',
  version: '2.0.0',
  description:
    'Wisconsin DSPS Licensed General Contractor (#062100656 - DC) in Wisconsin Rapids, WI serving Central Wisconsin. Deterministic WI SPS 321 concrete/framing takeoff calculator, trade specs, portfolio, and quote intake.',
  contentSignal: 'search=yes, ai-input=yes, ai-train=no',
  logoUrl: 'https://dondlingergc.com/dgc_logo_mark.png',
  schemaPath: '/schema.json',
  healthPath: '/api/health',
  tags: ['construction', 'general-contractor', 'wisconsin', 'concrete', 'framing', 'estimator'],
  representativeQueries: [
    'Licensed general contractor near Wisconsin Rapids, Stevens Point, Plover, or Marshfield WI',
    'Calculate concrete cubic yards and 48-inch frost footings for a garage slab or patio in Wisconsin',
    'Verify Dondlinger General Contracting WI DSPS dwelling contractor license 062100656 - DC',
    'Request a construction quote for concrete, decks, framing, siding, drywall, or Pro-Rib steel ceilings in Central WI'
  ],
  robotsAllowPaths: ['/', '/llms.txt', '/llms-full.txt', '/openapi.json', '/mcp', '/projects', '/intake', '/calc/'],
  llmsTxt: DGC_LLMS_TXT,
  llmsFullTxt: DGC_LLMS_FULL_TXT,
  openapi: DGC_OPENAPI,
  authMd: DGC_AUTH_MD,
  oauthAuthServer: DGC_OAUTH_AUTH_SERVER,
  oauthProtectedResource: DGC_OAUTH_PROTECTED_RESOURCE,
  webBotAuthJwks: DGC_WEB_BOT_AUTH_JWKS,
  skills: [
    {
      name: 'central-wi-construction-estimator',
      description:
        'Deterministic WI SPS 321 concrete cubic yardage, 48-inch frost pier, #4 rebar, roof rafter, and stair stringer estimator for Central Wisconsin construction projects.',
      content: SKILL_ESTIMATOR_MD
    },
    {
      name: 'dgc-quote-and-subcontract-intake',
      description:
        'Verify WI DSPS license #062100656 - DC, check Central Wisconsin service coverage, and submit a homeowner quote or commercial GC subcontracting inquiry.',
      content: SKILL_INTAKE_MD
    }
  ],
  markdownRoutes: {
    '/': DGC_LLMS_TXT,
    '/index.html': DGC_LLMS_TXT,
    '/calc': `# PourReady Concrete & Framing Calculator — Dondlinger General Contracting LLC\n\n> Deterministic WI SPS 321 slab, 48-inch frost pier, roof rafter, and stair stringer calculator.\n> Interactive Web App: https://dondlingergc.com/calc/\n> Programmatic REST API: \`POST https://dondlingergc.com/api/estimate\`\n> Programmatic MCP Tool: \`estimate_concrete_and_framing\` on \`POST https://dondlingergc.com/mcp\`\n\n${SKILL_ESTIMATOR_MD}`,
    '/calc/index.html': `# PourReady Concrete & Framing Calculator — Dondlinger General Contracting LLC\n\n${SKILL_ESTIMATOR_MD}`,
    '/intake': `# Request a Written Quote or Submit Project Plans — Dondlinger General Contracting LLC\n\n> Direct Phone / SMS: (715) 459-3050 | Email: dondlingergeneralcontracting@gmail.com\n> Programmatic Intake API: \`POST https://dondlingergc.com/api/intake\` or MCP \`submit_project_inquiry\` on \`POST https://dondlingergc.com/mcp\`\n\n${SKILL_INTAKE_MD}`,
    '/intake.html': `# Request a Written Quote — Dondlinger General Contracting LLC\n\n${SKILL_INTAKE_MD}`
  },
  mcpInstructions:
    'Use `get_contractor_profile` to verify WI DSPS licensure and Central WI coverage, `estimate_concrete_and_framing` for deterministic WI SPS 321 concrete/rafter/stair calculations, `list_services_and_projects` for trade specs and completed jobs, `ask_contractor_assistant` for technical questions, and `submit_project_inquiry` only when the user explicitly provides real contact details for a quote.',
  mcpTools: [
    {
      name: 'get_contractor_profile',
      title: 'Get Contractor License & Service Area Profile',
      description:
        'Returns verified WI DSPS Dwelling Contractor License #062100656 - DC details, Central Wisconsin county/city coverage, WI SPS 321 / ATCP 110 compliance standards, and direct contact channels.',
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false
      },
      handler: async () => DGC_CONTRACTOR_PROFILE
    },
    {
      name: 'estimate_concrete_and_framing',
      title: 'Deterministic Concrete, Frost Pier, Rafter & Stair Takeoff Calculator',
      description:
        'Computes exact concrete cubic yards, ready-mix order yardage (with waste), 80lb bag counts, #4 rebar 20ft stick counts, WI SPS 321 48-inch frost compliance, roof rafter lengths, and stair stringer rise/run geometry.',
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
      inputSchema: {
        type: 'object',
        properties: {
          calculation_type: {
            type: 'string',
            enum: ['concrete', 'rafter', 'stairs', 'framing'],
            description: 'Primary calculation mode (defaults to concrete; framing fields can also be combined).'
          },
          length_ft: { type: 'number', description: 'Slab or rectangular footing length in feet.' },
          width_ft: { type: 'number', description: 'Slab or rectangular footing width in feet.' },
          thickness_in: {
            type: 'number',
            description: 'Slab thickness or pier depth in inches (use >= 48 for WI SPS 321 frost piers).'
          },
          diameter_in: {
            type: 'number',
            description: 'Cylindrical pier diameter in inches (e.g., 12 for 12" tube pier).'
          },
          is_cylindrical: { type: 'boolean', description: 'True for cylindrical frost piers.' },
          count: { type: 'integer', description: 'Number of identical slabs or frost piers (default 1).' },
          waste_ratio: { type: 'number', description: 'Waste allowance ratio (default 0.10 = 10%).' },
          run_ft: { type: 'number', description: 'Horizontal rafter run in feet.' },
          pitch_rise_per_12: { type: 'number', description: 'Roof pitch rise per 12 inches (e.g., 6 for 6/12).' },
          overhang_in: { type: 'number', description: 'Eave overhang in inches (default 16).' },
          total_rise_in: { type: 'number', description: 'Total floor-to-floor stair rise in inches.' },
          tread_run_in: { type: 'number', description: 'Target stair tread depth in inches (default 10.5, min 10.0).' }
        }
      },
      handler: async (args) => computeUnifiedEstimate(args)
    },
    {
      name: 'list_services_and_projects',
      title: 'List Construction Services & Completed Central WI Projects',
      description:
        'Returns all 7 Dondlinger General Contracting trade divisions with cold-climate specs and rough ballparks, plus live completed project portfolio records from Cloudflare D1.',
      annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: false },
      inputSchema: {
        type: 'object',
        properties: {
          include_projects: { type: 'boolean', description: 'Include completed project records from D1 (default true).' }
        }
      },
      handler: async (args, runtimeCtx) => {
        const includeProjects = args.include_projects !== false;
        const projects = includeProjects ? await queryD1Projects(runtimeCtx && runtimeCtx.env) : [];
        return {
          contractor: DGC_CONTRACTOR_PROFILE.legal_name,
          license_number: DGC_CONTRACTOR_PROFILE.license.number,
          services: DGC_SERVICES,
          projects_count: projects.length,
          projects
        };
      }
    },
    {
      name: 'submit_project_inquiry',
      title: 'Submit Homeowner Quote or Commercial GC Subcontracting Inquiry',
      description:
        'Submits a validated Central Wisconsin construction quote request or commercial GC subcontracting inquiry directly to Dondlinger General Contracting dispatch.',
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true },
      inputSchema: {
        type: 'object',
        required: ['name', 'contact'],
        properties: {
          name: { type: 'string', description: 'Client or contractor name.' },
          contact: { type: 'string', description: 'Callback phone number or email address.' },
          city: { type: 'string', description: 'Central Wisconsin town/city (e.g., Wisconsin Rapids, Stevens Point, Plover).' },
          service: { type: 'string', description: 'Requested construction trade or scope.' },
          lead_type: { type: 'string', enum: ['client', 'contractor'], description: 'Homeowner client or B2B contractor.' },
          notes: { type: 'string', description: 'Dimensions, timeline, site conditions, and project notes.' }
        }
      },
      handler: async (args, runtimeCtx) => dispatchMcpInquiry(args, runtimeCtx)
    },
    {
      name: 'ask_contractor_assistant',
      title: 'Ask DGC Estimating & Code Assistant',
      description:
        'Answers technical questions about Central Wisconsin service area eligibility, WI SPS 321 cold-climate specs, material choices, and rough ballparks.',
      annotations: { readOnlyHint: true, idempotentHint: false, openWorldHint: false },
      inputSchema: {
        type: 'object',
        required: ['question'],
        properties: {
          question: { type: 'string', description: 'Question about services, service area, specs, or ballpark pricing.' }
        }
      },
      handler: async (args, runtimeCtx) => runContractorAssistant(args, runtimeCtx)
    }
  ]
};
