import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Droplets,
  LogOut,
  Menu,
  ShieldCheck,
  UserCheck,
  X,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isLanding = pathname === '/';
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate('/');
  }

  const navLinkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-white/15 text-white'
        : 'text-sky-100/80 hover:text-white hover:bg-white/10'
    }`;

  const mobileNavLinkClass = ({ isActive }) =>
    `block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-white/15 text-white' : 'text-sky-100/85 hover:bg-white/10 hover:text-white'
    }`;

  return (
    <header
      className={`sticky top-0 z-40 border-b border-white/10 backdrop-blur-md ${
        isLanding
          ? 'bg-slate-950/25'
          : 'bg-gradient-to-r from-slate-900 via-sky-950 to-teal-900'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400 to-teal-400 flex items-center justify-center text-slate-950 shadow-sm">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-bold text-white leading-tight">
                DWQIS Portal
              </div>
              <div className="text-[11px] font-medium text-sky-200/80 leading-tight">
                Peddavaram • Community Water Quality
              </div>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <NavLink to="/" className={navLinkClass} end>
              Home
            </NavLink>
            <NavLink to="/lookup" className={navLinkClass}>
              <span className="inline-flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                Sample Lookup
              </span>
            </NavLink>

            {user?.role === 'user' && (
              <>
                <NavLink to="/user/dashboard" className={navLinkClass}>
                  Citizen Dashboard
                </NavLink>
                <NavLink to="/user/submit" className={navLinkClass}>
                  Report Complaint
                </NavLink>
                <NavLink to="/user/complaints" className={navLinkClass}>
                  My Complaints
                </NavLink>
                <NavLink to="/user/notifications" className={navLinkClass}>
                  Receipts
                </NavLink>
              </>
            )}

            {user?.role === 'admin' && (
              <>
                <NavLink to="/admin/dashboard" className={navLinkClass}>
                  Admin Overview
                </NavLink>
                <NavLink to="/admin/complaints" className={navLinkClass}>
                  Manage Complaints
                </NavLink>
                <NavLink to="/admin/sources" className={navLinkClass}>
                  Supply &amp; Sources
                </NavLink>
                <NavLink to="/admin/users" className={navLinkClass}>
                  Citizens &amp; Logs
                </NavLink>
              </>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/15">
                  {user.role === 'admin' ? (
                    <ShieldCheck className="w-4 h-4 text-sky-300" />
                  ) : (
                    <UserCheck className="w-4 h-4 text-teal-300" />
                  )}
                  <span className="text-xs font-semibold text-white">{user.name}</span>
                  <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-white/15 text-sky-100">
                    {user.role}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-lg text-sm font-semibold text-sky-100 hover:bg-white/10 hover:text-white transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-lg text-sm font-bold text-slate-950 bg-sky-400 hover:bg-sky-300 shadow-sm transition-colors"
                >
                  Citizen Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-sky-100 hover:bg-white/10"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-slate-950/95 px-4 py-3 space-y-1">
          <NavLink
            to="/"
            end
            onClick={() => setMobileOpen(false)}
            className={mobileNavLinkClass}
          >
            Home
          </NavLink>
          <NavLink
            to="/lookup"
            onClick={() => setMobileOpen(false)}
            className={mobileNavLinkClass}
          >
            Sample ID Lookup
          </NavLink>

          {user?.role === 'user' && (
            <>
              <NavLink
                to="/user/dashboard"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                Citizen Dashboard
              </NavLink>
              <NavLink
                to="/user/submit"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                Report Complaint
              </NavLink>
              <NavLink
                to="/user/complaints"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                My Complaints
              </NavLink>
              <NavLink
                to="/user/notifications"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                Confirmation Receipts
              </NavLink>
            </>
          )}

          {user?.role === 'admin' && (
            <>
              <NavLink
                to="/admin/dashboard"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                Admin Overview
              </NavLink>
              <NavLink
                to="/admin/complaints"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                Manage Complaints
              </NavLink>
              <NavLink
                to="/admin/sources"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                Supply &amp; Sources
              </NavLink>
              <NavLink
                to="/admin/users"
                onClick={() => setMobileOpen(false)}
                className={mobileNavLinkClass}
              >
                Citizens &amp; Logs
              </NavLink>
            </>
          )}

          <div className="pt-2 border-t border-white/10 flex items-center gap-2">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full py-2 px-3 rounded-lg bg-rose-500/20 text-rose-200 text-sm font-semibold text-left"
              >
                Sign Out ({user.name})
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 px-3 rounded-lg border border-white/20 text-sm font-semibold text-white"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center py-2 px-3 rounded-lg bg-sky-400 text-slate-950 text-sm font-bold"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
