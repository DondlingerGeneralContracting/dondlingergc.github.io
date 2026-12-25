/**
 * Deterministic Construction Takeoff & WI SPS 321 Geometry Engine
 * Mirrors the canonical C-ABI `DgcConcreteInput` / `DgcConcreteEstimate` contract.
 * Zero LLM arithmetic — closed-form geometry only.
 */

export function computeConcreteTakeoff(raw = {}) {
  const lengthFt = Number(raw.length_ft ?? raw.lengthFt ?? 0);
  const widthFt = Number(raw.width_ft ?? raw.widthFt ?? 0);
  const diameterIn = Number(raw.diameter_in ?? raw.diameterIn ?? 0);
  const thicknessIn = Number(raw.thickness_in ?? raw.thicknessIn ?? raw.depth_in ?? 4);
  const isCylindrical = Boolean(raw.is_cylindrical ?? raw.isCylindrical ?? diameterIn > 0);
  const count = Math.max(1, Math.floor(Number(raw.count ?? 1)));
  const wasteRatio = Math.min(0.35, Math.max(0, Number(raw.waste_ratio ?? raw.wasteRatio ?? 0.1)));

  if (thicknessIn <= 0 || (isCylindrical ? diameterIn <= 0 : lengthFt <= 0 || widthFt <= 0)) {
    return {
      ok: false,
      status_code: -1,
      error: 'Invalid dimensions: provide positive length_ft & width_ft (for slabs/footings) or diameter_in (for cylindrical frost piers), plus thickness_in.'
    };
  }

  const depthFt = thicknessIn / 12.0;
  let singleCubicFt = 0;
  let areaSqFt = 0;

  if (isCylindrical) {
    const radiusFt = diameterIn / 24.0;
    areaSqFt = Math.PI * radiusFt * radiusFt;
    singleCubicFt = areaSqFt * depthFt;
  } else {
    areaSqFt = lengthFt * widthFt;
    singleCubicFt = areaSqFt * depthFt;
  }

  const totalCubicFt = singleCubicFt * count;
  const netCubicYards = totalCubicFt / 27.0;
  const grossCubicYards = netCubicYards * (1.0 + wasteRatio);
  const orderCubicYards = Math.ceil(grossCubicYards * 4.0) / 4.0; // Ready-mix quarter-yard increments
  const bags80lb = Math.ceil((totalCubicFt * (1.0 + wasteRatio)) / 0.6); // 80 lb bag = 0.60 ft^3
  const bags60lb = Math.ceil((totalCubicFt * (1.0 + wasteRatio)) / 0.45);

  let rebarSticks20ft = 0;
  if (!isCylindrical) {
    const spacingFt = 1.5; // 18" O.C. #4 rebar mat
    const runsAlongLength = Math.floor(widthFt / spacingFt) + 1;
    const runsAlongWidth = Math.floor(lengthFt / spacingFt) + 1;
    const linearFt = count * (runsAlongLength * lengthFt + runsAlongWidth * widthFt) * 1.1; // 10% lap splice
    rebarSticks20ft = Math.ceil(linearFt / 20.0);
  } else {
    // 2 vertical #4 bars per frost pier
    rebarSticks20ft = Math.ceil((count * 2 * depthFt) / 20.0);
  }

  const sps321FrostOk = thicknessIn >= 48.0;

  return {
    ok: true,
    status_code: 0,
    mode: isCylindrical ? 'cylindrical_frost_pier' : 'rectangular_slab_or_footing',
    inputs: {
      length_ft: isCylindrical ? null : Number(lengthFt.toFixed(2)),
      width_ft: isCylindrical ? null : Number(widthFt.toFixed(2)),
      diameter_in: isCylindrical ? Number(diameterIn.toFixed(2)) : null,
      thickness_in: Number(thicknessIn.toFixed(2)),
      count,
      waste_ratio: Number(wasteRatio.toFixed(3))
    },
    area_sq_ft: Number((areaSqFt * count).toFixed(2)),
    net_cubic_feet: Number(totalCubicFt.toFixed(2)),
    net_cubic_yards: Number(netCubicYards.toFixed(2)),
    order_cubic_yards: Number(orderCubicYards.toFixed(2)),
    bags_80lb: bags80lb,
    bags_60lb: bags60lb,
    rebar_sticks_20ft_num4_18in_oc: rebarSticks20ft,
    sps321_frost_depth_compliant: sps321FrostOk,
    recommended_spec: '4,000 PSI air-entrained concrete on compacted aggregate base (48"+ frost depth required for structural piers/footings per WI SPS 321).',
    ballpark_installed_usd_range: !isCylindrical && thicknessIn <= 8
      ? {
          low_usd: Math.round(areaSqFt * count * 11),
          high_usd: Math.round(areaSqFt * count * 17),
          note: 'Central WI rough flatwork ballpark ($11–$17/sq ft depending on site access, tear-out, reinforcement, and finish). Final written quote follows site walk.'
        }
      : null
  };
}

export function computeFramingTakeoff(raw = {}) {
  const result = {};

  if (raw.span_ft || raw.run_ft) {
    const runFt = Number(raw.run_ft ?? Number(raw.span_ft) / 2.0);
    const pitchRisePer12 = Number(raw.pitch_rise_per_12 ?? raw.pitch ?? 6);
    const overhangIn = Number(raw.overhang_in ?? 16);
    if (runFt > 0 && pitchRisePer12 >= 0) {
      const slopeFactor = Math.sqrt(1 + Math.pow(pitchRisePer12 / 12.0, 2));
      const netRafterFt = runFt * slopeFactor;
      const totalRafterFt = (runFt + overhangIn / 12.0) * slopeFactor;
      const standardStockLengths = [8, 10, 12, 14, 16, 18, 20, 22, 24];
      const stockLengthFt = standardStockLengths.find((L) => L >= Math.ceil(totalRafterFt)) || Math.ceil(totalRafterFt);
      result.rafter = {
        run_ft: Number(runFt.toFixed(2)),
        pitch: `${pitchRisePer12}/12`,
        overhang_in: overhangIn,
        line_length_ft: Number(netRafterFt.toFixed(3)),
        total_length_with_tail_ft: Number(totalRafterFt.toFixed(3)),
        recommended_lumber_length_ft: stockLengthFt
      };
    }
  }

  if (raw.total_rise_in) {
    const totalRiseIn = Number(raw.total_rise_in);
    const targetTreadIn = Math.max(10.0, Number(raw.tread_run_in ?? 10.5));
    if (totalRiseIn > 0) {
      // WI SPS 321.04: Max riser height = 8.0" (residential UDC historic / 7.75" IRC best practice; we target <= 7.75" for code comfort)
      const riserCount = Math.max(1, Math.ceil(totalRiseIn / 7.75));
      const unitRiseIn = totalRiseIn / riserCount;
      const treadCount = Math.max(1, riserCount - 1);
      const totalRunIn = treadCount * targetTreadIn;
      const stringerLengthFt = Math.sqrt(totalRiseIn * totalRiseIn + totalRunIn * totalRunIn) / 12.0;
      result.stairs = {
        total_rise_in: Number(totalRiseIn.toFixed(2)),
        riser_count: riserCount,
        unit_rise_in: Number(unitRiseIn.toFixed(3)),
        tread_count: treadCount,
        unit_tread_run_in: Number(targetTreadIn.toFixed(2)),
        total_horizontal_run_in: Number(totalRunIn.toFixed(2)),
        total_horizontal_run_ft: Number((totalRunIn / 12.0).toFixed(2)),
        stringer_hypotenuse_ft: Number(stringerLengthFt.toFixed(2)),
        wi_sps321_compliant: unitRiseIn <= 8.0 && targetTreadIn >= 9.0
      };
    }
  }

  return result;
}

export function computeUnifiedEstimate(raw = {}) {
  const mode = String(raw.calculation_type || raw.mode || 'concrete').toLowerCase();
  if (mode === 'rafter' || mode === 'stairs' || mode === 'framing') {
    const framing = computeFramingTakeoff(raw);
    if (!framing.rafter && !framing.stairs) {
      return {
        ok: false,
        _isError: true,
        error: 'For framing/rafter/stairs calculations, supply span_ft or run_ft (+ pitch_rise_per_12) and/or total_rise_in.'
      };
    }
    return { ok: true, calculation_type: mode, ...framing };
  }

  const concrete = computeConcreteTakeoff(raw);
  const framing = (raw.span_ft || raw.run_ft || raw.total_rise_in) ? computeFramingTakeoff(raw) : null;
  if (!concrete.ok) {
    return { ...concrete, _isError: true };
  }
  return {
    ...concrete,
    ...(framing && (framing.rafter || framing.stairs) ? { framing } : {})
  };
}
