import React from 'react';
import {
  X,
  MapPin,
  Briefcase,
  GraduationCap,
  Phone,
  Mail,
  MessageCircle,
  BookOpen,
} from 'lucide-react';
import { RoleBadge, MentorBadge, MutualBadge } from '../common/UserBadges';

export default function ProfileModal({ user, currentUserId, onClose, onMessage }) {
  if (!user) return null;
  const isSelf = user.uid === currentUserId;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover Banner */}
        <div className="relative h-32 sm:h-36 bg-slate-200">
          <img
            src={user.coverURL}
            alt={`${user.fullName} cover`}
            className="h-full w-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute right-3 top-3 rounded-full bg-slate-900/50 p-1.5 text-white hover:bg-slate-900/75"
            aria-label="Close profile card"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 pb-6">
          <div className="relative -mt-12 mb-3 flex items-end justify-between">
            <div className="relative">
              <img
                src={user.photoURL}
                alt={user.fullName}
                className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-md bg-white"
              />
              {user.online && (
                <span
                  title="Online"
                  className="absolute bottom-1.5 right-1.5 h-4 w-4 rounded-full border-2 border-white bg-emerald-500"
                />
              )}
            </div>

            {!isSelf && (
              <button
                onClick={() => {
                  onMessage(user);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1877F2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#166FE5] shadow-sm"
              >
                <MessageCircle className="h-4 w-4" />
                Message
              </button>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold text-slate-900">{user.fullName}</h2>
              <RoleBadge role={user.role} />
              <MentorBadge willing={user.willingToMentor} />
              {!isSelf && <MutualBadge />}
            </div>
            <p className="text-sm font-medium text-slate-700">
              {user.roleTitle || 'Alumnus'}
              {user.company ? ` at ${user.company}` : ''}
            </p>
          </div>

          {user.bio && (
            <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600 border border-slate-100">
              {user.bio}
            </p>
          )}

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-[#1877F2] shrink-0" />
              <span>Batch {user.batch}</span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#1877F2] shrink-0" />
              <span>{user.department}</span>
            </div>
            {user.city && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{user.city}</span>
              </div>
            )}
            {user.company && (
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{user.company}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="truncate">{user.email}</span>
            </div>
            {user.phone && (
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                <span>{user.phone}</span>
              </div>
            )}
          </div>

          {user.willingToMentor && user.mentorshipTopics?.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 mb-2">
                Mentorship Topics
              </p>
              <div className="flex flex-wrap gap-1.5">
                {user.mentorshipTopics.map((t) => (
                  <span
                    key={t}
                    className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
