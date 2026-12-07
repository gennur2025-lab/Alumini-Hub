import React, { useState } from 'react';
import {
  Home,
  Users,
  Briefcase,
  Calendar,
  UserCircle,
  MessageSquare,
  Bell,
  Search,
  GraduationCap,
  Megaphone,
  Download,
  CheckCircle2,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { formatEventDate, formatTimeAgo } from '../../utils/formatters';
import { RoleBadge, MentorBadge, Watermark } from '../common/UserBadges';
import FeedView from '../feed/FeedView';
import DirectoryView from '../directory/DirectoryView';
import ChatView from '../chat/ChatView';
import JobsView from '../jobs/JobsView';
import EventsView from '../events/EventsView';
import ProfileView from '../profile/ProfileView';
import ProfileModal from '../profile/ProfileModal';

const NAV_ITEMS = [
  { id: 'feed', label: 'Feed', icon: Home },
  { id: 'directory', label: 'Directory', icon: Users },
  { id: 'chat', label: 'Lounge & DMs', icon: MessageSquare },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'profile', label: 'Profile', icon: UserCircle },
];

const MOBILE_BOTTOM_NAV = [
  { id: 'feed', label: 'Feed', icon: Home },
  { id: 'directory', label: 'Directory', icon: Users },
  { id: 'jobs', label: 'Jobs', icon: Briefcase },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'profile', label: 'Profile', icon: UserCircle },
];

export default function MainShell() {
  const {
    currentUser,
    users,
    posts,
    events,
    notifications,
    markNotificationsRead,
    isFirebaseConfigured,
    toast,
  } = useApp();
  const { canInstallNatively, promptInstall } = usePWAInstall();

  const [activeTab, setActiveTab] = useState('feed');
  const [searchQuery, setSearchQuery] = useState('');
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [activeDmPeer, setActiveDmPeer] = useState(null);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const pinnedPosts = posts.filter((p) => p.isPinned).slice(0, 3);
  const upcomingEvents = events.slice(0, 3);
  const activeAlumni = users
    .filter((u) => u.uid !== currentUser.uid)
    .sort((a, b) => Number(Boolean(b.online)) - Number(Boolean(a.online)))
    .slice(0, 6);

  const handleMessagePeer = (peer) => {
    setActiveDmPeer(peer);
    setActiveTab('chat');
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex flex-col">
      {/* Sticky Top Header (Desktop & Mobile) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs">
        <div className="mx-auto max-w-7xl px-3 sm:px-4 h-14 flex items-center justify-between gap-2">
          {/* Left: App Logo + Search */}
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('feed')}
              className="flex items-center gap-2 shrink-0"
            >
              <img
                src={`${import.meta.env.BASE_URL}icons/icon-192.png`}
                alt="AlumniHub Logo"
                className="h-9 w-9 rounded-xl object-cover shadow-sm"
              />
              <span className="text-lg font-extrabold tracking-tight text-[#1877F2] hidden sm:inline">
                AlumniHub
              </span>
            </button>

            {/* Desktop Search */}
            <div className="relative hidden md:block w-full max-w-xs ml-2">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search posts or alumni..."
                className="w-full rounded-full bg-[#F0F2F5] pl-9 pr-4 py-1.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
              />
            </div>

            {!isFirebaseConfigured && (
              <span className="hidden xl:inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                Demo Mode
              </span>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {canInstallNatively && (
              <button
                type="button"
                onClick={promptInstall}
                className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-1.5 text-xs font-bold text-[#1877F2] hover:bg-blue-100"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowMobileSearch((v) => !v)}
              className="md:hidden rounded-full bg-slate-100 p-2 text-slate-700 hover:bg-slate-200"
              aria-label="Search"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              title="Community Lounge & Direct Messages"
              className={`rounded-full p-2 transition ${
                activeTab === 'chat'
                  ? 'bg-[#1877F2] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              aria-label="Messages & Community Lounge"
            >
              <MessageSquare className="h-4 w-4" />
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowNotifs((v) => !v);
                  if (!showNotifs && unreadCount > 0) markNotificationsRead();
                }}
                className="relative rounded-full bg-slate-100 p-2 text-slate-700 hover:bg-slate-200"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white shadow-xl border border-slate-200 p-3 z-50 space-y-2">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900">Notifications</span>
                    <button
                      type="button"
                      onClick={() => setShowNotifs(false)}
                      className="text-[11px] font-semibold text-[#1877F2]"
                    >
                      Close
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3 text-center">All caught up!</p>
                  ) : (
                    <div className="max-h-64 overflow-y-auto space-y-1.5">
                      {notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            setActiveTab(n.tab || 'feed');
                            setShowNotifs(false);
                          }}
                          className="w-full text-left rounded-xl p-2 hover:bg-slate-50 transition"
                        >
                          <p className="text-xs font-bold text-slate-800">{n.title}</p>
                          <p className="text-[11px] text-slate-600 line-clamp-2">{n.body}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {formatTimeAgo(n.createdAt)}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="hidden sm:flex items-center gap-2 rounded-full pl-1 pr-2.5 py-1 hover:bg-slate-100 transition"
            >
              <img
                src={currentUser.photoURL}
                alt={currentUser.fullName}
                className="h-7 w-7 rounded-full object-cover border border-slate-200"
              />
              <span className="text-xs font-bold text-slate-800 max-w-[110px] truncate">
                {currentUser.fullName.split(' ')[0]}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile expandable search bar */}
        {showMobileSearch && (
          <div className="md:hidden px-3 pb-2.5">
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search feed or alumni directory..."
              className="w-full rounded-xl bg-[#F0F2F5] px-3.5 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
            />
          </div>
        )}
      </header>

      {/* Main 3-Column Facebook-Style Responsive Layout */}
      <div className="mx-auto w-full max-w-7xl flex-1 px-3 sm:px-4 py-4 pb-24 lg:pb-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT SIDEBAR (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col gap-4 sticky top-[4.5rem]">
          {/* Profile Summary Card */}
          <div className="rounded-2xl bg-white shadow-xs border border-slate-200/80 overflow-hidden">
            <div className="h-14 bg-slate-200">
              <img src={currentUser.coverURL} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="px-4 pb-4">
              <div className="-mt-7 mb-2 flex items-end justify-between">
                <img
                  src={currentUser.photoURL}
                  alt={currentUser.fullName}
                  className="h-14 w-14 rounded-full border-3 border-white object-cover bg-white shadow-sm"
                />
                <RoleBadge role={currentUser.role} />
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="text-sm font-bold text-slate-900 hover:text-[#1877F2] text-left"
              >
                {currentUser.fullName}
              </button>
              <p className="text-xs text-slate-500 truncate">
                {currentUser.roleTitle || 'Alumni Member'}
                {currentUser.company ? ` • ${currentUser.company}` : ''}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Batch {currentUser.batch}</p>
              {currentUser.willingToMentor && (
                <div className="mt-2">
                  <MentorBadge willing />
                </div>
              )}
            </div>
          </div>

          {/* Primary Navigation */}
          <nav className="rounded-2xl bg-white p-2 shadow-xs border border-slate-200/80 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                    active
                      ? 'bg-blue-50 text-[#1877F2]'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Subtle 12px Gennur Watermark */}
          <div className="px-3 pt-1 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Mutual Alumni PWA</span>
            <Watermark />
          </div>
        </aside>

        {/* CENTER COLUMN */}
        <main className="lg:col-span-6 min-w-0 space-y-4">
          {activeTab === 'feed' && (
            <FeedView onSelectUser={setSelectedProfile} searchQuery={searchQuery} />
          )}
          {activeTab === 'directory' && (
            <DirectoryView
              onSelectUser={setSelectedProfile}
              onMessageUser={handleMessagePeer}
              globalSearch={searchQuery}
            />
          )}
          {activeTab === 'chat' && (
            <ChatView
              activePeer={activeDmPeer}
              setActivePeer={setActiveDmPeer}
              onSelectUser={setSelectedProfile}
            />
          )}
          {activeTab === 'jobs' && (
            <JobsView onSelectUser={setSelectedProfile} onMessageUser={handleMessagePeer} />
          )}
          {activeTab === 'events' && <EventsView onSelectUser={setSelectedProfile} />}
          {activeTab === 'profile' && <ProfileView />}

          {/* Mobile / Tablet Footer Watermark */}
          <div className="lg:hidden py-2 flex justify-center">
            <Watermark />
          </div>
        </main>

        {/* RIGHT SIDEBAR (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-3 flex-col gap-4 sticky top-[4.5rem]">
          {/* Pinned Admin Announcements */}
          <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Megaphone className="h-4 w-4 text-amber-600" />
                Pinned Announcements
              </h3>
            </div>
            {pinnedPosts.length === 0 ? (
              <p className="text-xs text-slate-400">No pinned notices right now.</p>
            ) : (
              <div className="space-y-2.5">
                {pinnedPosts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveTab('feed')}
                    className="w-full text-left rounded-xl bg-amber-50/80 border border-amber-200/80 p-3 hover:bg-amber-100/60 transition"
                  >
                    <p className="text-xs font-bold text-amber-950 line-clamp-1">
                      {p.authorName}
                    </p>
                    <p className="text-xs text-amber-900/90 line-clamp-3 mt-0.5">{p.content}</p>
                    <span className="text-[10px] text-amber-700/70 mt-1 block">
                      {formatTimeAgo(p.createdAt)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming Events */}
          <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#1877F2]" />
                Upcoming Events
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('events')}
                className="text-[11px] font-bold text-[#1877F2] hover:underline"
              >
                See all
              </button>
            </div>
            <div className="space-y-2.5">
              {upcomingEvents.map((ev) => {
                const dt = formatEventDate(ev.dateTime);
                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setActiveTab('events')}
                    className="w-full flex items-center gap-2.5 text-left rounded-xl p-2 hover:bg-slate-50 transition"
                  >
                    <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-200/70 flex flex-col items-center justify-center shrink-0">
                      <span className="text-[9px] font-bold text-[#1877F2] leading-none">
                        {dt.month}
                      </span>
                      <span className="text-sm font-black text-slate-900 leading-tight">
                        {dt.day}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{ev.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {ev.attendees?.length || 0} going • {ev.category}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Alumni */}
          <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Active Alumni
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('directory')}
                className="text-[11px] font-bold text-[#1877F2] hover:underline"
              >
                Directory
              </button>
            </div>
            <div className="space-y-2">
              {activeAlumni.map((alumnus) => (
                <div
                  key={alumnus.uid}
                  className="flex items-center justify-between gap-2 rounded-xl p-1.5 hover:bg-slate-50 transition"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProfile(alumnus)}
                    className="flex items-center gap-2.5 min-w-0 text-left"
                  >
                    <div className="relative shrink-0">
                      <img
                        src={alumnus.photoURL}
                        alt={alumnus.fullName}
                        className="h-8 w-8 rounded-full object-cover border border-slate-200"
                      />
                      {alumnus.online && (
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {alumnus.fullName}
                        </p>
                        {alumnus.willingToMentor && (
                          <Sparkles
                            title="Willing to Mentor"
                            className="h-3 w-3 text-emerald-600 shrink-0"
                          />
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 truncate">
                        {alumnus.company || alumnus.batch}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleMessagePeer(alumnus)}
                    title={`Message ${alumnus.fullName}`}
                    className="rounded-full p-1.5 text-slate-400 hover:bg-blue-50 hover:text-[#1877F2]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe">
        <div className="grid grid-cols-5 h-14">
          {MOBILE_BOTTOM_NAV.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition ${
                  active ? 'text-[#1877F2]' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Member Full Profile Modal */}
      {selectedProfile && (
        <ProfileModal
          user={selectedProfile}
          currentUserId={currentUser.uid}
          onClose={() => setSelectedProfile(null)}
          onMessage={handleMessagePeer}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 z-50 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl">
          {toast.message}
        </div>
      )}
    </div>
  );
}
