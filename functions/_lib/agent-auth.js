/**
 * Stateless Web Crypto HMAC-SHA256 OAuth 2.0 & Auth.md Agent Registration Engine
 * Implements the live endpoints advertised in `/.well-known/oauth-authorization-server` and `/auth.md`:
 *  - POST /api/agent/register
 *  - GET/POST /api/agent/claim
 *  - POST /api/agent/revoke
 *  - POST /oauth/register
 *  - POST /oauth/token
 *  - GET /oauth/authorize
 */

const ALLOWED_SCOPES = new Set(['read', 'write', 'intake', 'dispatch', 'telemetry']);
const REVOKED_JTIS = new Set();

function base64UrlEncodeBytes(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlEncodeJson(obj) {
  return base64UrlEncodeBytes(new TextEncoder().encode(JSON.stringify(obj)));
}

async function signJwt(payload, secretString) {
  const header = { alg: 'HS256', typ: 'at+jwt' };
  const signingInput = `${base64UrlEncodeJson(header)}.${base64UrlEncodeJson(payload)}`;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secretString),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signingInput));
  return `${signingInput}.${base64UrlEncodeBytes(new Uint8Array(sig))}`;
}

function resolveSigningSecret(env) {
  return (
    (env && (env.AGENT_JWT_SECRET || env.JWT_SECRET || env.TELEGRAM_BOT_TOKEN)) ||
    'dgc-edge-agent-hmac-fallback-v1-54494'
  );
}

function sanitizeScopes(rawScopes, identityType = 'anonymous') {
  const list = Array.isArray(rawScopes)
    ? rawScopes
    : String(rawScopes || 'read telemetry')
        .split(/[\s,]+/)
        .filter(Boolean);
  const filtered = list.filter((s) => ALLOWED_SCOPES.has(s));
  if (filtered.length === 0) return ['read', 'telemetry'];
  if (identityType === 'anonymous') {
    return filtered.filter((s) => s === 'read' || s === 'telemetry' || s === 'intake');
  }
  return filtered;
}

export async function handleAgentAuthRequest(request, env = {}) {
  const url = new URL(request.url);
  const path = url.pathname;

  const isAuthRoute =
    path === '/api/agent/register' ||
    path === '/api/agent/claim' ||
    path === '/api/agent/revoke' ||
    path === '/oauth/register' ||
    path === '/oauth/token' ||
    path === '/oauth/authorize';

  if (!isAuthRoute) return null;

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const secret = resolveSigningSecret(env);
  const nowSec = Math.floor(Date.now() / 1000);

  // 1. POST /api/agent/register (Auth.md Agent Registration)
  if (path === '/api/agent/register') {
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'invalid_request', error_description: 'POST required' }), {
        status: 405,
        headers: corsHeaders
      });
    }
    const body = await request.json().catch(() => ({}));
    const identityType = body.identity_type === 'identity_assertion' ? 'identity_assertion' : 'anonymous';
    const clientName = String(body.client_name || 'AutonomousAgent/1.0').slice(0, 120);
    const scopes = sanitizeScopes(body.requested_scopes, identityType);
    const ttl = identityType === 'identity_assertion' ? 86400 : 3600;
    const jti = 'agt_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);

    const token = await signJwt(
      {
        iss: 'https://dondlingergc.com',
        aud: 'https://dondlingergc.com',
        sub: jti,
        client_name: clientName,
        identity_type: identityType,
        scope: scopes.join(' '),
        iat: nowSec,
        exp: nowSec + ttl,
        jti
      },
      secret
    );

    return new Response(
      JSON.stringify({
        token_type: 'Bearer',
        access_token: token,
        expires_in: ttl,
        scope: scopes.join(' '),
        agent_id: jti,
        claim_uri: `https://dondlingergc.com/api/agent/claim?agent_id=${jti}`
      }),
      { status: 200, headers: corsHeaders }
    );
  }

  // 2. GET/POST /api/agent/claim
  if (path === '/api/agent/claim') {
    const agentId = url.searchParams.get('agent_id') || 'unclaimed';
    return new Response(
      JSON.stringify({
        ok: true,
        issuer: 'https://dondlingergc.com',
        agent_id: agentId,
        status: REVOKED_JTIS.has(agentId) ? 'revoked' : 'active',
        documentation: 'https://dondlingergc.com/auth.md'
      }),
      { status: 200, headers: corsHeaders }
    );
  }

  // 3. POST /api/agent/revoke
  if (path === '/api/agent/revoke') {
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'invalid_request', error_description: 'POST required' }), {
        status: 405,
        headers: corsHeaders
      });
    }
    const body = await request.json().catch(() => ({}));
    if (body.agent_id) REVOKED_JTIS.add(String(body.agent_id));
    if (body.token) REVOKED_JTIS.add(String(body.token).slice(-24));
    return new Response(JSON.stringify({ revoked: true, timestamp: new Date().toISOString() }), {
      status: 200,
      headers: corsHeaders
    });
  }

  // 4. POST /oauth/register (RFC 7591 Dynamic Client Registration)
  if (path === '/oauth/register') {
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 405, headers: corsHeaders });
    }
    const body = await request.json().catch(() => ({}));
    const clientId = 'dgc_client_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const clientSecret = base64UrlEncodeBytes(crypto.getRandomValues(new Uint8Array(24)));
    return new Response(
      JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        client_id_issued_at: nowSec,
        client_secret_expires_at: 0,
        client_name: String(body.client_name || 'DGC Registered Agent Client').slice(0, 120),
        redirect_uris: Array.isArray(body.redirect_uris) ? body.redirect_uris : [],
        grant_types: ['client_credentials', 'authorization_code'],
        token_endpoint_auth_method: 'client_secret_post'
      }),
      { status: 201, headers: corsHeaders }
    );
  }

  // 5. POST /oauth/token
  if (path === '/oauth/token') {
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ error: 'invalid_request' }), { status: 405, headers: corsHeaders });
    }
    const ct = (request.headers.get('Content-Type') || '').toLowerCase();
    let params = {};
    if (ct.includes('application/x-www-form-urlencoded')) {
      const form = await request.formData().catch(() => null);
      if (form) {
        for (const [k, v] of form.entries()) params[k] = String(v);
      }
    } else {
      params = await request.json().catch(() => ({}));
    }

    const scopes = sanitizeScopes(params.scope, 'anonymous');
    const jti = 'tok_' + crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    const token = await signJwt(
      {
        iss: 'https://dondlingergc.com',
        aud: 'https://dondlingergc.com',
        sub: String(params.client_id || jti),
        scope: scopes.join(' '),
        iat: nowSec,
        exp: nowSec + 3600,
        jti
      },
      secret
    );

    return new Response(
      JSON.stringify({
        access_token: token,
        token_type: 'Bearer',
        expires_in: 3600,
        scope: scopes.join(' ')
      }),
      { status: 200, headers: corsHeaders }
    );
  }

  // 6. GET /oauth/authorize
  if (path === '/oauth/authorize') {
    const clientId = url.searchParams.get('client_id') || '';
    return new Response(
      JSON.stringify({
        issuer: 'https://dondlingergc.com',
        status: 'interactive_authorization_ready',
        client_id: clientId || null,
        autonomous_registration_endpoint: 'https://dondlingergc.com/api/agent/register',
        documentation: 'https://dondlingergc.com/auth.md'
      }),
      { status: 200, headers: corsHeaders }
    );
  }

  return null;
}
