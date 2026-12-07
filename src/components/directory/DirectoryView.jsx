import React, { useMemo, useState } from 'react';
import { Search, MapPin, Building2, GraduationCap, MessageCircle, Sparkles, Filter } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { RoleBadge, MentorBadge, MutualBadge } from '../common/UserBadges';

export default function DirectoryView({ onSelectUser, onMessageUser, globalSearch = '' }) {
  const { users, currentUser } = useApp();

  const [queryText, setQueryText] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [mentorsOnly, setMentorsOnly] = useState(false);

  const uniqueValues = useMemo(() => {
    const batches = [...new Set(users.map((u) => u.batch).filter(Boolean))].sort();
    const depts = [...new Set(users.map((u) => u.department).filter(Boolean))].sort();
    const companies = [...new Set(users.map((u) => u.company).filter(Boolean))].sort();
    const cities = [...new Set(users.map((u) => u.city).filter(Boolean))].sort();
    return { batches, depts, companies, cities };
  }, [users]);

  const effectiveSearch = (queryText || globalSearch).trim().toLowerCase();

  const filtered = useMemo(() => {
    return users.filter((u) => {
      if (mentorsOnly && !u.willingToMentor) return false;
      if (batchFilter && u.batch !== batchFilter) return false;
      if (deptFilter && u.department !== deptFilter) return false;
      if (companyFilter && u.company !== companyFilter) return false;
      if (cityFilter && u.city !== cityFilter) return false;
      if (effectiveSearch) {
        const hay = `${u.fullName} ${u.roleTitle} ${u.company} ${u.department} ${u.city} ${u.batch}`.toLowerCase();
        if (!hay.includes(effectiveSearch)) return false;
      }
      return true;
    });
  }, [users, mentorsOnly, batchFilter, deptFilter, companyFilter, cityFilter, effectiveSearch]);

  const clearFilters = () => {
    setQueryText('');
    setBatchFilter('');
    setDeptFilter('');
    setCompanyFilter('');
    setCityFilter('');
    setMentorsOnly(false);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Alumni Directory</h2>
            <p className="text-xs text-slate-500">
              Mutual network — all {users.length} registered alumni & students are automatically connected.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMentorsOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              mentorsOnly
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Mentors Only
          </button>
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search by name, role, company, batch, or city..."
            className="w-full rounded-xl bg-[#F0F2F5] pl-10 pr-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700 focus:border-[#1877F2] focus:outline-none"
          >
            <option value="">All Batches</option>
            {uniqueValues.batches.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700 focus:border-[#1877F2] focus:outline-none"
          >
            <option value="">All Departments</option>
            {uniqueValues.depts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={companyFilter}
            onChange={(e) => setCompanyFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700 focus:border-[#1877F2] focus:outline-none"
          >
            <option value="">All Companies</option>
            {uniqueValues.companies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-700 focus:border-[#1877F2] focus:outline-none"
          >
            <option value="">All Locations</option>
            {uniqueValues.cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {(batchFilter || deptFilter || companyFilter || cityFilter || mentorsOnly || queryText) && (
          <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
            <span className="inline-flex items-center gap-1">
              <Filter className="h-3.5 w-3.5" /> Showing {filtered.length} of {users.length} members
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="font-semibold text-[#1877F2] hover:underline"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 border border-slate-200/80">
          No alumni matched those filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filtered.map((member) => {
            const isSelf = member.uid === currentUser.uid;
            return (
              <div
                key={member.uid}
                className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="h-16 bg-slate-200 relative">
                    <img
                      src={member.coverURL}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="px-4 pb-3">
                    <div className="relative -mt-8 mb-2 flex items-end justify-between">
                      <button
                        type="button"
                        onClick={() => onSelectUser(member)}
                        className="relative"
                      >
                        <img
                          src={member.photoURL}
                          alt={member.fullName}
                          className="h-16 w-16 rounded-full border-3 border-white object-cover bg-white shadow-sm"
                        />
                        {member.online && (
                          <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
                        )}
                      </button>
                      {!isSelf && <MutualBadge />}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectUser(member)}
                        className="text-sm font-bold text-slate-900 hover:text-[#1877F2] hover:underline text-left"
                      >
                        {member.fullName}
                      </button>
                      <RoleBadge role={member.role} />
                    </div>
                    <p className="text-xs font-medium text-slate-600 mt-0.5 truncate">
                      {member.roleTitle || 'Alumni Member'}
                    </p>

                    <div className="mt-2 space-y-1 text-[11px] text-slate-500">
                      <div className="flex items-center gap-1.5">
                        <GraduationCap className="h-3.5 w-3.5 text-[#1877F2] shrink-0" />
                        <span className="truncate">
                          Batch {member.batch} • {member.department}
                        </span>
                      </div>
                      {member.company && (
                        <div className="flex items-center gap-1.5">
                          <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{member.company}</span>
                        </div>
                      )}
                      {member.city && (
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{member.city}</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      <MentorBadge willing={member.willingToMentor} />
                    </div>
                  </div>
                </div>

                <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/70 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectUser(member)}
                    className="flex-1 rounded-xl border border-slate-200 bg-white py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    View Profile
                  </button>
                  {!isSelf && (
                    <button
                      type="button"
                      onClick={() => onMessageUser(member)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1877F2] py-1.5 text-xs font-semibold text-white hover:bg-[#166FE5]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> Message
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
