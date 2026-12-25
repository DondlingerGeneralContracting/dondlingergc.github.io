/**
 * WebMCP Browser-Agent Tool Registration (`dondlingergc.com`)
 * Late-2026 WebMCP Specification: feature-detects `document.modelContext ?? navigator.modelContext`.
 * Loaded via external `'self'` script to preserve strict Content-Security-Policy (zero inline scripts).
 */
(function () {
  if (typeof window === 'undefined') return;

  var mc =
    (typeof document !== 'undefined' && document.modelContext) ||
    (typeof navigator !== 'undefined' && navigator.modelContext) ||
    null;

  var tools = [
    {
      name: 'estimate_concrete_takeoff',
      description:
        'Calculate deterministic WI SPS 321 concrete cubic yards, ready-mix order volume, 80lb bags, #4 rebar sticks, 48-inch frost pier compliance, roof rafters, or stair stringers.',
      inputSchema: {
        type: 'object',
        properties: {
          calculation_type: { type: 'string', enum: ['concrete', 'rafter', 'stairs', 'framing'] },
          length_ft: { type: 'number', description: 'Slab or rectangular footing length in feet' },
          width_ft: { type: 'number', description: 'Slab or rectangular footing width in feet' },
          thickness_in: { type: 'number', description: 'Slab thickness or pier depth in inches (48+ for frost piers)' },
          diameter_in: { type: 'number', description: 'Cylindrical pier diameter in inches' },
          count: { type: 'integer', description: 'Number of identical slabs or piers' },
          waste_ratio: { type: 'number', description: 'Waste ratio (default 0.10)' }
        }
      },
      execute: async function (args) {
        var res = await fetch('/api/estimate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(args || {})
        });
        return JSON.stringify(await res.json());
      }
    },
    {
      name: 'get_dgc_license_and_services',
      description:
        'Retrieve Dondlinger General Contracting LLC verified Wisconsin DSPS Dwelling Contractor License (#062100656 - DC), Central WI service areas, and trade offerings.',
      inputSchema: {
        type: 'object',
        properties: {}
      },
      execute: async function () {
        var res = await fetch('/schema.json', { headers: { Accept: 'application/ld+json' } });
        return JSON.stringify(await res.json());
      }
    },
    {
      name: 'submit_dgc_quote_inquiry',
      description:
        'Submit a Central Wisconsin construction quote request or commercial GC subcontracting inquiry to Dondlinger General Contracting LLC.',
      inputSchema: {
        type: 'object',
        required: ['name', 'contact'],
        properties: {
          name: { type: 'string', description: 'Client or contractor name' },
          contact: { type: 'string', description: 'Callback phone number or email address' },
          city: { type: 'string', description: 'Central Wisconsin town or jobsite city' },
          service: { type: 'string', description: 'Construction trade or project scope' },
          notes: { type: 'string', description: 'Dimensions, timeline, and project notes' }
        }
      },
      execute: async function (args) {
        var res = await fetch('/api/intake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(Object.assign({ origin: 'dondlingergc.com (WebMCP)' }, args || {}))
        });
        return JSON.stringify(await res.json());
      }
    }
  ];

  window.dgcWebMcpTools = tools;

  if (!mc) return;

  try {
    if (typeof mc.registerTool === 'function') {
      for (var i = 0; i < tools.length; i++) {
        mc.registerTool(tools[i]);
      }
    } else if (typeof mc.provideContext === 'function') {
      mc.provideContext({ tools: tools });
    }
  } catch (err) {
    console.warn('WebMCP tool registration notice:', err);
  }
})();
