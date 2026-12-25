/**
 * Cloudflare Level-5 Agentic Readiness Edge Core (`cf-agent-ready` v1.0.0)
 * Zero-dependency, stateless ESM protocol router for Cloudflare Pages Functions & Workers.
 *
 * Implements all late-2026 Cloudflare / isitagentready.com specifications:
 *  1. Discoverability: robots.txt (AI bot rules + Content-Signal + Agentmap + Sitemap) & RFC 8288 Link headers
 *  2. Content Accessibility: Accept: text/markdown content negotiation + /llms.txt + /llms-full.txt + x-markdown-tokens
 *  3. Bot Access Control: Content-Signal HTTP headers + Web Bot Auth (/.well-known/http-message-signatures-directory)
 *  4. Protocol & API Discovery:
 *     - RFC 9727 API Catalog (/.well-known/api-catalog)
 *     - OpenAPI 3.1 (/openapi.json)
 *     - SEP-2127 MCP Server Card (/.well-known/mcp/server-card.json) + Streamable HTTP JSON-RPC 2.0 (/mcp)
 *     - Agent Skills Discovery v0.2.0 (/.well-known/agent-skills/index.json + SHA-256 verified SKILL.md)
 *     - ARD Manifest v1.0 (/.well-known/ai-catalog.json)
 *     - A2A Agent Card (/.well-known/agent-card.json)
 *     - Personal Agent Protocol Poppy v1.0 (/.well-known/poppy.json)
 *     - RFC 8414 / RFC 9728 OAuth & Auth.md (/.well-known/oauth-authorization-server, /.well-known/oauth-protected-resource, /auth.md)
 */

const SUPPORTED_MCP_VERSIONS = [
  '2026-07-28',
  '2025-11-25',
  '2025-06-18',
  '2025-03-26',
  '2024-11-05'
];

const DEFAULT_AI_BOTS = [
  'Googlebot',
  'Google-Extended',
  'GoogleOther',
  'Google-CloudVertexBot',
  'GPTBot',
  'ChatGPT-User',
  'OAI-SearchBot',
  'ClaudeBot',
  'Claude-Web',
  'anthropic-ai',
  'PerplexityBot',
  'Perplexity-User',
  'Bingbot',
  'Applebot',
  'Applebot-Extended',
  'Meta-ExternalAgent',
  'DuckAssistBot',
  'Amazonbot',
  'cohere-ai',
  'CCBot'
];

const skillDigestCache = new Map();

async function sha256Hex(text) {
  const cached = skillDigestCache.get(text);
  if (cached) return cached;
  const bytes = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  skillDigestCache.set(text, hex);
  return hex;
}

export function estimateTokens(text) {
  return Math.max(1, Math.ceil(String(text || '').length / 4));
}

export function buildLinkHeader(config) {
  const links = [
    '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
    '</openapi.json>; rel="service-desc"; type="application/openapi+json"',
    '</auth.md>; rel="service-doc"; type="text/markdown"',
    '</llms.txt>; rel="describedby"; type="text/markdown"',
    '</.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/mcp-server-card+json"',
    '</.well-known/ai-catalog.json>; rel="ai-catalog"; type="application/json"'
  ];
  if (config.schemaPath) {
    links.push(`<${config.schemaPath}>; rel="describedby"; type="application/ld+json"`);
  }
  return links.join(', ');
}

export function mergeVaryHeader(existingVary, additions = ['Accept']) {
  const current = String(existingVary || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const lower = new Set(current.map((s) => s.toLowerCase()));
  for (const item of additions) {
    if (!lower.has(item.toLowerCase())) {
      current.push(item);
      lower.add(item.toLowerCase());
    }
  }
  return current.join(', ');
}

export function injectAgentHeaders(headers, config, extraVary = ['Accept']) {
  const contentSignal = config.contentSignal || 'search=yes, ai-input=yes, ai-train=no';
  headers.set('Link', buildLinkHeader(config));
  headers.set('Content-Signal', contentSignal);
  headers.set('Vary', mergeVaryHeader(headers.get('Vary'), extraVary));
  return headers;
}

export function htmlToMarkdown(html, sourceUrl, fallbackTitle = 'Document') {
  let text = String(html || '');

  text = text.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  text = text.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
  text = text.replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, '');
  text = text.replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, '');

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : fallbackTitle;

  const metaDescMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["'](.*?)["']/i);
  const description = metaDescMatch ? metaDescMatch[1].trim() : '';

  text = text.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n# $1\n');
  text = text.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n## $1\n');
  text = text.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n### $1\n');
  text = text.replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '\n#### $1\n');
  text = text.replace(/<h5[^>]*>([\s\S]*?)<\/h5>/gi, '\n##### $1\n');
  text = text.replace(/<h6[^>]*>([\s\S]*?)<\/h6>/gi, '\n###### $1\n');

  text = text.replace(/<a\b[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)');
  text = text.replace(/<(?:strong|b)\b[^>]*>([\s\S]*?)<\/(?:strong|b)>/gi, '**$1**');
  text = text.replace(/<(?:em|i)\b[^>]*>([\s\S]*?)<\/(?:em|i)>/gi, '*$1*');
  text = text.replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, '`$1`');
  text = text.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gis, '\n```\n$1\n```\n');
  text = text.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '- $1\n');
  text = text.replace(/<\/?(?:ul|ol)[^>]*>/gi, '\n');
  text = text.replace(/<p[^>]*>([\s\S]*?)<\/p>/gis, '\n$1\n');
  text = text.replace(/<br\s*\/?>/gi, '\n');
  text = text.replace(/<hr\s*\/?>/gi, '\n---\n');
  text = text.replace(/<[^>]+>/g, ' ');

  text = text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&bull;/g, '•');

  const lines = text
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''));

  const cleanBody = lines.join('\n').trim();
  let md = `# ${title}\n\n`;
  if (description) md += `> ${description}\n\n`;
  if (sourceUrl) md += `Source: ${sourceUrl}\n\n---\n\n`;
  md += `${cleanBody}\n`;
  return md;
}

function makeResponse(request, body, contentType, config, extraHeaders = {}, status = 200) {
  const headers = new Headers({
    'Content-Type': contentType,
    'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version',
    'Cross-Origin-Resource-Policy': 'cross-origin',
    ...extraHeaders
  });
  injectAgentHeaders(headers, config);
  return new Response(request.method === 'HEAD' ? null : body, { status, headers });
}

export function buildRobotsTxt(config) {
  const baseUrl = `https://${config.domain}`;
  const contentSignal = config.contentSignal || 'search=yes, ai-input=yes, ai-train=no';
  const allowPaths = config.robotsAllowPaths || ['/', '/llms.txt', '/llms-full.txt', '/openapi.json', '/mcp'];
  const disallowPaths = config.robotsDisallowPaths || [];
  const bots = config.aiBots || DEFAULT_AI_BOTS;

  const lines = [
    `# ${config.orgName} — Public Search, AI Agent & Content-Signal Policy`,
    'User-agent: *',
    `Content-Signal: ${contentSignal}`
  ];
  for (const p of allowPaths) lines.push(`Allow: ${p}`);
  for (const p of disallowPaths) lines.push(`Disallow: ${p}`);
  lines.push('');

  for (const bot of bots) {
    lines.push(`User-agent: ${bot}`);
    lines.push('Allow: /');
    for (const p of disallowPaths) lines.push(`Disallow: ${p}`);
    lines.push('');
  }

  lines.push(`Sitemap: ${baseUrl}/sitemap.xml`);
  lines.push(`Agentmap: ${baseUrl}/.well-known/ai-catalog.json`);
  return lines.join('\n') + '\n';
}

export function buildApiCatalog(config) {
  const baseUrl = `https://${config.domain}`;
  return {
    linkset: [
      {
        anchor: `${baseUrl}/api`,
        'service-desc': [
          {
            href: `${baseUrl}/openapi.json`,
            type: 'application/openapi+json'
          },
          {
            href: `${baseUrl}/openapi.json`,
            type: 'application/vnd.oai.openapi+json;version=3.1'
          }
        ],
        'service-doc': [
          {
            href: `${baseUrl}/llms.txt`,
            type: 'text/markdown'
          },
          {
            href: `${baseUrl}/auth.md`,
            type: 'text/markdown'
          }
        ],
        status: [
          {
            href: `${baseUrl}${config.healthPath || '/api/health'}`,
            type: 'application/json'
          }
        ]
      },
      {
        anchor: `${baseUrl}/mcp`,
        'service-desc': [
          {
            href: `${baseUrl}/.well-known/mcp/server-card.json`,
            type: 'application/mcp-server-card+json'
          }
        ],
        'service-doc': [
          {
            href: `${baseUrl}/llms-full.txt`,
            type: 'text/markdown'
          }
        ]
      }
    ]
  };
}

export function buildMcpServerCard(config) {
  const baseUrl = `https://${config.domain}`;
  const mcpUrl = `${baseUrl}/mcp`;
  const toolsSummary = (config.mcpTools || []).map((t) => ({
    name: t.name,
    description: t.description,
    inputSchema: t.inputSchema
  }));

  return {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    version: '1.0',
    protocolVersion: '2026-07-28',
    name: config.mcpServerName,
    title: `${config.orgName} — MCP Server`,
    description: config.description,
    serverInfo: {
      name: config.mcpServerName,
      title: `${config.orgName} — MCP Server`,
      version: config.version || '2.0.0',
      description: config.description,
      websiteUrl: baseUrl
    },
    transport: {
      type: 'streamable-http',
      url: mcpUrl,
      endpoint: '/mcp'
    },
    remotes: [
      {
        type: 'streamable-http',
        url: mcpUrl,
        supportedProtocolVersions: ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26']
      }
    ],
    capabilities: {
      tools: { listChanged: false },
      resources: { subscribe: false, listChanged: false }
    },
    authentication: {
      required: false,
      schemes: ['none', 'bearer'],
      oauthProtectedResourceUrl: `${baseUrl}/.well-known/oauth-protected-resource`,
      oauthAuthorizationServerUrl: `${baseUrl}/.well-known/oauth-authorization-server`
    },
    tools: toolsSummary
  };
}

export async function buildAgentSkillsIndex(config) {
  const baseUrl = `https://${config.domain}`;
  const skills = [];
  for (const skill of config.skills || []) {
    const hex = await sha256Hex(skill.content);
    skills.push({
      name: skill.name,
      type: 'skill-md',
      description: skill.description,
      url: `${baseUrl}/.well-known/agent-skills/${skill.name}/SKILL.md`,
      digest: `sha256:${hex}`
    });
  }
  return {
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    version: '0.2.0',
    skills
  };
}

export function buildAiCatalog(config) {
  const baseUrl = `https://${config.domain}`;
  return {
    specVersion: '1.0',
    host: {
      domain: config.domain,
      baseURL: baseUrl,
      name: config.orgName
    },
    entries: [
      {
        identifier: `urn:air:${config.domain}:mcp:primary`,
        displayName: `${config.orgName} MCP Server`,
        description: config.description,
        protocol: 'mcp',
        type: 'application/mcp-server-card+json',
        url: `${baseUrl}/.well-known/mcp/server-card.json`,
        endpoint: `${baseUrl}/mcp`,
        representativeQueries: config.representativeQueries || []
      },
      {
        identifier: `urn:air:${config.domain}:openapi:v1`,
        displayName: `${config.orgName} OpenAPI 3.1 REST Specification`,
        description: `HTTP JSON endpoints for ${config.orgName}`,
        protocol: 'openapi',
        type: 'application/openapi+json',
        url: `${baseUrl}/openapi.json`,
        representativeQueries: config.representativeQueries || []
      },
      {
        identifier: `urn:air:${config.domain}:skills:index`,
        displayName: `${config.orgName} Agent Skills`,
        description: `Procedural SKILL.md modules published by ${config.orgName}`,
        protocol: 'agent-skills',
        type: 'application/json',
        url: `${baseUrl}/.well-known/agent-skills/index.json`,
        representativeQueries: config.representativeQueries || []
      },
      {
        identifier: `urn:air:${config.domain}:a2a:card`,
        displayName: `${config.orgName} A2A Agent Card`,
        description: `Agent-to-Agent capability manifest for ${config.orgName}`,
        protocol: 'a2a',
        type: 'application/json',
        url: `${baseUrl}/.well-known/agent-card.json`,
        representativeQueries: config.representativeQueries || []
      }
    ]
  };
}

export function buildA2AAgentCard(config) {
  const baseUrl = `https://${config.domain}`;
  return {
    protocolVersion: '0.3.0',
    name: config.orgName,
    description: config.description,
    url: `${baseUrl}/mcp`,
    preferredTransport: 'JSONRPC',
    provider: {
      organization: config.orgName,
      url: baseUrl
    },
    version: config.version || '2.0.0',
    documentationUrl: `${baseUrl}/llms-full.txt`,
    iconUrl: config.logoUrl || `${baseUrl}/favicon.ico`,
    capabilities: {
      streaming: false,
      pushNotifications: false,
      stateTransitionHistory: false
    },
    defaultInputModes: ['application/json', 'text/plain'],
    defaultOutputModes: ['application/json', 'text/markdown'],
    skills: (config.mcpTools || []).map((t) => ({
      id: t.name,
      name: t.title || t.name,
      description: t.description,
      tags: config.tags || ['cloudflare', 'agent-ready']
    }))
  };
}

export function buildPoppyManifest(config) {
  const baseUrl = `https://${config.domain}`;
  return {
    protocol_version: '1.0',
    organization: {
      name: config.orgName,
      domain: config.domain,
      logo_uri: config.logoUrl || `${baseUrl}/favicon.ico`
    },
    web: {
      url: baseUrl,
      llms_txt: `${baseUrl}/llms.txt`
    },
    apis: {
      openapi: `${baseUrl}/openapi.json`,
      api_catalog: `${baseUrl}/.well-known/api-catalog`,
      oauth_authorization_server: `${baseUrl}/.well-known/oauth-authorization-server`
    },
    agent: {
      mcp: `${baseUrl}/mcp`,
      mcp_server_card: `${baseUrl}/.well-known/mcp/server-card.json`,
      a2a_card: `${baseUrl}/.well-known/agent-card.json`,
      skills_index: `${baseUrl}/.well-known/agent-skills/index.json`
    }
  };
}

async function handleMcpJsonRpcItem(rpc, config, runtimeCtx) {
  if (!rpc || typeof rpc !== 'object' || rpc.jsonrpc !== '2.0') {
    return {
      jsonrpc: '2.0',
      id: rpc && 'id' in rpc ? rpc.id : null,
      error: { code: -32600, message: 'Invalid Request: expected JSON-RPC 2.0 payload.' }
    };
  }

  const isNotification = !('id' in rpc) || rpc.id === undefined;
  const method = String(rpc.method || '');
  const params = rpc.params && typeof rpc.params === 'object' ? rpc.params : {};

  if (isNotification) {
    return null;
  }

  if (method === 'initialize') {
    const requestedVersion = String(params.protocolVersion || '2026-07-28');
    const negotiatedVersion = SUPPORTED_MCP_VERSIONS.includes(requestedVersion)
      ? requestedVersion
      : '2026-07-28';
    return {
      jsonrpc: '2.0',
      id: rpc.id,
      result: {
        protocolVersion: negotiatedVersion,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false }
        },
        serverInfo: {
          name: config.mcpServerName,
          title: `${config.orgName} — MCP Server`,
          version: config.version || '2.0.0'
        },
        instructions: config.mcpInstructions || config.description
      }
    };
  }

  if (method === 'ping') {
    return { jsonrpc: '2.0', id: rpc.id, result: {} };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id: rpc.id,
      result: {
        tools: (config.mcpTools || []).map((t) => ({
          name: t.name,
          title: t.title || t.name,
          description: t.description,
          inputSchema: t.inputSchema,
          ...(t.annotations ? { annotations: t.annotations } : {})
        }))
      }
    };
  }

  if (method === 'tools/call') {
    const toolName = String(params.name || '');
    const tool = (config.mcpTools || []).find((t) => t.name === toolName);
    if (!tool) {
      return {
        jsonrpc: '2.0',
        id: rpc.id,
        error: { code: -32602, message: `Unknown tool: ${toolName}` }
      };
    }
    try {
      const toolArgs = params.arguments && typeof params.arguments === 'object' ? params.arguments : {};
      const output = await tool.handler(toolArgs, runtimeCtx);
      const isErr = Boolean(output && output._isError);
      return {
        jsonrpc: '2.0',
        id: rpc.id,
        result: {
          content: [
            {
              type: 'text',
              text: typeof output === 'string' ? output : JSON.stringify(output, null, 2)
            }
          ],
          ...(typeof output === 'object' && output !== null ? { structuredContent: output } : {}),
          isError: isErr
        }
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id: rpc.id,
        result: {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: err && err.message ? err.message : String(err) })
            }
          ],
          isError: true
        }
      };
    }
  }

  if (method === 'resources/list') {
    const baseUrl = `https://${config.domain}`;
    return {
      jsonrpc: '2.0',
      id: rpc.id,
      result: {
        resources: [
          {
            uri: `${baseUrl}/llms.txt`,
            name: 'llms.txt',
            title: `${config.orgName} Summary Dossier`,
            mimeType: 'text/markdown'
          },
          {
            uri: `${baseUrl}/llms-full.txt`,
            name: 'llms-full.txt',
            title: `${config.orgName} Complete Specification`,
            mimeType: 'text/markdown'
          },
          {
            uri: `${baseUrl}/openapi.json`,
            name: 'openapi.json',
            title: `${config.orgName} OpenAPI 3.1 Schema`,
            mimeType: 'application/json'
          }
        ]
      }
    };
  }

  if (method === 'resources/read') {
    const baseUrl = `https://${config.domain}`;
    const uri = String(params.uri || '');
    let text = null;
    let mimeType = 'text/markdown';
    if (uri.endsWith('/llms.txt')) {
      text = config.llmsTxt;
    } else if (uri.endsWith('/llms-full.txt')) {
      text = config.llmsFullTxt || config.llmsTxt;
    } else if (uri.endsWith('/openapi.json')) {
      text = JSON.stringify(config.openapi, null, 2);
      mimeType = 'application/json';
    }
    if (text === null) {
      return {
        jsonrpc: '2.0',
        id: rpc.id,
        error: { code: -32602, message: `Resource not found: ${uri}` }
      };
    }
    return {
      jsonrpc: '2.0',
      id: rpc.id,
      result: {
        contents: [{ uri: uri || `${baseUrl}/llms.txt`, mimeType, text }]
      }
    };
  }

  return {
    jsonrpc: '2.0',
    id: rpc.id,
    error: { code: -32601, message: `Method not found: ${method}` }
  };
}

export async function handleMcpEndpoint(request, config, runtimeCtx) {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version',
    'Access-Control-Expose-Headers': 'Mcp-Session-Id, Mcp-Protocol-Version',
    'Cache-Control': 'no-store'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method === 'DELETE') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (request.method === 'GET' || request.method === 'HEAD') {
    const accept = (request.headers.get('Accept') || '').toLowerCase();
    if (accept.includes('text/event-stream')) {
      return new Response(request.method === 'HEAD' ? null : ': mcp-streamable-http ready\n\n', {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'text/event-stream; charset=utf-8'
        }
      });
    }
    const card = buildMcpServerCard(config);
    return makeResponse(
      request,
      JSON.stringify(card, null, 2),
      'application/json; charset=utf-8',
      config,
      corsHeaders
    );
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method Not Allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' }
    });
  }

  let payload;
  try {
    payload = await request.json();
  } catch (_) {
    return new Response(
      JSON.stringify({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error: invalid JSON body.' }
      }),
      {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' }
      }
    );
  }

  if (Array.isArray(payload)) {
    const responses = [];
    for (const item of payload) {
      const res = await handleMcpJsonRpcItem(item, config, runtimeCtx);
      if (res !== null) responses.push(res);
    }
    if (responses.length === 0) {
      return new Response(null, { status: 202, headers: corsHeaders });
    }
    return new Response(JSON.stringify(responses), {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json; charset=utf-8',
        'Mcp-Protocol-Version': '2026-07-28'
      }
    });
  }

  const singleRes = await handleMcpJsonRpcItem(payload, config, runtimeCtx);
  if (singleRes === null) {
    return new Response(null, { status: 202, headers: corsHeaders });
  }
  return new Response(JSON.stringify(singleRes), {
    status: 200,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json; charset=utf-8',
      'Mcp-Protocol-Version': '2026-07-28'
    }
  });
}

/**
 * Primary stateless request interceptor for any Cloudflare Pages Function or Worker.
 * Returns a Response if the request matches an Agent-Readiness endpoint or Markdown negotiation on a known route;
 * returns `null` if the request should continue downstream (use `finalizeAgentResponse` on the downstream HTML response).
 */
export async function handleAgentReadyRequest(request, config, runtimeCtx = {}) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (request.method === 'OPTIONS' && (path === '/mcp' || path.startsWith('/.well-known/') || path === '/openapi.json')) {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, POST, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version'
      }
    });
  }

  // 1. robots.txt (Discoverability + AI Bot Rules + Content-Signal + Agentmap)
  if (path === '/robots.txt') {
    return makeResponse(request, buildRobotsTxt(config), 'text/plain; charset=utf-8', config, {
      'X-Robots-Tag': 'all'
    });
  }

  // 2. llms.txt & llms-full.txt
  if (path === '/llms.txt' || path === '/.well-known/llms.txt') {
    const md = config.llmsTxt;
    return makeResponse(request, md, 'text/markdown; charset=utf-8', config, {
      'x-markdown-tokens': String(estimateTokens(md)),
      'X-Robots-Tag': 'all'
    });
  }

  if (path === '/llms-full.txt') {
    const md = config.llmsFullTxt || config.llmsTxt;
    return makeResponse(request, md, 'text/markdown; charset=utf-8', config, {
      'x-markdown-tokens': String(estimateTokens(md)),
      'X-Robots-Tag': 'all'
    });
  }

  // 3. RFC 9727 API Catalog
  if (path === '/.well-known/api-catalog') {
    return makeResponse(
      request,
      JSON.stringify(buildApiCatalog(config), null, 2),
      'application/linkset+json; charset=utf-8',
      config
    );
  }

  // 4. OpenAPI 3.1.0 Specification
  if (path === '/openapi.json' || path === '/.well-known/openapi.json') {
    return makeResponse(
      request,
      JSON.stringify(config.openapi, null, 2),
      'application/json; charset=utf-8',
      config
    );
  }

  // 5. SEP-2127 MCP Server Card + legacy /.well-known/mcp.json alias
  if (path === '/.well-known/mcp/server-card.json' || path === '/.well-known/mcp.json') {
    const mime =
      path === '/.well-known/mcp/server-card.json'
        ? 'application/mcp-server-card+json; charset=utf-8'
        : 'application/json; charset=utf-8';
    return makeResponse(request, JSON.stringify(buildMcpServerCard(config), null, 2), mime, config);
  }

  // 6. Streamable HTTP MCP Endpoint (/mcp)
  if (path === '/mcp') {
    return handleMcpEndpoint(request, config, runtimeCtx);
  }

  // 7. Agent Skills Discovery v0.2.0
  if (path === '/.well-known/agent-skills/index.json') {
    const indexDoc = await buildAgentSkillsIndex(config);
    return makeResponse(request, JSON.stringify(indexDoc, null, 2), 'application/json; charset=utf-8', config);
  }

  if (path.startsWith('/.well-known/agent-skills/') && path.endsWith('/SKILL.md')) {
    const slug = path.slice('/.well-known/agent-skills/'.length, -'/SKILL.md'.length);
    const skill = (config.skills || []).find((s) => s.name === slug);
    if (!skill) {
      return new Response('Skill Not Found', {
        status: 404,
        headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Access-Control-Allow-Origin': '*' }
      });
    }
    const hex = await sha256Hex(skill.content);
    return makeResponse(request, skill.content, 'text/markdown; charset=utf-8', config, {
      ETag: `"sha256:${hex}"`,
      'x-markdown-tokens': String(estimateTokens(skill.content))
    });
  }

  // 8. ARD v1.0 Manifest (/.well-known/ai-catalog.json)
  if (path === '/.well-known/ai-catalog.json') {
    return makeResponse(
      request,
      JSON.stringify(buildAiCatalog(config), null, 2),
      'application/json; charset=utf-8',
      config
    );
  }

  // 9. A2A Agent Card (/.well-known/agent-card.json)
  if (path === '/.well-known/agent-card.json') {
    return makeResponse(
      request,
      JSON.stringify(buildA2AAgentCard(config), null, 2),
      'application/json; charset=utf-8',
      config
    );
  }

  // 10. Personal Agent Protocol Poppy v1.0 (/.well-known/poppy.json)
  if (path === '/.well-known/poppy.json') {
    return makeResponse(
      request,
      JSON.stringify(buildPoppyManifest(config), null, 2),
      'application/json; charset=utf-8',
      config
    );
  }

  // 11. Web Bot Auth JWKS Directory (/.well-known/http-message-signatures-directory)
  if (path === '/.well-known/http-message-signatures-directory' && config.webBotAuthJwks) {
    return makeResponse(
      request,
      JSON.stringify(config.webBotAuthJwks, null, 2),
      'application/http-message-signatures-directory+json; charset=utf-8',
      config
    );
  }

  // 12. OAuth 2.0 Discovery & Auth.md
  if (path === '/.well-known/oauth-authorization-server' && config.oauthAuthServer) {
    return makeResponse(
      request,
      JSON.stringify(config.oauthAuthServer, null, 2),
      'application/json; charset=utf-8',
      config
    );
  }

  if (path === '/.well-known/oauth-protected-resource' && config.oauthProtectedResource) {
    return makeResponse(
      request,
      JSON.stringify(config.oauthProtectedResource, null, 2),
      'application/json; charset=utf-8',
      config
    );
  }

  if ((path === '/auth.md' || path === '/.well-known/auth.md') && config.authMd) {
    return makeResponse(request, config.authMd, 'text/markdown; charset=utf-8', config, {
      'x-markdown-tokens': String(estimateTokens(config.authMd))
    });
  }

  // 13. Route-specific Markdown Content Negotiation (Accept: text/markdown)
  const accept = (request.headers.get('Accept') || '').toLowerCase();
  if ((request.method === 'GET' || request.method === 'HEAD') && accept.includes('text/markdown')) {
    const normalizedPath = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
    const routeMd =
      (config.markdownRoutes && (config.markdownRoutes[path] || config.markdownRoutes[normalizedPath])) || null;
    if (routeMd) {
      const mdText = typeof routeMd === 'function' ? await routeMd(url, request, runtimeCtx) : routeMd;
      return makeResponse(request, mdText, 'text/markdown; charset=utf-8', config, {
        'Cache-Control': 'public, max-age=1800',
        'x-markdown-tokens': String(estimateTokens(mdText)),
        'X-Robots-Tag': 'all'
      });
    }
  }

  return null;
}

/**
 * Post-processes downstream HTML responses:
 *  - Converts HTML -> Markdown if `Accept: text/markdown` was requested on a non-curated HTML page
 *  - Injects RFC 8288 `Link`, `Content-Signal`, and `Vary: Accept` headers on HTML responses
 */
export async function finalizeAgentResponse(request, response, config) {
  const contentType = (response.headers.get('Content-Type') || '').toLowerCase();
  if (!contentType.includes('text/html')) {
    return response;
  }

  const accept = (request.headers.get('Accept') || '').toLowerCase();
  if ((request.method === 'GET' || request.method === 'HEAD') && accept.includes('text/markdown')) {
    const html = await response.text();
    const markdown = htmlToMarkdown(html, request.url, config.orgName);
    const headers = new Headers(response.headers);
    headers.set('Content-Type', 'text/markdown; charset=utf-8');
    headers.set('x-markdown-tokens', String(estimateTokens(markdown)));
    injectAgentHeaders(headers, config);
    return new Response(request.method === 'HEAD' ? null : markdown, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  }

  const headers = new Headers(response.headers);
  injectAgentHeaders(headers, config);
  return new Response(request.method === 'HEAD' ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
