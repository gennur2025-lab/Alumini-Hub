import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  MapPin,
  Plus,
  Building2,
  ExternalLink,
  MessageCircle,
  X,
  Search,
  Send,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatTimeAgo } from '../../utils/formatters';

export default function JobsView({ onSelectUser, onMessageUser }) {
  const { jobs, users, currentUser, createJob, sendDirectMessage, showToast } = useApp();

  const [showPostForm, setShowPostForm] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);
  const [referralNote, setReferralNote] = useState('');

  const [form, setForm] = useState({
    title: '',
    company: '',
    location: '',
    experienceLevel: 'Entry Level (0–2 yrs)',
    jobType: 'Referral',
    description: '',
    applyLink: '',
  });

  const filteredJobs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      if (typeFilter && j.jobType !== typeFilter) return false;
      if (q) {
        const hay = `${j.title} ${j.company} ${j.location} ${j.experienceLevel} ${j.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, search, typeFilter]);

  const handleSubmitJob = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.company.trim()) return;
    await createJob(form);
    setForm({
      title: '',
      company: '',
      location: '',
      experienceLevel: 'Entry Level (0–2 yrs)',
      jobType: 'Referral',
      description: '',
      applyLink: '',
    });
    setShowPostForm(false);
  };

  const openReferralModal = (job) => {
    setSelectedJob(job);
    setReferralNote(
      `Hi ${job.posterName.split(' ')[0]}, I saw your "${job.title}" opportunity at ${job.company} on AlumniHub and would love to be considered for a referral!`
    );
  };

  const handleSendReferralDM = async (e) => {
    e.preventDefault();
    if (!selectedJob) return;
    const poster = users.find((u) => u.uid === selectedJob.posterId);
    if (!poster) return;
    await sendDirectMessage(poster.uid, referralNote);
    showToast(`Referral message sent to ${poster.fullName}!`, 'success');
    setSelectedJob(null);
    onMessageUser(poster);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Job & Referral Board</h2>
            <p className="text-xs text-slate-500">
              Alumni-posted openings, internships, and direct referral opportunities.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowPostForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1877F2] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#166FE5] shadow-2xs"
          >
            <Plus className="h-4 w-4" />
            Post Job / Referral
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search role, company, or location..."
              className="w-full rounded-xl bg-[#F0F2F5] pl-9 pr-3 py-2 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
            />
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="">All Types</option>
            <option value="Referral">Referral</option>
            <option value="Full-Time">Full-Time</option>
            <option value="Internship">Internship</option>
          </select>
        </div>
      </div>

      {/* Create Job Form */}
      {showPostForm && (
        <form
          onSubmit={handleSubmitJob}
          className="rounded-2xl bg-white p-5 shadow-sm border border-blue-200 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Share a Job or Referral Opportunity</h3>
            <button
              type="button"
              onClick={() => setShowPostForm(false)}
              className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Job Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Frontend Engineer (React)"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-[#1877F2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Company *</label>
              <input
                type="text"
                required
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="e.g. Atlassian"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-[#1877F2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Location *</label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Bengaluru / Remote"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-[#1877F2] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Experience Level</label>
              <select
                value={form.experienceLevel}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <option>Internship</option>
                <option>Entry Level (0–2 yrs)</option>
                <option>Mid Level (2–5 yrs)</option>
                <option>Senior (5+ yrs)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Opportunity Type</label>
              <select
                value={form.jobType}
                onChange={(e) => setForm({ ...form, jobType: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <option>Referral</option>
                <option>Full-Time</option>
                <option>Internship</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Application URL (Optional)</label>
              <input
                type="url"
                value={form.applyLink}
                onChange={(e) => setForm({ ...form, applyLink: e.target.value })}
                placeholder="https://company.com/careers/..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-[#1877F2] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Description / Referral Notes</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Key skills, team details, and how alumni should reach out..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-[#1877F2] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowPostForm(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#1877F2] px-4 py-2 text-xs font-bold text-white hover:bg-[#166FE5]"
            >
              Publish Job
            </button>
          </div>
        </form>
      )}

      {/* Job Listings */}
      <div className="space-y-3">
        {filteredJobs.map((job) => {
          const poster = users.find((u) => u.uid === job.posterId);
          const isSelf = job.posterId === currentUser.uid;
          return (
            <div
              key={job.id}
              className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">{job.title}</h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        job.jobType === 'Referral'
                          ? 'bg-emerald-100 text-emerald-700'
                          : job.jobType === 'Internship'
                          ? 'bg-violet-100 text-violet-700'
                          : 'bg-blue-100 text-[#1877F2]'
                      }`}
                    >
                      {job.jobType}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                      <Building2 className="h-3.5 w-3.5 text-[#1877F2]" />
                      {job.company}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      {job.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-slate-400" />
                      {job.experienceLevel}
                    </span>
                  </div>
                </div>
                <span className="text-[11px] text-slate-400">{formatTimeAgo(job.createdAt)}</span>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed">{job.description}</p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => poster && onSelectUser(poster)}
                  className="flex items-center gap-2 text-left hover:opacity-80"
                >
                  <img
                    src={poster?.photoURL || job.posterDP}
                    alt={job.posterName}
                    className="h-8 w-8 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Posted by {poster?.fullName || job.posterName}
                    </p>
                    <p className="text-[11px] text-slate-500">Batch {job.posterBatch}</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openReferralModal(job)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1877F2] px-4 py-2 text-xs font-bold text-white hover:bg-[#166FE5] shadow-2xs"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  {isSelf ? 'View Apply Options' : 'Apply / Contact Referrer'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Apply / Contact Referrer Modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedJob(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">{selectedJob.title}</h3>
                <p className="text-xs text-slate-500">
                  {selectedJob.company} • {selectedJob.location}
                </p>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selectedJob.applyLink && (
              <a
                href={selectedJob.applyLink}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-[#1877F2] hover:bg-blue-50"
              >
                <span>Open Official Application Portal</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            )}

            {selectedJob.posterId !== currentUser.uid && (
              <form onSubmit={handleSendReferralDM} className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-700">
                  Message Referrer ({selectedJob.posterName}) directly:
                </label>
                <textarea
                  rows={3}
                  required
                  value={referralNote}
                  onChange={(e) => setReferralNote(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs focus:bg-white focus:border-[#1877F2] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1877F2] py-2.5 text-xs font-bold text-white hover:bg-[#166FE5]"
                >
                  <Send className="h-3.5 w-3.5" /> Send Referral Message & Open DM
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
