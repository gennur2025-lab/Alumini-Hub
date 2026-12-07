import React, { useState } from 'react';
import {
  ThumbsUp,
  PartyPopper,
  MessageCircle,
  Share2,
  Pin,
  Trash2,
  Megaphone,
  Reply,
  Send,
  CornerDownRight,
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatTimeAgo } from '../../utils/formatters';
import { RoleBadge, MentorBadge } from '../common/UserBadges';

export default function PostCard({ post, onSelectUser }) {
  const { currentUser, users, toggleReaction, addComment, togglePostPin, deletePost, showToast } =
    useApp();

  const [showComments, setShowComments] = useState((post.comments?.length || 0) > 0);
  const [commentText, setCommentText] = useState('');
  const [replyingTo, setReplyingTo] = useState(null); // commentId
  const [replyText, setReplyText] = useState('');

  const authorProfile = users.find((u) => u.uid === post.authorId);
  const likes = post.likes || [];
  const celebrates = post.celebrates || [];
  const hasLiked = likes.includes(currentUser.uid);
  const hasCelebrated = celebrates.includes(currentUser.uid);
  const comments = post.comments || [];

  const isAdmin = currentUser.role === 'admin';
  const canDelete = isAdmin || post.authorId === currentUser.uid;

  const topLevelComments = comments.filter((c) => !c.parentId);
  const getReplies = (parentId) => comments.filter((c) => c.parentId === parentId);

  const handleOpenAuthor = (uid) => {
    const found = users.find((u) => u.uid === uid);
    if (found && onSelectUser) onSelectUser(found);
  };

  const handleShare = async () => {
    const base = import.meta.env.BASE_URL || '/';
    const url = `${window.location.origin}${base}#post-${post.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${post.authorName} on AlumniHub`,
          text: post.content.slice(0, 120),
          url,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast('Post link copied to clipboard!', 'success');
    } catch {
      showToast('Share link ready: ' + url, 'info');
    }
  };

  const handleTopComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await addComment(post.id, commentText, null);
    setCommentText('');
    setShowComments(true);
  };

  const handleReplySubmit = async (e, parentId) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    await addComment(post.id, replyText, parentId);
    setReplyText('');
    setReplyingTo(null);
  };

  return (
    <article
      id={`post-${post.id}`}
      className={`rounded-2xl bg-white shadow-xs border overflow-hidden transition ${
        post.isPinned
          ? 'border-amber-300 ring-1 ring-amber-200/80'
          : 'border-slate-200/80'
      }`}
    >
      {/* Official Pinned Announcement Header */}
      {post.isPinned && (
        <div className="flex items-center justify-between bg-gradient-to-r from-amber-50 to-orange-50 px-4 py-2 border-b border-amber-200/70">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800">
            <Megaphone className="h-3.5 w-3.5 text-amber-600" />
            Official Pinned Announcement
          </span>
          <span className="text-[11px] font-semibold text-amber-700/80">Priority Notice</span>
        </div>
      )}

      <div className="p-4 space-y-3">
        {/* Author Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => handleOpenAuthor(post.authorId)}
              className="shrink-0 focus:outline-none"
            >
              <img
                src={authorProfile?.photoURL || post.authorDP}
                alt={post.authorName}
                className="h-11 w-11 rounded-full object-cover border border-slate-200 hover:ring-2 hover:ring-[#1877F2]/40 transition"
              />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleOpenAuthor(post.authorId)}
                  className="text-sm font-bold text-slate-900 hover:text-[#1877F2] hover:underline truncate"
                >
                  {authorProfile?.fullName || post.authorName}
                </button>
                <RoleBadge role={post.authorRole} />
                <MentorBadge willing={authorProfile?.willingToMentor} />
              </div>
              <p className="text-xs text-slate-500 truncate">
                Batch {post.authorBatch} • {post.authorTitle || 'Alumni Member'} •{' '}
                {formatTimeAgo(post.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {post.category && post.category !== 'Thought' && !post.isPinned && (
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1877F2]">
                {post.category}
              </span>
            )}
            {isAdmin && (
              <button
                type="button"
                onClick={() => togglePostPin(post.id, post.isPinned)}
                title={post.isPinned ? 'Unpin announcement' : 'Pin as official announcement'}
                className={`rounded-lg p-1.5 transition ${
                  post.isPinned
                    ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                    : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                }`}
              >
                <Pin className="h-4 w-4" />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => deletePost(post.id)}
                title="Delete post"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Body Content */}
        <p className="text-sm text-slate-800 whitespace-pre-line leading-relaxed">{post.content}</p>

        {post.imageURL && (
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            <img src={post.imageURL} alt="Post media" className="max-h-96 w-full object-cover" />
          </div>
        )}

        {/* Counts Bar */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <div className="flex items-center gap-3">
            {likes.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#1877F2] text-white">
                  <ThumbsUp className="h-2.5 w-2.5" />
                </span>
                {likes.length}
              </span>
            )}
            {celebrates.length > 0 && (
              <span className="inline-flex items-center gap-1">
                <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-white">
                  <PartyPopper className="h-2.5 w-2.5" />
                </span>
                {celebrates.length}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            className="hover:underline"
          >
            {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-4 gap-1 border-t border-slate-100 pt-2">
          <button
            type="button"
            onClick={() => toggleReaction(post.id, 'like')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
              hasLiked
                ? 'bg-blue-50 text-[#1877F2]'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
            <span>Like</span>
          </button>

          <button
            type="button"
            onClick={() => toggleReaction(post.id, 'celebrate')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
              hasCelebrated
                ? 'bg-amber-50 text-amber-600'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <PartyPopper className="h-4 w-4" />
            <span>Celebrate</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((v) => !v)}
            className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Comment</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
          >
            <Share2 className="h-4 w-4" />
            <span>Share</span>
          </button>
        </div>

        {/* Threaded Comments Section */}
        {showComments && (
          <div className="border-t border-slate-100 pt-3 space-y-3">
            <form onSubmit={handleTopComment} className="flex items-center gap-2">
              <img
                src={currentUser.photoURL}
                alt={currentUser.fullName}
                className="h-8 w-8 rounded-full object-cover shrink-0"
              />
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 rounded-full bg-[#F0F2F5] px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
              />
              <button
                type="submit"
                disabled={!commentText.trim()}
                className="rounded-full bg-[#1877F2] p-2 text-white hover:bg-[#166FE5] disabled:opacity-40"
                aria-label="Send comment"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>

            <div className="space-y-2.5">
              {topLevelComments.map((c) => {
                const replies = getReplies(c.id);
                const cUser = users.find((u) => u.uid === c.authorId);
                return (
                  <div key={c.id} className="space-y-2">
                    <div className="flex items-start gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenAuthor(c.authorId)}
                        className="shrink-0"
                      >
                        <img
                          src={cUser?.photoURL || c.authorDP}
                          alt={c.authorName}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="inline-block max-w-full rounded-2xl bg-[#F0F2F5] px-3.5 py-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenAuthor(c.authorId)}
                              className="text-xs font-bold text-slate-900 hover:underline"
                            >
                              {cUser?.fullName || c.authorName}
                            </button>
                            <RoleBadge role={c.authorRole} />
                          </div>
                          <p className="text-xs text-slate-800 mt-0.5 break-words">{c.text}</p>
                        </div>
                        <div className="flex items-center gap-3 px-2 mt-1 text-[11px] text-slate-500">
                          <span>{formatTimeAgo(c.createdAt)}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setReplyingTo(replyingTo === c.id ? null : c.id);
                              setReplyText('');
                            }}
                            className="font-semibold hover:text-[#1877F2] inline-flex items-center gap-1"
                          >
                            <Reply className="h-3 w-3" /> Reply
                          </button>
                        </div>

                        {/* Threaded Replies */}
                        {replies.length > 0 && (
                          <div className="mt-2 space-y-2 pl-3 border-l-2 border-slate-200">
                            {replies.map((r) => {
                              const rUser = users.find((u) => u.uid === r.authorId);
                              return (
                                <div key={r.id} className="flex items-start gap-2">
                                  <CornerDownRight className="h-3.5 w-3.5 text-slate-400 mt-2 shrink-0" />
                                  <button
                                    type="button"
                                    onClick={() => handleOpenAuthor(r.authorId)}
                                    className="shrink-0"
                                  >
                                    <img
                                      src={rUser?.photoURL || r.authorDP}
                                      alt={r.authorName}
                                      className="h-7 w-7 rounded-full object-cover"
                                    />
                                  </button>
                                  <div className="flex-1 min-w-0">
                                    <div className="inline-block max-w-full rounded-2xl bg-slate-100 px-3 py-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleOpenAuthor(r.authorId)}
                                        className="text-xs font-bold text-slate-900 hover:underline"
                                      >
                                        {rUser?.fullName || r.authorName}
                                      </button>
                                      <p className="text-xs text-slate-800 mt-0.5">{r.text}</p>
                                    </div>
                                    <p className="px-2 mt-0.5 text-[10px] text-slate-400">
                                      {formatTimeAgo(r.createdAt)}
                                    </p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {replyingTo === c.id && (
                          <form
                            onSubmit={(e) => handleReplySubmit(e, c.id)}
                            className="mt-2 flex items-center gap-2 pl-3"
                          >
                            <input
                              type="text"
                              autoFocus
                              value={replyText}
                              onChange={(e) => setReplyText(e.target.value)}
                              placeholder={`Reply to ${c.authorName}...`}
                              className="flex-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
                            />
                            <button
                              type="submit"
                              disabled={!replyText.trim()}
                              className="rounded-full bg-[#1877F2] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#166FE5] disabled:opacity-40"
                            >
                              Reply
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
