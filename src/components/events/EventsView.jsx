import React, { useMemo, useState } from 'react';
import {
  Calendar,
  MapPin,
  Video,
  Plus,
  Check,
  Users,
  X,
  Clock,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatEventDate } from '../../utils/formatters';

export default function EventsView({ onSelectUser }) {
  const { events, users, currentUser, createEvent, toggleEventRSVP } = useApp();

  const [categoryFilter, setCategoryFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [form, setForm] = useState({
    title: '',
    category: 'Reunion',
    dateTime: '',
    venue: '',
    isOnline: false,
    description: '',
  });

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => (!categoryFilter ? true : ev.category === categoryFilter));
  }, [events, categoryFilter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.dateTime || !form.venue.trim()) return;
    await createEvent(form);
    setForm({
      title: '',
      category: 'Reunion',
      dateTime: '',
      venue: '',
      isOnline: false,
      description: '',
    });
    setShowCreate(false);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Events & Reunions Calendar</h2>
            <p className="text-xs text-slate-500">
              Upcoming campus reunions, webinars, workshops, and alumni meetups.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1877F2] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#166FE5] shadow-2xs"
          >
            <Plus className="h-4 w-4" />
            Post Event
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-1.5">
          {['', 'Reunion', 'Webinar', 'Workshop', 'Meetup'].map((cat) => (
            <button
              key={cat || 'all'}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                categoryFilter === cat
                  ? 'bg-[#1877F2] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat || 'All Events'}
            </button>
          ))}
        </div>
      </div>

      {showCreate && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl bg-white p-5 shadow-sm border border-blue-200 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Create Alumni Event</h3>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Event Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Batch of 2020 Five-Year Reunion"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-[#1877F2] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
              >
                <option>Reunion</option>
                <option>Webinar</option>
                <option>Workshop</option>
                <option>Meetup</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Date & Time *</label>
              <input
                type="datetime-local"
                required
                value={form.dateTime}
                onChange={(e) => setForm({ ...form, dateTime: e.target.value })}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-[#1877F2] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Venue or Meeting Link *
              </label>
              <input
                type="text"
                required
                value={form.venue}
                onChange={(e) => setForm({ ...form, venue: e.target.value })}
                placeholder="Campus Auditorium or https://meet.google.com/..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-[#1877F2] focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isOnline}
                  onChange={(e) => setForm({ ...form, isOnline: e.target.checked })}
                  className="h-4 w-4 rounded accent-[#1877F2]"
                />
                This is an online / virtual event
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Description</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Agenda, speakers, dress code, or RSVP notes..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:bg-white focus:border-[#1877F2] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#1877F2] px-4 py-2 text-xs font-bold text-white hover:bg-[#166FE5]"
            >
              Publish Event
            </button>
          </div>
        </form>
      )}

      {/* Event Cards */}
      <div className="space-y-3.5">
        {filteredEvents.map((ev) => {
          const dateInfo = formatEventDate(ev.dateTime);
          const attendeeIds = ev.attendees || [];
          const isGoing = attendeeIds.includes(currentUser.uid);
          const attendeeUsers = attendeeIds
            .map((id) => users.find((u) => u.uid === id))
            .filter(Boolean);

          return (
            <div
              key={ev.id}
              className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80 flex flex-col sm:flex-row gap-4"
            >
              {/* Date Calendar Badge */}
              <div className="sm:w-20 shrink-0 flex sm:flex-col items-center justify-center gap-2 sm:gap-0 rounded-2xl bg-blue-50 border border-blue-200/80 py-2.5 px-4 text-center">
                <span className="text-[11px] font-extrabold tracking-wider text-[#1877F2]">
                  {dateInfo.month}
                </span>
                <span className="text-2xl font-black text-slate-900 leading-tight">
                  {dateInfo.day}
                </span>
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                      {ev.category}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{ev.title}</h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleEventRSVP(ev.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition shadow-2xs ${
                      isGoing
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-[#1877F2] text-white hover:bg-[#166FE5]'
                    }`}
                  >
                    {isGoing ? <Check className="h-3.5 w-3.5" /> : <Calendar className="h-3.5 w-3.5" />}
                    {isGoing ? 'Going' : 'RSVP / Going'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                    {dateInfo.full}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    {ev.isOnline ? (
                      <Video className="h-3.5 w-3.5 text-[#1877F2]" />
                    ) : (
                      <MapPin className="h-3.5 w-3.5 text-rose-500" />
                    )}
                    {ev.venue.startsWith('http') ? (
                      <a
                        href={ev.venue}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[#1877F2] hover:underline truncate max-w-xs"
                      >
                        {ev.venue}
                      </a>
                    ) : (
                      <span>{ev.venue}</span>
                    )}
                  </span>
                </div>

                <p className="text-sm text-slate-700">{ev.description}</p>

                {/* Live Attendee DPs */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="flex -space-x-2">
                      {attendeeUsers.slice(0, 6).map((att) => (
                        <button
                          key={att.uid}
                          type="button"
                          onClick={() => onSelectUser(att)}
                          title={att.fullName}
                          className="relative hover:z-10 transition-transform hover:scale-110"
                        >
                          <img
                            src={att.photoURL}
                            alt={att.fullName}
                            className="h-7 w-7 rounded-full border-2 border-white object-cover bg-white"
                          />
                        </button>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600">
                      <Users className="h-3.5 w-3.5 text-slate-400" />
                      {attendeeIds.length} Going
                    </span>
                  </div>

                  <span className="text-[11px] text-slate-400">Host: {ev.creatorName}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
