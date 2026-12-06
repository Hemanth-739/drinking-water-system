import React from 'react';
import { Info } from 'lucide-react';

export default function DisclaimerBanner() {
  return (
    <div className="rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-950 flex items-start gap-2.5">
      <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
      <div>
        <span className="font-semibold">Monitoring & Screening Notice:</span> Basic parameters (pH,
        TDS, turbidity) provide indicative screening against BIS IS 10500 / WHO reference ranges.
        Missing or unverified readings are marked as{' '}
        <span className="font-semibold">Unavailable / Untested</span> and are never treated as safe.
        Any contamination concern must be confirmed by an approved laboratory.
      </div>
    </div>
  );
}
