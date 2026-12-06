import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, UserPlus, Waves } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function PublicHomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [lookupId, setLookupId] = useState('');

  function handleLookup(e) {
    e.preventDefault();
    const cleaned = lookupId.trim().toUpperCase();
    if (!cleaned) return;
    if (cleaned.startsWith('SRC-')) {
      navigate(`/lookup?sourceId=${encodeURIComponent(cleaned)}`);
    } else {
      navigate(`/lookup?sampleId=${encodeURIComponent(cleaned)}`);
    }
  }

  return (
    <section className="flex-1 flex items-center text-white">
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-sky-100">
              <Waves className="w-3.5 h-3.5 text-sky-300" />
              Community Service Project • Peddavaram &amp; Nambur Water Monitoring
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Drinking Water Quality Improvement System
            </h1>
            <p className="text-slate-200 text-base sm:text-lg max-w-2xl leading-relaxed">
              Report unsafe water sources, track pH, TDS, and turbidity records by Sample ID, and
              stay informed on village drinking water supply schedules and maintenance actions.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              {user ? (
                <Link
                  to={user.role === 'admin' ? '/admin/dashboard' : '/user/dashboard'}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-lg transition-colors"
                >
                  Go to {user.role === 'admin' ? 'Admin Console' : 'Citizen Dashboard'}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-lg transition-colors"
                  >
                    Citizen / Admin Sign In
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/signup"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm transition-colors"
                  >
                    <UserPlus className="w-4 h-4" />
                    Create Citizen Account
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Quick Sample / Source Lookup Card */}
          <div className="lg:col-span-5">
            <div className="bg-white/10 backdrop-blur border border-white/15 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-sky-200 text-xs font-semibold uppercase tracking-wider">
                <Search className="w-4 h-4" />
                Quick Sample &amp; Source Lookup
              </div>
              <p className="text-sm text-slate-200">
                Enter a unique Sample ID (e.g. <span className="font-mono-code">WS-2026-001</span>)
                or Water Source ID (<span className="font-mono-code">SRC-PED-01</span>) to view
                recorded measurements and repair status.
              </p>
              <form onSubmit={handleLookup} className="flex gap-2">
                <input
                  type="text"
                  value={lookupId}
                  onChange={(e) => setLookupId(e.target.value)}
                  placeholder="WS-2026-001 or SRC-PED-01"
                  className="flex-1 rounded-xl bg-white text-slate-900 px-3.5 py-2.5 text-sm font-mono-code placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
                >
                  Check
                </button>
              </form>
              <div className="flex flex-wrap gap-2 text-xs text-sky-100">
                <span>Try:</span>
                <button
                  type="button"
                  onClick={() => navigate('/lookup?sampleId=WS-2026-001')}
                  className="underline hover:text-white font-mono-code cursor-pointer"
                >
                  WS-2026-001
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/lookup?sourceId=SRC-PED-04')}
                  className="underline hover:text-white font-mono-code cursor-pointer"
                >
                  SRC-PED-04
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
