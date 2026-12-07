import React, { useState } from 'react';
import { Image, Pin, Send, Sparkles, Megaphone, X, Smile } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export default function PostComposer() {
  const { currentUser, createPost } = useApp();
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Thought');
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [posting, setPosting] = useState(false);

  const isAdmin = currentUser?.role === 'admin';
  const firstName = currentUser?.fullName?.split(' ')[0] || 'Alumnus';

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageDataUrl(reader.result);
      if (category === 'Thought') setCategory('Photo');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !imageDataUrl) return;
    setPosting(true);
    try {
      await createPost({
        content: content.trim() || 'Shared a photo update',
        category,
        imageDataUrl,
        isPinned,
      });
      setContent('');
      setImageDataUrl('');
      setCategory('Thought');
      setIsPinned(false);
    } finally {
      setPosting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80 space-y-3"
    >
      <div className="flex gap-3 items-start">
        <img
          src={currentUser.photoURL}
          alt={currentUser.fullName}
          className="h-10 w-10 rounded-full object-cover border border-slate-200 shrink-0"
        />
        <textarea
          rows={2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={`What's on your mind, ${firstName}? Share an update, milestone, or thought...`}
          className="w-full resize-none rounded-2xl bg-[#F0F2F5] px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
        />
      </div>

      {imageDataUrl && (
        <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
          <img src={imageDataUrl} alt="Attachment preview" className="max-h-72 w-full object-cover" />
          <button
            type="button"
            onClick={() => setImageDataUrl('')}
            className="absolute right-2.5 top-2.5 rounded-full bg-slate-900/70 p-1.5 text-white hover:bg-slate-900"
            aria-label="Remove image"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {isAdmin && (
        <label className="flex items-center justify-between rounded-xl bg-amber-50 border border-amber-200/90 px-3.5 py-2 cursor-pointer">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
            <Megaphone className="h-4 w-4 text-amber-600" />
            <span>Pin / Official Announcement (highlights at top of everyone&apos;s feed)</span>
          </div>
          <input
            type="checkbox"
            checked={isPinned}
            onChange={(e) => setIsPinned(e.target.checked)}
            className="h-4 w-4 rounded accent-amber-600"
          />
        </label>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition">
            <Image className="h-4 w-4 text-emerald-600" />
            Photo
            <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
          </label>

          <button
            type="button"
            onClick={() => setCategory(category === 'Achievement' ? 'Thought' : 'Achievement')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              category === 'Achievement'
                ? 'bg-amber-100 text-amber-800'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="h-4 w-4 text-amber-500" />
            Achievement
          </button>

          <button
            type="button"
            onClick={() => setCategory('Thought')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              category === 'Thought' && !isPinned
                ? 'bg-blue-50 text-[#1877F2]'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Smile className="h-4 w-4 text-[#1877F2]" />
            Thought
          </button>
        </div>

        <button
          type="submit"
          disabled={posting || (!content.trim() && !imageDataUrl)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1877F2] px-4 py-2 text-xs font-bold text-white hover:bg-[#166FE5] disabled:opacity-50 transition shadow-2xs"
        >
          {isPinned ? <Pin className="h-3.5 w-3.5" /> : <Send className="h-3.5 w-3.5" />}
          {posting ? 'Publishing...' : isPinned ? 'Publish Notice' : 'Post Update'}
        </button>
      </div>
    </form>
  );
}
