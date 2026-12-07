import React from 'react';
import { ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';

export function RoleBadge({ role }) {
  if (role !== 'admin') return null;
  return (
    <span
      title="Official Moderator / Admin"
      className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-bold text-[#1877F2]"
    >
      <ShieldCheck className="h-3 w-3" />
      Admin
    </span>
  );
}

export function MentorBadge({ willing }) {
  if (!willing) return null;
  return (
    <span
      title="Available for career guidance & mentorship"
      className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"
    >
      <Sparkles className="h-3 w-3" />
      Willing to Mentor
    </span>
  );
}

export function MutualBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
      <CheckCircle2 className="h-3 w-3 text-[#1877F2]" />
      Connected
    </span>
  );
}

export function Watermark({ className = '' }) {
  return (
    <div
      className={`text-[12px] leading-none text-slate-400 select-none pointer-events-none tracking-wide ${className}`}
    >
      Gennur
    </div>
  );
}
