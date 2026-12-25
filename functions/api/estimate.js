import { computeUnifiedEstimate } from '../_lib/takeoff-math.js';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization',
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

export async function onRequest(context) {
  const { request } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    let params = {};
    if (request.method === 'GET') {
      const url = new URL(request.url);
      for (const [k, v] of url.searchParams.entries()) {
        params[k] = v;
      }
      if (Object.keys(params).length === 0) {
        params = { length_ft: 24, width_ft: 30, thickness_in: 5, waste_ratio: 0.1 };
      }
    } else if (request.method === 'POST') {
      params = await request.json();
    } else {
      return new Response(JSON.stringify({ ok: false, error: 'Method Not Allowed' }), {
        status: 405,
        headers: CORS_HEADERS
      });
    }

    const result = computeUnifiedEstimate(params);
    return new Response(JSON.stringify(result, null, 2), {
      status: result.ok ? 200 : 400,
      headers: CORS_HEADERS
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        error: err && err.message ? err.message : 'Invalid estimate request payload.'
      }),
      { status: 400, headers: CORS_HEADERS }
    );
  }
}
