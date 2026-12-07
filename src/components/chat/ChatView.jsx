import React, { useEffect, useRef, useState } from 'react';
import { Send, Users, MessageCircle, Search, ArrowLeft } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatTimeAgo } from '../../utils/formatters';
import { RoleBadge } from '../common/UserBadges';

export default function ChatView({ activePeer, setActivePeer, onSelectUser }) {
  const {
    currentUser,
    users,
    loungeMessages,
    dmThreads,
    sendLoungeMessage,
    sendDirectMessage,
    getThreadId,
  } = useApp();

  const [subTab, setSubTab] = useState(activePeer ? 'dm' : 'lounge');
  const [loungeInput, setLoungeInput] = useState('');
  const [dmInput, setDmInput] = useState('');
  const [peerSearch, setPeerSearch] = useState('');

  const bottomRef = useRef(null);

  useEffect(() => {
    if (activePeer) {
      setSubTab('dm');
    }
  }, [activePeer]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [loungeMessages.length, subTab, activePeer, dmThreads]);

  const peers = users.filter((u) => u.uid !== currentUser.uid);
  const filteredPeers = peers.filter(
    (p) =>
      p.fullName.toLowerCase().includes(peerSearch.toLowerCase()) ||
      (p.company || '').toLowerCase().includes(peerSearch.toLowerCase()) ||
      (p.batch || '').toLowerCase().includes(peerSearch.toLowerCase())
  );

  const onlineCount = users.filter((u) => u.online).length;

  const activeThreadId = activePeer ? getThreadId(currentUser.uid, activePeer.uid) : null;
  const activeThread = activeThreadId ? dmThreads[activeThreadId] : null;
  const dmMessages = activeThread?.messages || [];

  const handleSendLounge = async (e) => {
    e.preventDefault();
    if (!loungeInput.trim()) return;
    await sendLoungeMessage(loungeInput);
    setLoungeInput('');
  };

  const handleSendDM = async (e) => {
    e.preventDefault();
    if (!activePeer || !dmInput.trim()) return;
    await sendDirectMessage(activePeer.uid, dmInput);
    setDmInput('');
  };

  return (
    <div className="rounded-2xl bg-white shadow-xs border border-slate-200/80 overflow-hidden flex flex-col h-[calc(100vh-12rem)] min-h-[520px]">
      {/* Header Switcher */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 bg-slate-50/70">
        <div className="flex gap-1.5 rounded-xl bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setSubTab('lounge')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              subTab === 'lounge' ? 'bg-white text-[#1877F2] shadow-2xs' : 'text-slate-600'
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Community Lounge
          </button>
          <button
            type="button"
            onClick={() => setSubTab('dm')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              subTab === 'dm' ? 'bg-white text-[#1877F2] shadow-2xs' : 'text-slate-600'
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Direct Messages
          </button>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          {onlineCount} online
        </span>
      </div>

      {subTab === 'lounge' ? (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F8FAFC]">
            {loungeMessages.map((msg) => {
              const isMe = msg.senderId === currentUser.uid;
              const sender = users.find((u) => u.uid === msg.senderId);
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2.5 ${isMe ? 'flex-row-reverse' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => sender && onSelectUser(sender)}
                    className="shrink-0"
                  >
                    <img
                      src={sender?.photoURL || msg.senderDP}
                      alt={msg.senderName}
                      className="h-8 w-8 rounded-full object-cover border border-slate-200"
                    />
                  </button>
                  <div className={`max-w-[78%] space-y-0.5 ${isMe ? 'items-end flex flex-col' : ''}`}>
                    <div className="flex items-center gap-1.5 px-1">
                      <button
                        type="button"
                        onClick={() => sender && onSelectUser(sender)}
                        className="text-[11px] font-bold text-slate-700 hover:underline"
                      >
                        {isMe ? 'You' : sender?.fullName || msg.senderName}
                      </button>
                      <RoleBadge role={msg.senderRole} />
                      <span className="text-[10px] text-slate-400">
                        {msg.senderBatch} • {formatTimeAgo(msg.createdAt)}
                      </span>
                    </div>
                    <div
                      className={`rounded-2xl px-3.5 py-2 text-sm shadow-2xs ${
                        isMe
                          ? 'bg-[#1877F2] text-white rounded-br-sm'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSendLounge}
            className="border-t border-slate-100 bg-white p-3 flex items-center gap-2"
          >
            <input
              type="text"
              value={loungeInput}
              onChange={(e) => setLoungeInput(e.target.value)}
              placeholder="Broadcast a quick thought to everyone in the Lounge..."
              className="flex-1 rounded-full bg-[#F0F2F5] px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
            />
            <button
              type="submit"
              disabled={!loungeInput.trim()}
              className="rounded-full bg-[#1877F2] p-2.5 text-white hover:bg-[#166FE5] disabled:opacity-40 transition"
              aria-label="Send lounge message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </>
      ) : (
        <div className="flex-1 flex min-h-0">
          {/* Peers Sidebar */}
          <div
            className={`w-full sm:w-64 border-r border-slate-100 flex flex-col bg-white ${
              activePeer ? 'hidden sm:flex' : 'flex'
            }`}
          >
            <div className="p-2.5 border-b border-slate-100">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={peerSearch}
                  onChange={(e) => setPeerSearch(e.target.value)}
                  placeholder="Find alumnus to message..."
                  className="w-full rounded-xl bg-slate-100 pl-8 pr-3 py-1.5 text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1877F2]"
                />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
              {filteredPeers.map((peer) => {
                const tid = getThreadId(currentUser.uid, peer.uid);
                const thread = dmThreads[tid];
                const isSelected = activePeer?.uid === peer.uid;
                return (
                  <button
                    key={peer.uid}
                    type="button"
                    onClick={() => setActivePeer(peer)}
                    className={`w-full flex items-center gap-2.5 p-3 text-left hover:bg-slate-50 transition ${
                      isSelected ? 'bg-blue-50/80' : ''
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img
                        src={peer.photoURL}
                        alt={peer.fullName}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                      {peer.online && (
                        <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{peer.fullName}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {thread?.lastMessage || `${peer.batch} • ${peer.company || peer.department}`}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active DM Thread */}
          <div
            className={`flex-1 flex flex-col bg-[#F8FAFC] ${
              !activePeer ? 'hidden sm:flex' : 'flex'
            }`}
          >
            {activePeer ? (
              <>
                <div className="flex items-center gap-2.5 border-b border-slate-100 bg-white px-4 py-2.5">
                  <button
                    type="button"
                    onClick={() => setActivePeer(null)}
                    className="sm:hidden rounded-lg p-1.5 text-slate-600 hover:bg-slate-100"
                    aria-label="Back to conversations"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectUser(activePeer)}
                    className="flex items-center gap-2.5 text-left hover:opacity-85"
                  >
                    <img
                      src={activePeer.photoURL}
                      alt={activePeer.fullName}
                      className="h-9 w-9 rounded-full object-cover"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{activePeer.fullName}</p>
                      <p className="text-[11px] text-slate-500">
                        {activePeer.roleTitle} {activePeer.company ? `• ${activePeer.company}` : ''}
                      </p>
                    </div>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
                  {dmMessages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-xs text-slate-400 px-6">
                      <MessageCircle className="h-8 w-8 mb-2 text-slate-300" />
                      Say hello to {activePeer.fullName}! Your messages update in real time.
                    </div>
                  ) : (
                    dmMessages.map((m) => {
                      const isMe = m.senderId === currentUser.uid;
                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[78%] rounded-2xl px-3.5 py-2 text-sm shadow-2xs ${
                              isMe
                                ? 'bg-[#1877F2] text-white rounded-br-sm'
                                : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-sm'
                            }`}
                          >
                            {m.text}
                          </div>
                          <span className="text-[10px] text-slate-400 mt-0.5 px-1">
                            {formatTimeAgo(m.createdAt)}
                          </span>
                        </div>
                      );
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                <form
                  onSubmit={handleSendDM}
                  className="border-t border-slate-100 bg-white p-3 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={dmInput}
                    onChange={(e) => setDmInput(e.target.value)}
                    placeholder={`Message ${activePeer.fullName}...`}
                    className="flex-1 rounded-full bg-[#F0F2F5] px-4 py-2 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1877F2]/30"
                  />
                  <button
                    type="submit"
                    disabled={!dmInput.trim()}
                    className="rounded-full bg-[#1877F2] p-2.5 text-white hover:bg-[#166FE5] disabled:opacity-40 transition"
                    aria-label="Send direct message"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400 text-sm">
                <MessageCircle className="h-10 w-10 mb-2 text-slate-300" />
                Select any alumnus on the left to start a private 1-on-1 conversation.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
