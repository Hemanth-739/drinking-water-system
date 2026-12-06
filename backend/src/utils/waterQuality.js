/**
 * BIS IS 10500 / WHO indicative screening thresholds.
 * Note: Screening parameters do not replace laboratory microbiological certification.
 */
export const WATER_THRESHOLDS = {
  ph: { min: 6.5, max: 8.5, unit: 'pH' },
  tds: { acceptableMax: 500, permissibleMax: 2000, unit: 'ppm' },
  turbidity: { acceptableMax: 1, permissibleMax: 5, unit: 'NTU' },
};

/**
 * Safely parses an optional numeric reading from string/number input.
 */
export function parseOptionalNumber(value) {
  if (value === undefined || value === null || value === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

/**
 * Evaluates pH, TDS, and Turbidity against reference ranges.
 * Missing readings are NEVER treated as safe; if any parameter is missing,
 * the sample is marked 'Unavailable / Untested' unless an entered reading
 * is already outside safe reference bounds.
 */
export function evaluateWaterQuality({ ph, tds, turbidity }) {
  const hasPh = typeof ph === 'number' && !Number.isNaN(ph);
  const hasTds = typeof tds === 'number' && !Number.isNaN(tds);
  const hasTurbidity = typeof turbidity === 'number' && !Number.isNaN(turbidity);

  const issues = [];

  if (hasPh && (ph < WATER_THRESHOLDS.ph.min || ph > WATER_THRESHOLDS.ph.max)) {
    issues.push(`pH (${ph}) outside 6.5-8.5 range`);
  }
  if (hasTds) {
    if (tds > WATER_THRESHOLDS.tds.permissibleMax) {
      issues.push(`TDS (${tds} ppm) exceeds 2000 ppm permissible limit`);
    } else if (tds > WATER_THRESHOLDS.tds.acceptableMax) {
      issues.push(`TDS (${tds} ppm) above 500 ppm acceptable limit`);
    }
  }
  if (hasTurbidity) {
    if (turbidity > WATER_THRESHOLDS.turbidity.permissibleMax) {
      issues.push(`Turbidity (${turbidity} NTU) exceeds 5 NTU permissible limit`);
    } else if (turbidity > WATER_THRESHOLDS.turbidity.acceptableMax) {
      issues.push(`Turbidity (${turbidity} NTU) above 1 NTU acceptable limit`);
    }
  }

  // Flag critical out-of-range parameters immediately even if other fields are missing
  const severeOut =
    (hasPh && (ph < 6.0 || ph > 9.0)) ||
    (hasTds && tds > WATER_THRESHOLDS.tds.permissibleMax) ||
    (hasTurbidity && turbidity > WATER_THRESHOLDS.turbidity.permissibleMax);

  if (severeOut) {
    return { indicativeStatus: 'Outside Reference Range', issues };
  }

  if (issues.length > 0) {
    return { indicativeStatus: 'Review Needed', issues };
  }

  if (!hasPh || !hasTds || !hasTurbidity) {
    return { indicativeStatus: 'Unavailable / Untested', issues };
  }

  return { indicativeStatus: 'Within Reference Range', issues: [] };
}

/**
 * Generates a readable unique sample ID such as WS-2026-042.
 */
export async function generateSampleId(ComplaintModel) {
  const year = new Date().getFullYear();
  const prefix = `WS-${year}-`;
  const latest = await ComplaintModel.findOne({ sampleId: new RegExp(`^${prefix}`) })
    .sort({ createdAt: -1 })
    .select('sampleId')
    .lean();

  let nextNum = 1;
  if (latest?.sampleId) {
    const parts = latest.sampleId.split('-');
    const parsed = parseInt(parts[parts.length - 1], 10);
    if (!Number.isNaN(parsed)) {
      nextNum = parsed + 1;
    }
  }

  let candidate = `${prefix}${String(nextNum).padStart(3, '0')}`;
  while (await ComplaintModel.exists({ sampleId: candidate })) {
    nextNum += 1;
    candidate = `${prefix}${String(nextNum).padStart(3, '0')}`;
  }
  return candidate;
}
