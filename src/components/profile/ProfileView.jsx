import React, { useState } from 'react';
import {
  Camera,
  Save,
  Sparkles,
  LogOut,
  Download,
  RotateCcw,
  Plus,
  X,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import ImageCropModal from '../common/ImageCropModal';
import { RoleBadge, MentorBadge } from '../common/UserBadges';

export default function ProfileView() {
  const {
    currentUser,
    updateProfile,
    uploadMedia,
    logout,
    isFirebaseConfigured,
    resetDemoData,
    showToast,
  } = useApp();
  const { canInstallNatively, isInstalled, isIOS, promptInstall } = usePWAInstall();

  const [cropConfig, setCropConfig] = useState(null); // { file, type: 'dp' | 'cover' }
  const [saving, setSaving] = useState(false);
  const [topicInput, setTopicInput] = useState('');

  const [form, setForm] = useState({
    fullName: currentUser.fullName || '',
    batch: currentUser.batch || '',
    department: currentUser.department || '',
    roleTitle: currentUser.roleTitle || '',
    company: currentUser.company || '',
    city: currentUser.city || '',
    phone: currentUser.phone || '',
    bio: currentUser.bio || '',
    willingToMentor: Boolean(currentUser.willingToMentor),
    mentorshipTopics: currentUser.mentorshipTopics || [],
  });

  const handleFilePick = (e, type) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCropConfig({ file, type });
    e.target.value = '';
  };

  const handleCroppedConfirm = async (dataUrl) => {
    const targetType = cropConfig.type;
    setCropConfig(null);
    try {
      const url = await uploadMedia(dataUrl, targetType === 'dp' ? 'avatars' : 'covers');
      await updateProfile(targetType === 'dp' ? { photoURL: url } : { coverURL: url });
    } catch {
      showToast('Failed to update image', 'error');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(form);
    } finally {
      setSaving(false);
    }
  };

  const addTopic = () => {
    const clean = topicInput.trim();
    if (!clean || form.mentorshipTopics.includes(clean)) return;
    setForm({ ...form, mentorshipTopics: [...form.mentorshipTopics, clean] });
    setTopicInput('');
  };

  const removeTopic = (topic) => {
    setForm({
      ...form,
      mentorshipTopics: form.mentorshipTopics.filter((t) => t !== topic),
    });
  };

  return (
    <div className="space-y-4">
      {/* Cover + DP Card */}
      <div className="rounded-2xl bg-white shadow-xs border border-slate-200/80 overflow-hidden">
        <div className="relative h-40 sm:h-48 bg-slate-200">
          <img
            src={currentUser.coverURL}
            alt="Cover banner"
            className="h-full w-full object-cover"
          />
          <label className="absolute right-3 bottom-3 cursor-pointer inline-flex items-center gap-1.5 rounded-xl bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-900/85 backdrop-blur-xs">
            <Camera className="h-3.5 w-3.5" />
            Change Cover
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFilePick(e, 'cover')}
            />
          </label>
        </div>

        <div className="px-5 pb-5">
          <div className="relative -mt-14 mb-3 flex flex-wrap items-end justify-between gap-3">
            <div className="relative">
              <img
                src={currentUser.photoURL}
                alt={currentUser.fullName}
                className="h-28 w-28 rounded-full border-4 border-white object-cover shadow-md bg-white"
              />
              <label
                title="Upload & crop DP"
                className="absolute bottom-1 right-1 cursor-pointer rounded-full bg-[#1877F2] p-2 text-white shadow-md hover:bg-[#166FE5] border-2 border-white"
              >
                <Camera className="h-4 w-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFilePick(e, 'dp')}
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              {canInstallNatively && (
                <button
                  type="button"
                  onClick={promptInstall}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-[#1877F2] hover:bg-blue-100"
                >
                  <Download className="h-4 w-4" /> Install PWA App
                </button>
              )}
              {!isFirebaseConfigured && (
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Demo
                </button>
              )}
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-slate-900">{currentUser.fullName}</h2>
            <RoleBadge role={currentUser.role} />
            <MentorBadge willing={form.willingToMentor} />
          </div>
          <p className="text-sm text-slate-500">
            Batch {currentUser.batch} • {currentUser.department}
          </p>

          {isIOS && !isInstalled && (
            <div className="mt-3 rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-2.5 text-xs text-blue-900">
              <strong>Install on iPhone/iPad:</strong> Tap the Safari <strong>Share</strong> icon and choose <strong>Add to Home Screen</strong>.
            </div>
          )}
        </div>
      </div>

      {/* Edit Details Form */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl bg-white p-5 shadow-xs border border-slate-200/80 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900">Profile Details & Mentorship</h3>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1877F2] px-4 py-2 text-xs font-bold text-white hover:bg-[#166FE5] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" /> {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Mentorship Connect Toggle */}
        <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Sparkles className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-emerald-950">Willing to Mentor Badge</p>
                <p className="text-xs text-emerald-800/80">
                  Highlight your profile so students and recent grads can reach out for career guidance.
                </p>
              </div>
            </div>
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                checked={form.willingToMentor}
                onChange={(e) => setForm({ ...form, willingToMentor: e.target.checked })}
                className="peer sr-only"
              />
              <div className="h-6 w-11 rounded-full bg-slate-300 peer-checked:bg-emerald-600 transition after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-5" />
            </label>
          </div>

          {form.willingToMentor && (
            <div className="pt-1">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addTopic();
                    }
                  }}
                  placeholder="Add topic (e.g. Resume Review, System Design)"
                  className="flex-1 rounded-xl border border-emerald-200 bg-white px-3 py-1.5 text-xs focus:border-emerald-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={addTopic}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <Plus className="h-3.5 w-3.5" /> Add
                </button>
              </div>
              {form.mentorshipTopics.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {form.mentorshipTopics.map((topic) => (
                    <span
                      key={topic}
                      className="inline-flex items-center gap-1 rounded-lg bg-white border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800"
                    >
                      {topic}
                      <button type="button" onClick={() => removeTopic(topic)}>
                        <X className="h-3 w-3 text-emerald-600 hover:text-rose-600" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Graduation Batch</label>
            <input
              type="text"
              required
              value={form.batch}
              onChange={(e) => setForm({ ...form, batch: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Department / Course</label>
            <input
              type="text"
              required
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Current Role</label>
            <input
              type="text"
              value={form.roleTitle}
              onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Company</label>
            <input
              type="text"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Phone (Optional)</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-600 mb-1">Short Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell batchmates about what you are working on..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:border-[#1877F2] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </form>

      {cropConfig && (
        <ImageCropModal
          file={cropConfig.file}
          aspect={cropConfig.type === 'dp' ? 1 : 2.8}
          circular={cropConfig.type === 'dp'}
          title={cropConfig.type === 'dp' ? 'Crop Display Picture (DP)' : 'Crop Cover Banner'}
          onCancel={() => setCropConfig(null)}
          onConfirm={handleCroppedConfirm}
        />
      )}
    </div>
  );
}
