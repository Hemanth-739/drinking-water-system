export const COMPLAINT_CATEGORIES = [
  'Water source not working',
  'Damaged water source',
  'Irregular or poor water quality',
  'Reading outside reference range',
  'Contamination / Stagnation near source',
  'Supply timing / low pressure',
  'Other maintenance issue',
];

export const COMPLAINT_STATUSES = [
  'Pending',
  'In Review',
  'Lab Testing',
  'Maintenance Assigned',
  'Resolved',
  'Rejected',
];

export const SOURCE_TYPES = [
  'Borewell',
  'Public Tap',
  'Hand Pump',
  'Overhead Tank',
  'RO Plant',
  'Household Stored',
];

export const SUPPLY_STATUSES = [
  'Active',
  'Low Pressure',
  'Maintenance',
  'Suspended',
  'Contaminated',
];

export const MAINTENANCE_TEAMS = [
  'Unassigned',
  'Team Alpha - Sanitation & Borewell Repair',
  'Team Beta - Plumbing & Tap Repair',
  'Pipeline & Valve Unit',
  'Water Quality Lab Testing Unit',
  'Gram Panchayat Electrical Crew',
];

export function evaluateIndicativeQuality({ ph, tds, turbidity }) {
  const numPh = ph !== '' && ph !== null && ph !== undefined ? Number(ph) : null;
  const numTds = tds !== '' && tds !== null && tds !== undefined ? Number(tds) : null;
  const numTurb =
    turbidity !== '' && turbidity !== null && turbidity !== undefined ? Number(turbidity) : null;

  const hasPh = numPh !== null && Number.isFinite(numPh);
  const hasTds = numTds !== null && Number.isFinite(numTds);
  const hasTurb = numTurb !== null && Number.isFinite(numTurb);

  const severeOut =
    (hasPh && (numPh < 6.0 || numPh > 9.0)) ||
    (hasTds && numTds > 2000) ||
    (hasTurb && numTurb > 5);

  if (severeOut) return 'Outside Reference Range';

  const mildOut =
    (hasPh && (numPh < 6.5 || numPh > 8.5)) ||
    (hasTds && numTds > 500) ||
    (hasTurb && numTurb > 1);

  if (mildOut) return 'Review Needed';

  if (!hasPh || !hasTds || !hasTurb) {
    return 'Unavailable / Untested';
  }

  return 'Within Reference Range';
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'Pending':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'In Review':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Lab Testing':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'Maintenance Assigned':
      return 'bg-purple-50 text-purple-800 border-purple-200';
    case 'Resolved':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Rejected':
      return 'bg-slate-100 text-slate-700 border-slate-300';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function getSupplyBadgeClass(status) {
  switch (status) {
    case 'Active':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Low Pressure':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Maintenance':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Suspended':
      return 'bg-orange-50 text-orange-800 border-orange-200';
    case 'Contaminated':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function getQualityBadgeClass(status) {
  switch (status) {
    case 'Within Reference Range':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'Review Needed':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Outside Reference Range':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'Unavailable / Untested':
    default:
      return 'bg-slate-100 text-slate-700 border-slate-300';
  }
}

export function getPriorityBadgeClass(priority) {
  switch (priority) {
    case 'Critical':
      return 'bg-rose-100 text-rose-800 border-rose-300';
    case 'High':
      return 'bg-orange-50 text-orange-800 border-orange-200';
    case 'Medium':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'Low':
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200';
  }
}

export function formatReading(val, unit = '') {
  if (val === null || val === undefined || val === '') {
    return 'Unavailable';
  }
  return unit ? `${val} ${unit}` : String(val);
}

export function formatDateTime(dateStr) {
  if (!dateStr) return 'Not available';
  return new Date(dateStr).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function formatDate(dateStr) {
  if (!dateStr) return 'Not available';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    dateStyle: 'medium',
  });
}

export function exportComplaintsToCsv(complaints) {
  const headers = [
    'Sample ID',
    'Source ID',
    'Source Type',
    'Village',
    'Ward',
    'Reporter Name',
    'Reporter Email',
    'Category',
    'Priority',
    'Status',
    'Assigned Team',
    'pH',
    'TDS (ppm)',
    'Turbidity (NTU)',
    'Indicative Quality',
    'Submitted At',
    'Admin Remarks',
  ];

  const rows = complaints.map((c) => [
    c.sampleId,
    c.sourceId,
    c.sourceType,
    c.village,
    c.ward,
    c.reporterName,
    c.reporterEmail,
    c.category,
    c.priority,
    c.status,
    c.assignedTeam || 'Unassigned',
    c.measurements?.ph ?? 'Unavailable',
    c.measurements?.tds ?? 'Unavailable',
    c.measurements?.turbidity ?? 'Unavailable',
    c.indicativeStatus,
    new Date(c.createdAt).toISOString(),
    (c.adminRemarks || '').replace(/\r?\n/g, ' '),
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `water-complaints-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
