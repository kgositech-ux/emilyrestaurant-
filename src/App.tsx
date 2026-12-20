/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
  timestampToMillis,
} from './firebase';
import type {
  AppSection,
  BlogCategory,
  BlogPostRecord,
  ChatMessageRecord,
  ChatThreadRecord,
  LeadRecord,
  LeadStatus,
  SocialPlatform,
  UserAccount,
} from './types';
import { SEED_BLOG_POSTS } from './data/seedBlogPosts';
import { isAdminEmail, slugifyTitle } from './utils/crmLogic';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopBar } from './components/TopBar';
import { Footer } from './components/Footer';
import { BlogSection } from './components/BlogSection';
import { LeadFormSection } from './components/LeadFormSection';
import { LiveChatSection } from './components/LiveChatSection';
import { AccountSection } from './components/AccountSection';
import { AdminDashboardSection } from './components/AdminDashboardSection';
import { FloatingChatWidget } from './components/FloatingChatWidget';

function EmilyRestaurantApp() {
  const [activeSection, setActiveSection] = useState<AppSection>('blog');
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [fatalError, setFatalError] = useState<Error | null>(null);

  const [blogPosts, setBlogPosts] = useState<BlogPostRecord[]>(SEED_BLOG_POSTS);
  const [loadingPosts, setLoadingPosts] = useState(true);

  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [usersList, setUsersList] = useState<UserAccount[]>([]);

  const [chatThreads, setChatThreads] = useState<ChatThreadRecord[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessageRecord[]>([]);

  const isAdmin = isAdminEmail(firebaseUser?.email, firebaseUser?.emailVerified);

  const handleNavigate = useCallback((section: AppSection) => {
    setActiveSection(section);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  }, []);

  if (fatalError) {
    throw fatalError;
  }

  // Startup connection validation & initial blog fetch
  useEffect(() => {
    void testFirestoreConnection();

    let cancelled = false;
    const loadPublishedPosts = async () => {
      setLoadingPosts(true);
      try {
        const q = query(
          collection(db, 'blogPosts'),
          where('published', '==', true),
          limit(25)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const dbPosts: BlogPostRecord[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            slug: String(data.slug || d.id),
            category: (data.category as BlogCategory) || 'Seasonal Menu',
            excerpt: String(data.excerpt || ''),
            content: String(data.content || ''),
            coverImage: String(data.coverImage || ''),
            authorName: String(data.authorName || 'Emily Restaurant'),
            authorUid: String(data.authorUid || ''),
            readTimeMinutes: Number(data.readTimeMinutes || 4),
            featured: Boolean(data.featured),
            published: Boolean(data.published),
            createdAtMs: timestampToMillis(data.createdAt),
            updatedAtMs: timestampToMillis(data.updatedAt),
            isSeed: false,
          };
        });
        dbPosts.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setBlogPosts(dbPosts.length > 0 ? dbPosts : SEED_BLOG_POSTS);
      } catch (err) {
        console.warn('Unable to fetch remote blog posts yet, showing editorial archive:', err);
        setBlogPosts(SEED_BLOG_POSTS);
      } finally {
        if (!cancelled) setLoadingPosts(false);
      }
    };

    void loadPublishedPosts();
    return () => {
      cancelled = true;
    };
  }, []);

  // Auth Readiness Gate + Self-Managed Account Bootstrap
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setAccount(null);
        setLeads([]);
        setUsersList([]);
        setChatThreads([]);
        setChatMessages([]);
        return;
      }

      const userPath = `users/${user.uid}`;
      try {
        const ref = doc(db, 'users', user.uid);
        const snap = await getDoc(ref);
        if (!snap.exists()) {
          const derivedRole: 'admin' | 'member' = isAdminEmail(user.email, user.emailVerified)
            ? 'admin'
            : 'member';
          const baseProfile = {
            uid: user.uid,
            displayName: (user.displayName || user.email?.split('@')[0] || 'Guest').slice(0, 120),
            email: user.email || '',
            phone: '',
            photoURL: user.photoURL || '',
            preferredPlatform: 'Instagram' as SocialPlatform,
            dietaryNotes: '',
            newsletterOptIn: true,
            role: derivedRole,
          };
          await setDoc(ref, {
            ...baseProfile,
            joinedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setAccount({
            ...baseProfile,
            joinedAtMs: Date.now(),
            updatedAtMs: Date.now(),
          });
        } else {
          const data = snap.data();
          setAccount({
            uid: String(data.uid || user.uid),
            displayName: String(data.displayName || user.displayName || 'Guest'),
            email: String(data.email || user.email || ''),
            phone: String(data.phone || ''),
            photoURL: String(data.photoURL || user.photoURL || ''),
            preferredPlatform: (data.preferredPlatform as SocialPlatform) || 'Instagram',
            dietaryNotes: String(data.dietaryNotes || ''),
            newsletterOptIn: Boolean(data.newsletterOptIn),
            role: data.role === 'admin' ? 'admin' : 'member',
            joinedAtMs: timestampToMillis(data.joinedAt),
            updatedAtMs: timestampToMillis(data.updatedAt),
          });
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.GET, userPath);
        } catch (structuredErr) {
          setFatalError(structuredErr as Error);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Leads & Users Live Sync (gated on authReady + uid)
  const uid = firebaseUser?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) return;

    setLoadingLeads(true);
    const leadsPath = 'leads';
    const leadsQuery = isAdmin
      ? query(collection(db, leadsPath), limit(100))
      : query(collection(db, leadsPath), where('createdByUid', '==', uid), limit(50));

    const unsubLeads = onSnapshot(
      leadsQuery,
      (snapshot) => {
        const items: LeadRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            phone: String(data.phone || ''),
            email: String(data.email || ''),
            socialPlatform: (data.socialPlatform as SocialPlatform) || 'Direct',
            status: (data.status as LeadStatus) || 'New',
            notes: String(data.notes || ''),
            createdByUid: String(data.createdByUid || ''),
            createdAtMs: timestampToMillis(data.createdAt),
            updatedAtMs: timestampToMillis(data.updatedAt),
          };
        });
        items.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setLeads(items);
        setLoadingLeads(false);
      },
      (err) => {
        setLoadingLeads(false);
        try {
          handleFirestoreError(err, OperationType.LIST, leadsPath);
        } catch (structuredErr) {
          setFatalError(structuredErr as Error);
        }
      }
    );

    let unsubUsers: (() => void) | undefined;
    if (isAdmin) {
      const usersPath = 'users';
      const usersQuery = query(collection(db, usersPath), limit(100));
      unsubUsers = onSnapshot(
        usersQuery,
        (snapshot) => {
          const list: UserAccount[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              uid: d.id,
              displayName: String(data.displayName || 'Guest'),
              email: String(data.email || ''),
              phone: String(data.phone || ''),
              photoURL: String(data.photoURL || ''),
              preferredPlatform: (data.preferredPlatform as SocialPlatform) || 'Direct',
              dietaryNotes: String(data.dietaryNotes || ''),
              newsletterOptIn: Boolean(data.newsletterOptIn),
              role: data.role === 'admin' ? 'admin' : 'member',
              joinedAtMs: timestampToMillis(data.joinedAt),
              updatedAtMs: timestampToMillis(data.updatedAt),
            };
          });
          setUsersList(list);
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, usersPath);
          } catch (structuredErr) {
            setFatalError(structuredErr as Error);
          }
        }
      );
    }

    return () => {
      unsubLeads();
      if (unsubUsers) unsubUsers();
    };
  }, [authReady, uid, isAdmin]);

  // Live Chat Threads Listener (gated on authReady + uid)
  useEffect(() => {
    if (!authReady || !uid) return;
    const threadsPath = 'chatThreads';
    const threadsQuery = isAdmin
      ? query(collection(db, threadsPath), limit(50))
      : query(collection(db, threadsPath), where('userUid', '==', uid), limit(20));

    const unsub = onSnapshot(
      threadsQuery,
      (snapshot) => {
        const list: ChatThreadRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userUid: String(data.userUid || ''),
            userName: String(data.userName || 'Guest'),
            userEmail: String(data.userEmail || ''),
            subject: String(data.subject || 'Guest Inquiry'),
            lastMessage: String(data.lastMessage || ''),
            status: data.status === 'Resolved' ? 'Resolved' : 'Open',
            unreadByAdmin: Boolean(data.unreadByAdmin),
            createdAtMs: timestampToMillis(data.createdAt),
            updatedAtMs: timestampToMillis(data.updatedAt),
          };
        });
        list.sort((a, b) => b.updatedAtMs - a.updatedAtMs);
        setChatThreads(list);
        if (list.length > 0 && !activeThreadId) {
          setActiveThreadId(list[0].id);
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, threadsPath);
        } catch (structuredErr) {
          setFatalError(structuredErr as Error);
        }
      }
    );

    return () => unsub();
  }, [authReady, uid, isAdmin, activeThreadId]);

  // Active Chat Thread Messages Listener
  useEffect(() => {
    if (!authReady || !uid || !activeThreadId) {
      setChatMessages([]);
      return;
    }

    const msgPath = `chatThreads/${activeThreadId}/messages`;
    const msgQuery = query(
      collection(db, 'chatThreads', activeThreadId, 'messages'),
      orderBy('createdAt', 'asc'),
      limit(100)
    );

    const unsub = onSnapshot(
      msgQuery,
      (snapshot) => {
        const msgs: ChatMessageRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            senderUid: String(data.senderUid || ''),
            senderName: String(data.senderName || 'Guest'),
            senderRole: data.senderRole === 'admin' ? 'admin' : 'guest',
            body: String(data.body || ''),
            createdAtMs: timestampToMillis(data.createdAt),
          };
        });
        setChatMessages(msgs);
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, msgPath);
        } catch (structuredErr) {
          setFatalError(structuredErr as Error);
        }
      }
    );

    return () => unsub();
  }, [authReady, uid, activeThreadId]);

  const handleSignIn = useCallback(async () => {
    setAuthError(null);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      setFirebaseUser(credential.user);
      setAuthReady(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In could not be completed.');
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    setActiveThreadId(null);
  }, []);

  const handleSubmitLead = useCallback(
    async (input: {
      name: string;
      phone: string;
      email: string;
      socialPlatform: SocialPlatform;
      status: LeadStatus;
      notes: string;
    }) => {
      if (!firebaseUser) return;
      const path = 'leads';
      try {
        await addDoc(collection(db, path), {
          name: input.name,
          phone: input.phone,
          email: input.email,
          socialPlatform: input.socialPlatform,
          status: isAdmin ? input.status : 'New',
          notes: input.notes,
          createdByUid: firebaseUser.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [firebaseUser, isAdmin]
  );

  const handleUpdateLeadStatus = useCallback(async (leadId: string, status: LeadStatus) => {
    const path = `leads/${leadId}`;
    try {
      await updateDoc(doc(db, 'leads', leadId), {
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }, []);

  const handleDeleteLead = useCallback(async (leadId: string) => {
    const path = `leads/${leadId}`;
    try {
      await deleteDoc(doc(db, 'leads', leadId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }, []);

  const handleUpdateAccount = useCallback(
    async (updates: {
      displayName: string;
      phone: string;
      preferredPlatform: SocialPlatform;
      dietaryNotes: string;
      newsletterOptIn: boolean;
    }) => {
      if (!firebaseUser) return;
      const path = `users/${firebaseUser.uid}`;
      try {
        await updateDoc(doc(db, 'users', firebaseUser.uid), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
        setAccount((prev) =>
          prev
            ? {
                ...prev,
                ...updates,
                updatedAtMs: Date.now(),
              }
            : null
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [firebaseUser]
  );

  const handleDeleteAccount = useCallback(async () => {
    if (!firebaseUser) return;
    const path = `users/${firebaseUser.uid}`;
    try {
      await deleteDoc(doc(db, 'users', firebaseUser.uid));
      await signOut(auth);
      setActiveSection('blog');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }, [firebaseUser]);

  const handleStartThread = useCallback(
    async (subject: string, firstMessage: string) => {
      if (!firebaseUser) return;
      const threadId = `thread_${firebaseUser.uid}`;
      const threadPath = `chatThreads/${threadId}`;
      const senderName = account?.displayName || firebaseUser.displayName || 'Guest';

      try {
        await setDoc(doc(db, 'chatThreads', threadId), {
          userUid: firebaseUser.uid,
          userName: senderName,
          userEmail: firebaseUser.email || '',
          subject,
          lastMessage: firstMessage.slice(0, 500),
          status: 'Open',
          unreadByAdmin: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        await addDoc(collection(db, 'chatThreads', threadId, 'messages'), {
          senderUid: firebaseUser.uid,
          senderName,
          senderRole: isAdmin ? 'admin' : 'guest',
          body: firstMessage,
          createdAt: serverTimestamp(),
        });
        setActiveThreadId(threadId);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, threadPath);
      }
    },
    [firebaseUser, account, isAdmin]
  );

  const handleSendMessage = useCallback(
    async (threadId: string, body: string) => {
      if (!firebaseUser) return;
      const msgPath = `chatThreads/${threadId}/messages`;
      const senderName = account?.displayName || firebaseUser.displayName || 'Guest';
      try {
        await addDoc(collection(db, 'chatThreads', threadId, 'messages'), {
          senderUid: firebaseUser.uid,
          senderName,
          senderRole: isAdmin ? 'admin' : 'guest',
          body,
          createdAt: serverTimestamp(),
        });
        await updateDoc(doc(db, 'chatThreads', threadId), {
          lastMessage: body.slice(0, 500),
          unreadByAdmin: !isAdmin,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, msgPath);
      }
    },
    [firebaseUser, account, isAdmin]
  );

  const handleToggleThreadStatus = useCallback(
    async (threadId: string, nextStatus: 'Open' | 'Resolved') => {
      const path = `chatThreads/${threadId}`;
      try {
        await updateDoc(doc(db, 'chatThreads', threadId), {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    []
  );

  const refreshPublishedPosts = useCallback(async () => {
    const q = query(collection(db, 'blogPosts'), where('published', '==', true), limit(25));
    const snap = await getDocs(q);
    const dbPosts: BlogPostRecord[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        slug: String(data.slug || d.id),
        category: (data.category as BlogCategory) || 'Seasonal Menu',
        excerpt: String(data.excerpt || ''),
        content: String(data.content || ''),
        coverImage: String(data.coverImage || ''),
        authorName: String(data.authorName || 'Emily Restaurant'),
        authorUid: String(data.authorUid || ''),
        readTimeMinutes: Number(data.readTimeMinutes || 4),
        featured: Boolean(data.featured),
        published: Boolean(data.published),
        createdAtMs: timestampToMillis(data.createdAt),
        updatedAtMs: timestampToMillis(data.updatedAt),
        isSeed: false,
      };
    });
    dbPosts.sort((a, b) => b.createdAtMs - a.createdAtMs);
    setBlogPosts(dbPosts.length > 0 ? dbPosts : SEED_BLOG_POSTS);
  }, []);

  const handleCreatePost = useCallback(
    async (input: {
      title: string;
      category: BlogCategory;
      excerpt: string;
      content: string;
      readTimeMinutes: number;
      featured: boolean;
    }) => {
      if (!firebaseUser || !isAdmin) return;
      const path = 'blogPosts';
      try {
        await addDoc(collection(db, path), {
          title: input.title,
          slug: slugifyTitle(input.title),
          category: input.category,
          excerpt: input.excerpt,
          content: input.content,
          coverImage: SEED_BLOG_POSTS[0].coverImage,
          authorName: account?.displayName || firebaseUser.displayName || 'Howard Magan',
          authorUid: firebaseUser.uid,
          readTimeMinutes: input.readTimeMinutes,
          featured: input.featured,
          published: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await refreshPublishedPosts();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [firebaseUser, isAdmin, account, refreshPublishedPosts]
  );

  const handleDeletePost = useCallback(
    async (postId: string) => {
      const path = `blogPosts/${postId}`;
      try {
        await deleteDoc(doc(db, 'blogPosts', postId));
        await refreshPublishedPosts();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [refreshPublishedPosts]
  );

  const handleSeedPosts = useCallback(async () => {
    if (!firebaseUser || !isAdmin) return;
    const path = 'blogPosts';
    try {
      for (const post of SEED_BLOG_POSTS) {
        await setDoc(doc(db, path, post.id), {
          title: post.title,
          slug: post.slug,
          category: post.category,
          excerpt: post.excerpt,
          content: post.content,
          coverImage: post.coverImage,
          authorName: post.authorName,
          authorUid: firebaseUser.uid,
          readTimeMinutes: post.readTimeMinutes,
          featured: post.featured,
          published: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await refreshPublishedPosts();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    }
  }, [firebaseUser, isAdmin, refreshPublishedPosts]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F7] text-[#161816]">
      <TopBar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        isAuthenticated={Boolean(firebaseUser)}
        userEmail={firebaseUser?.email ?? null}
        userName={account?.displayName || firebaseUser?.displayName || null}
        userPhotoUrl={account?.photoURL || firebaseUser?.photoURL || null}
        isAdmin={isAdmin}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      {authError && (
        <div
          role="alert"
          className="bg-[#FEF2F2] border-b border-[#FECACA] px-6 py-3 text-xs text-[#991B1B] text-center"
        >
          {authError}
        </div>
      )}

      <main className="flex-1">
        {activeSection === 'blog' && (
          <BlogSection
            posts={blogPosts}
            loading={loadingPosts}
            onNavigate={handleNavigate}
          />
        )}

        {activeSection === 'leads' && (
          <LeadFormSection
            isAuthenticated={Boolean(firebaseUser)}
            isAdmin={isAdmin}
            userEmail={firebaseUser?.email ?? null}
            userName={account?.displayName || firebaseUser?.displayName || null}
            myLeads={leads}
            onSignIn={handleSignIn}
            onSubmitLead={handleSubmitLead}
          />
        )}

        {activeSection === 'chat' && (
          <LiveChatSection
            isAuthenticated={Boolean(firebaseUser)}
            isAdmin={isAdmin}
            currentUid={firebaseUser?.uid ?? null}
            threads={chatThreads}
            activeThreadId={activeThreadId}
            messages={chatMessages}
            onSelectThread={setActiveThreadId}
            onStartThread={handleStartThread}
            onSendMessage={handleSendMessage}
            onToggleThreadStatus={handleToggleThreadStatus}
            onSignIn={handleSignIn}
          />
        )}

        {activeSection === 'account' && (
          <AccountSection
            isAuthenticated={Boolean(firebaseUser)}
            account={account}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onUpdateAccount={handleUpdateAccount}
            onDeleteAccount={handleDeleteAccount}
          />
        )}

        {activeSection === 'admin' && (
          <AdminDashboardSection
            isAuthenticated={Boolean(firebaseUser)}
            isAdmin={isAdmin}
            currentEmail={firebaseUser?.email ?? null}
            leads={leads}
            users={usersList}
            threads={chatThreads}
            posts={blogPosts}
            loading={loadingLeads}
            onSignIn={handleSignIn}
            onAddLead={handleSubmitLead}
            onUpdateLeadStatus={handleUpdateLeadStatus}
            onDeleteLead={handleDeleteLead}
            onCreatePost={handleCreatePost}
            onDeletePost={handleDeletePost}
            onSeedPosts={handleSeedPosts}
          />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <FloatingChatWidget
        visible={activeSection !== 'chat'}
        isAuthenticated={Boolean(firebaseUser)}
        isAdmin={isAdmin}
        currentUid={firebaseUser?.uid ?? null}
        threads={chatThreads}
        activeThreadId={activeThreadId}
        messages={chatMessages}
        onSelectThread={setActiveThreadId}
        onStartThread={handleStartThread}
        onSendMessage={handleSendMessage}
        onSignIn={handleSignIn}
        onOpenFullChat={() => handleNavigate('chat')}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <EmilyRestaurantApp />
    </ErrorBoundary>
  );
}
