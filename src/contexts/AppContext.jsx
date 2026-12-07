import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  doc,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  where,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { ref, uploadString, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, googleProvider, db, storage, isFirebaseConfigured } from '../firebaseConfig';
import {
  DEMO_USERS,
  DEMO_POSTS,
  DEMO_JOBS,
  DEMO_EVENTS,
  DEMO_LOUNGE_MESSAGES,
  DEMO_DM_THREADS,
  DEMO_NOTIFICATIONS,
} from '../data/demoData';
import { makeAvatarSVG, makeCoverSVG, getInitials } from '../utils/formatters';

const AppContext = createContext(null);
const DEMO_STORAGE_KEY = 'alumnihub_demo_state_v1';
const DEMO_SESSION_UID_KEY = 'alumnihub_demo_uid_v1';

function loadInitialDemoState() {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.posts)) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    users: DEMO_USERS,
    posts: DEMO_POSTS,
    jobs: DEMO_JOBS,
    events: DEMO_EVENTS,
    loungeMessages: DEMO_LOUNGE_MESSAGES,
    dmThreads: DEMO_DM_THREADS,
    notifications: DEMO_NOTIFICATIONS,
  };
}

function getThreadId(uidA, uidB) {
  return [uidA, uidB].sort().join('_');
}

export function AppProvider({ children }) {
  const [demoState, setDemoState] = useState(loadInitialDemoState);
  const [currentUserId, setCurrentUserId] = useState(() => {
    if (isFirebaseConfigured) return null;
    return localStorage.getItem(DEMO_SESSION_UID_KEY) || null;
  });

  // Live Firebase states
  const [fbUsers, setFbUsers] = useState([]);
  const [fbPosts, setFbPosts] = useState([]);
  const [fbCommentsByPost, setFbCommentsByPost] = useState({});
  const [fbJobs, setFbJobs] = useState([]);
  const [fbEvents, setFbEvents] = useState([]);
  const [fbLoungeMessages, setFbLoungeMessages] = useState([]);
  const [fbDmThreads, setFbDmThreads] = useState({});
  const [fbNotifications, setFbNotifications] = useState([]);
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [pendingAuthUser, setPendingAuthUser] = useState(null);
  const [toast, setToast] = useState(null);

  const channelRef = useRef(null);

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3400);
  }, []);

  // BroadcastChannel for cross-tab real-time sync in Demo Mode
  useEffect(() => {
    if (isFirebaseConfigured) return;
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('alumnihub_demo_sync');
      channelRef.current = ch;
      ch.onmessage = (e) => {
        if (e.data && e.data.type === 'SYNC_STATE' && e.data.payload) {
          setDemoState(e.data.payload);
        }
      };
      return () => ch.close();
    }
  }, []);

  const commitDemoState = useCallback((updater) => {
    setDemoState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(next));
        channelRef.current?.postMessage({ type: 'SYNC_STATE', payload: next });
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, []);

  // Firebase Auth & Firestore listeners
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) return;

    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUserId(user.uid);
        setPendingAuthUser(user);
      } else {
        setCurrentUserId(null);
        setPendingAuthUser(null);
        setNeedsOnboarding(false);
      }
      setAuthLoading(false);
    });

    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !currentUserId) return;

    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      const list = snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
      setFbUsers(list);
      const me = list.find((u) => u.uid === currentUserId);
      setNeedsOnboarding(!me);
    });

    const unsubPosts = onSnapshot(
      query(collection(db, 'posts'), orderBy('createdAt', 'desc')),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setFbPosts(list);
      }
    );

    const unsubJobs = onSnapshot(
      query(collection(db, 'jobs'), orderBy('createdAt', 'desc')),
      (snap) => {
        setFbJobs(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubEvents = onSnapshot(
      query(collection(db, 'events'), orderBy('dateTime', 'asc')),
      (snap) => {
        setFbEvents(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubLounge = onSnapshot(
      query(collection(db, 'loungeMessages'), orderBy('createdAt', 'asc')),
      (snap) => {
        setFbLoungeMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
    );

    const unsubDms = onSnapshot(
      query(
        collection(db, 'dmThreads'),
        where('participants', 'array-contains', currentUserId)
      ),
      (snap) => {
        const map = {};
        snap.docs.forEach((d) => {
          map[d.id] = { id: d.id, ...d.data() };
        });
        setFbDmThreads(map);
      }
    );

    return () => {
      unsubUsers();
      unsubPosts();
      unsubJobs();
      unsubEvents();
      unsubLounge();
      unsubDms();
    };
  }, [currentUserId]);

  // Listen to comments subcollections for active Firebase posts
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !currentUserId || fbPosts.length === 0) return;
    const unsubs = fbPosts.map((p) =>
      onSnapshot(
        query(collection(db, 'posts', p.id, 'comments'), orderBy('createdAt', 'asc')),
        (snap) => {
          const comments = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setFbCommentsByPost((prev) => ({ ...prev, [p.id]: comments }));
        }
      )
    );
    return () => unsubs.forEach((u) => u());
  }, [currentUserId, fbPosts]);

  // Active dataset (Firebase vs Demo)
  const users = isFirebaseConfigured ? fbUsers : demoState.users;
  const posts = isFirebaseConfigured
    ? fbPosts.map((p) => ({ ...p, comments: fbCommentsByPost[p.id] || [] }))
    : demoState.posts;
  const jobs = isFirebaseConfigured ? fbJobs : demoState.jobs;
  const events = isFirebaseConfigured ? fbEvents : demoState.events;
  const loungeMessages = isFirebaseConfigured ? fbLoungeMessages : demoState.loungeMessages;
  const dmThreads = isFirebaseConfigured ? fbDmThreads : demoState.dmThreads;
  const notifications = isFirebaseConfigured ? fbNotifications : demoState.notifications;

  const currentUser = users.find((u) => u.uid === currentUserId) || null;

  // Upload media helper (Firebase Storage or local DataURL in Demo)
  const uploadMedia = useCallback(
    async (fileOrDataUrl, folder = 'uploads') => {
      if (!fileOrDataUrl) return '';
      if (!isFirebaseConfigured || !storage) {
        if (typeof fileOrDataUrl === 'string') return fileOrDataUrl;
        return await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(fileOrDataUrl);
        });
      }
      const path = `${folder}/${currentUserId || 'anon'}_${Date.now()}`;
      const storageRef = ref(storage, path);
      if (typeof fileOrDataUrl === 'string' && fileOrDataUrl.startsWith('data:')) {
        await uploadString(storageRef, fileOrDataUrl, 'data_url');
      } else {
        await uploadBytes(storageRef, fileOrDataUrl);
      }
      return await getDownloadURL(storageRef);
    },
    [currentUserId]
  );

  // Auth actions
  const loginWithEmail = async (email, password) => {
    if (isFirebaseConfigured && auth) {
      await signInWithEmailAndPassword(auth, email, password);
      showToast('Signed in successfully!', 'success');
      return;
    }
    const found = demoState.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!found) {
      throw new Error('No demo account found with that email. Try registering or use Quick Demo Sign-In.');
    }
    localStorage.setItem(DEMO_SESSION_UID_KEY, found.uid);
    setCurrentUserId(found.uid);
    showToast(`Welcome back, ${found.fullName}!`, 'success');
  };

  const loginWithGoogle = async () => {
    if (isFirebaseConfigured && auth && googleProvider) {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in with Google!', 'success');
      return;
    }
    // Demo Google sign-in defaults to Arjun Mehta
    const fallbackUid = 'alumni-arjun';
    localStorage.setItem(DEMO_SESSION_UID_KEY, fallbackUid);
    setCurrentUserId(fallbackUid);
    showToast('Signed in with Google (Demo Mode)!', 'success');
  };

  const quickDemoLogin = (uid) => {
    localStorage.setItem(DEMO_SESSION_UID_KEY, uid);
    setCurrentUserId(uid);
    const user = demoState.users.find((u) => u.uid === uid);
    showToast(`Signed in as ${user?.fullName || 'Demo User'}`, 'success');
  };

  const registerUser = async (form) => {
    const initials = getInitials(form.fullName);
    const defaultDP = form.photoURL || makeAvatarSVG(initials, '#1877F2', '#0E5FD8');
    const defaultCover = makeCoverSVG('#1E3A8A', '#2563EB', '#38BDF8');

    if (isFirebaseConfigured && auth && db) {
      const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
      const profile = {
        uid: cred.user.uid,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        batch: form.batch.trim(),
        department: form.department.trim(),
        roleTitle: form.roleTitle.trim(),
        company: form.company.trim(),
        city: form.city.trim(),
        phone: form.phone?.trim() || '',
        bio: form.bio?.trim() || `Proud alumnus from the ${form.batch} batch.`,
        photoURL: defaultDP,
        coverURL: defaultCover,
        role: form.role || 'member',
        willingToMentor: Boolean(form.willingToMentor),
        mentorshipTopics: form.mentorshipTopics || [],
        online: true,
        createdAt: new Date().toISOString(),
      };
      await setDoc(doc(db, 'users', cred.user.uid), profile);
      setNeedsOnboarding(false);
      showToast('Welcome to AlumniHub!', 'success');
      return;
    }

    const uid = `user-${Date.now()}`;
    const newUser = {
      uid,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
      batch: form.batch.trim(),
      department: form.department.trim(),
      roleTitle: form.roleTitle.trim(),
      company: form.company.trim(),
      city: form.city.trim(),
      phone: form.phone?.trim() || '',
      bio: form.bio?.trim() || `Connected alumnus (${form.batch}) • ${form.department}`,
      photoURL: defaultDP,
      coverURL: defaultCover,
      role: form.role || 'member',
      willingToMentor: Boolean(form.willingToMentor),
      mentorshipTopics: form.mentorshipTopics || [],
      online: true,
      createdAt: new Date().toISOString(),
    };
    commitDemoState((prev) => ({
      ...prev,
      users: [newUser, ...prev.users],
    }));
    localStorage.setItem(DEMO_SESSION_UID_KEY, uid);
    setCurrentUserId(uid);
    showToast(`Welcome to AlumniHub, ${newUser.fullName}!`, 'success');
  };

  const completeGoogleOnboarding = async (form) => {
    if (!isFirebaseConfigured || !db || !pendingAuthUser) return;
    const initials = getInitials(form.fullName || pendingAuthUser.displayName || 'Alumni');
    const profile = {
      uid: pendingAuthUser.uid,
      fullName: form.fullName.trim(),
      email: pendingAuthUser.email,
      batch: form.batch.trim(),
      department: form.department.trim(),
      roleTitle: form.roleTitle.trim(),
      company: form.company.trim(),
      city: form.city.trim(),
      phone: form.phone?.trim() || '',
      bio: form.bio?.trim() || `Alumnus from ${form.batch}`,
      photoURL: pendingAuthUser.photoURL || makeAvatarSVG(initials, '#1877F2', '#0E5FD8'),
      coverURL: makeCoverSVG('#1E3A8A', '#2563EB', '#38BDF8'),
      role: form.role || 'member',
      willingToMentor: Boolean(form.willingToMentor),
      mentorshipTopics: [],
      online: true,
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'users', pendingAuthUser.uid), profile);
    setNeedsOnboarding(false);
    showToast('Profile setup complete!', 'success');
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    } else {
      localStorage.removeItem(DEMO_SESSION_UID_KEY);
      setCurrentUserId(null);
    }
    showToast('Signed out', 'info');
  };

  // Profile actions
  const updateProfile = async (updates) => {
    if (!currentUser) return;
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'users', currentUser.uid), updates);
    } else {
      commitDemoState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.uid === currentUser.uid ? { ...u, ...updates } : u)),
        // Reflect updated DP/name on posts/comments/messages in demo mode
        posts: prev.posts.map((p) =>
          p.authorId === currentUser.uid
            ? {
                ...p,
                authorName: updates.fullName || p.authorName,
                authorDP: updates.photoURL || p.authorDP,
                authorTitle:
                  updates.roleTitle || updates.company
                    ? `${updates.roleTitle || currentUser.roleTitle} • ${updates.company || currentUser.company}`
                    : p.authorTitle,
              }
            : p
        ),
      }));
    }
    showToast('Profile updated!', 'success');
  };

  // Feed actions
  const createPost = async ({ content, category, imageDataUrl, isPinned }) => {
    if (!currentUser) return;
    let imageURL = '';
    if (imageDataUrl) {
      imageURL = await uploadMedia(imageDataUrl, 'posts');
    }
    const canPin = currentUser.role === 'admin' && Boolean(isPinned);
    const postPayload = {
      authorId: currentUser.uid,
      authorName: currentUser.fullName,
      authorDP: currentUser.photoURL,
      authorRole: currentUser.role,
      authorBatch: currentUser.batch,
      authorTitle: `${currentUser.roleTitle}${currentUser.company ? ` • ${currentUser.company}` : ''}`,
      content: content.trim(),
      category: canPin ? 'Announcement' : category || 'Thought',
      imageURL,
      isPinned: canPin,
      likes: [],
      celebrates: [],
      createdAt: new Date().toISOString(),
    };

    if (isFirebaseConfigured && db) {
      await addDoc(collection(db, 'posts'), postPayload);
    } else {
      const id = `post-${Date.now()}`;
      const newPost = { id, ...postPayload, comments: [] };
      const newNotif = canPin
        ? {
            id: `notif-${Date.now()}`,
            title: 'Official Admin Announcement',
            body: `${currentUser.fullName} pinned: ${content.slice(0, 72)}`,
            tab: 'feed',
            read: false,
            createdAt: new Date().toISOString(),
          }
        : null;
      commitDemoState((prev) => ({
        ...prev,
        posts: [newPost, ...prev.posts],
        notifications: newNotif ? [newNotif, ...prev.notifications] : prev.notifications,
      }));
    }
    showToast(canPin ? 'Pinned announcement published!' : 'Post shared with all alumni!', 'success');
  };

  const togglePostPin = async (postId, currentPinned) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'posts', postId), { isPinned: !currentPinned });
    } else {
      commitDemoState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) => (p.id === postId ? { ...p, isPinned: !currentPinned } : p)),
      }));
    }
    showToast(!currentPinned ? 'Pinned to top of feed' : 'Unpinned announcement', 'info');
  };

  const deletePost = async (postId) => {
    if (!currentUser) return;
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'posts', postId));
    } else {
      commitDemoState((prev) => ({
        ...prev,
        posts: prev.posts.filter((p) => p.id !== postId),
      }));
    }
    showToast('Post deleted', 'info');
  };

  const toggleReaction = async (postId, type) => {
    if (!currentUser) return;
    const field = type === 'celebrate' ? 'celebrates' : 'likes';
    const target = posts.find((p) => p.id === postId);
    if (!target) return;
    const hasReacted = (target[field] || []).includes(currentUser.uid);

    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'posts', postId), {
        [field]: hasReacted ? arrayRemove(currentUser.uid) : arrayUnion(currentUser.uid),
      });
    } else {
      commitDemoState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) => {
          if (p.id !== postId) return p;
          const list = p[field] || [];
          return {
            ...p,
            [field]: hasReacted
              ? list.filter((id) => id !== currentUser.uid)
              : [...list, currentUser.uid],
          };
        }),
      }));
    }
  };

  const addComment = async (postId, text, parentId = null) => {
    if (!currentUser || !text.trim()) return;
    const commentPayload = {
      parentId,
      authorId: currentUser.uid,
      authorName: currentUser.fullName,
      authorDP: currentUser.photoURL,
      authorRole: currentUser.role,
      authorBatch: currentUser.batch,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };

    if (isFirebaseConfigured && db) {
      await addDoc(collection(db, 'posts', postId, 'comments'), commentPayload);
    } else {
      const comment = { id: `c-${Date.now()}`, ...commentPayload };
      commitDemoState((prev) => ({
        ...prev,
        posts: prev.posts.map((p) =>
          p.id === postId ? { ...p, comments: [...(p.comments || []), comment] } : p
        ),
      }));
    }
  };

  // Community Lounge Group Chat
  const sendLoungeMessage = async (text) => {
    if (!currentUser || !text.trim()) return;
    const payload = {
      senderId: currentUser.uid,
      senderName: currentUser.fullName,
      senderDP: currentUser.photoURL,
      senderRole: currentUser.role,
      senderBatch: currentUser.batch,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    if (isFirebaseConfigured && db) {
      await addDoc(collection(db, 'loungeMessages'), payload);
    } else {
      commitDemoState((prev) => ({
        ...prev,
        loungeMessages: [...prev.loungeMessages, { id: `msg-${Date.now()}`, ...payload }],
      }));
    }
  };

  // 1-on-1 Direct Messaging
  const sendDirectMessage = async (peerUid, text) => {
    if (!currentUser || !peerUid || !text.trim()) return;
    const threadId = getThreadId(currentUser.uid, peerUid);
    const nowIso = new Date().toISOString();
    const msg = {
      id: `dm-${Date.now()}`,
      senderId: currentUser.uid,
      text: text.trim(),
      createdAt: nowIso,
    };

    if (isFirebaseConfigured && db) {
      await setDoc(
        doc(db, 'dmThreads', threadId),
        {
          participants: [currentUser.uid, peerUid].sort(),
          lastMessage: text.trim(),
          lastTimestamp: nowIso,
          updatedBy: currentUser.uid,
        },
        { merge: true }
      );
      await addDoc(collection(db, 'dmThreads', threadId, 'messages'), {
        senderId: currentUser.uid,
        text: text.trim(),
        createdAt: nowIso,
      });
    } else {
      commitDemoState((prev) => {
        const existing = prev.dmThreads[threadId] || {
          id: threadId,
          participants: [currentUser.uid, peerUid].sort(),
          messages: [],
        };
        return {
          ...prev,
          dmThreads: {
            ...prev.dmThreads,
            [threadId]: {
              ...existing,
              lastMessage: text.trim(),
              lastTimestamp: nowIso,
              messages: [...existing.messages, msg],
            },
          },
        };
      });
    }
  };

  // Jobs Board
  const createJob = async (jobForm) => {
    if (!currentUser) return;
    const payload = {
      posterId: currentUser.uid,
      posterName: currentUser.fullName,
      posterDP: currentUser.photoURL,
      posterBatch: currentUser.batch,
      title: jobForm.title.trim(),
      company: jobForm.company.trim(),
      location: jobForm.location.trim(),
      experienceLevel: jobForm.experienceLevel,
      jobType: jobForm.jobType,
      description: jobForm.description.trim(),
      applyLink: jobForm.applyLink?.trim() || '',
      createdAt: new Date().toISOString(),
    };
    if (isFirebaseConfigured && db) {
      await addDoc(collection(db, 'jobs'), payload);
    } else {
      commitDemoState((prev) => ({
        ...prev,
        jobs: [{ id: `job-${Date.now()}`, ...payload }, ...prev.jobs],
      }));
    }
    showToast('Job / referral opportunity posted!', 'success');
  };

  // Events & Reunions
  const createEvent = async (eventForm) => {
    if (!currentUser) return;
    const payload = {
      creatorId: currentUser.uid,
      creatorName: currentUser.fullName,
      creatorDP: currentUser.photoURL,
      title: eventForm.title.trim(),
      category: eventForm.category,
      dateTime: eventForm.dateTime,
      venue: eventForm.venue.trim(),
      isOnline: Boolean(eventForm.isOnline),
      description: eventForm.description.trim(),
      attendees: [currentUser.uid],
      createdAt: new Date().toISOString(),
    };
    if (isFirebaseConfigured && db) {
      await addDoc(collection(db, 'events'), payload);
    } else {
      commitDemoState((prev) => ({
        ...prev,
        events: [{ id: `event-${Date.now()}`, ...payload }, ...prev.events].sort(
          (a, b) => new Date(a.dateTime) - new Date(b.dateTime)
        ),
      }));
    }
    showToast('Event published to Alumni Calendar!', 'success');
  };

  const toggleEventRSVP = async (eventId) => {
    if (!currentUser) return;
    const target = events.find((e) => e.id === eventId);
    if (!target) return;
    const isGoing = (target.attendees || []).includes(currentUser.uid);

    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'events', eventId), {
        attendees: isGoing ? arrayRemove(currentUser.uid) : arrayUnion(currentUser.uid),
      });
    } else {
      commitDemoState((prev) => ({
        ...prev,
        events: prev.events.map((e) => {
          if (e.id !== eventId) return e;
          const list = e.attendees || [];
          return {
            ...e,
            attendees: isGoing
              ? list.filter((id) => id !== currentUser.uid)
              : [...list, currentUser.uid],
          };
        }),
      }));
    }
    showToast(isGoing ? 'RSVP removed' : 'You are marked as Going!', 'success');
  };

  const markNotificationsRead = () => {
    if (isFirebaseConfigured) {
      setFbNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } else {
      commitDemoState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      }));
    }
  };

  const resetDemoData = () => {
    if (isFirebaseConfigured) return;
    localStorage.removeItem(DEMO_STORAGE_KEY);
    const fresh = loadInitialDemoState();
    setDemoState(fresh);
    showToast('Demo data reset to defaults', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        isFirebaseConfigured,
        authLoading,
        needsOnboarding,
        pendingAuthUser,
        currentUser,
        users,
        posts,
        jobs,
        events,
        loungeMessages,
        dmThreads,
        notifications,
        toast,
        showToast,
        loginWithEmail,
        loginWithGoogle,
        quickDemoLogin,
        registerUser,
        completeGoogleOnboarding,
        logout,
        updateProfile,
        uploadMedia,
        createPost,
        togglePostPin,
        deletePost,
        toggleReaction,
        addComment,
        sendLoungeMessage,
        sendDirectMessage,
        createJob,
        createEvent,
        toggleEventRSVP,
        markNotificationsRead,
        resetDemoData,
        getThreadId,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
