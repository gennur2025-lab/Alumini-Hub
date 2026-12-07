import React, { useMemo, useState } from 'react';
import { Radio } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import PostComposer from './PostComposer';
import PostCard from './PostCard';

export default function FeedView({ onSelectUser, searchQuery = '' }) {
  const { posts } = useApp();
  const [filter, setFilter] = useState('all');

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...posts]
      .sort((a, b) => {
        if (Boolean(a.isPinned) !== Boolean(b.isPinned)) {
          return a.isPinned ? -1 : 1;
        }
        return new Date(b.createdAt) - new Date(a.createdAt);
      })
      .filter((p) => {
        if (filter === 'pinned' && !p.isPinned) return false;
        if (filter === 'achievement' && p.category !== 'Achievement') return false;
        if (filter === 'photo' && !p.imageURL) return false;
        if (q) {
          const match =
            p.content.toLowerCase().includes(q) ||
            p.authorName.toLowerCase().includes(q) ||
            (p.authorTitle || '').toLowerCase().includes(q);
          if (!match) return false;
        }
        return true;
      });
  }, [posts, filter, searchQuery]);

  return (
    <div className="space-y-4">
      <PostComposer />

      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All Updates' },
            { id: 'pinned', label: 'Pinned Notices' },
            { id: 'achievement', label: 'Achievements' },
            { id: 'photo', label: 'Photos' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === tab.id
                  ? 'bg-[#1877F2] text-white shadow-2xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2.5 py-1">
          <Radio className="h-3 w-3 animate-pulse" />
          Live Global Feed
        </span>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="rounded-2xl bg-white p-8 text-center border border-slate-200/80 text-sm text-slate-500">
          No posts match this filter yet. Be the first to share an update!
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} onSelectUser={onSelectUser} />
          ))}
        </div>
      )}
    </div>
  );
}
