import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { PanelLeftOpen } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useAuthModalStore } from '@/store/useAuthModalStore';
import { useLayoutStore } from '@/store/useLayoutStore';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { Footer } from '@/components/layout/Footer';
import { Toaster } from '@/components/ui/Toaster';
import { AuthModal } from '@/components/auth/AuthModal';
import { StyleGuide } from '@/pages/StyleGuide';
import { QuestionsFeed } from '@/pages/QuestionsFeed';
import { DiscussionsFeed } from '@/pages/DiscussionsFeed';
import { QuestionDetail } from '@/pages/QuestionDetail';
import { AskQuestion } from '@/pages/AskQuestion';
import { TagsDirectory } from '@/pages/TagsDirectory';
import { CommunitiesHub } from '@/pages/CommunitiesHub';
import { CommunityDetail } from '@/pages/CommunityDetail';
import { UserProfile } from '@/pages/UserProfile';
import { NotificationsCenter } from '@/pages/NotificationsCenter';
import { BookmarksPage } from '@/pages/BookmarksPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { NotFound } from '@/pages/NotFound';
import { CreateCommunityWizard } from '@/components/community/CreateCommunityWizard';

function AppShell() {
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCommunityWizardOpen, setIsCommunityWizardOpen] = useState(false);

  const { user, fetchCurrentUser, fetchNotifications, logout } = useAuthStore();
  const { leftSidebarOpen, toggleLeftSidebar } = useLayoutStore();

  const isAdminSession = user?.role === 'admin';
  const isAdminRoute = location.pathname.startsWith('/admin');
  const isAuthRoute = location.pathname === '/login' || location.pathname === '/register';

  useEffect(() => {
    fetchCurrentUser();
    fetchNotifications();
  }, [fetchCurrentUser, fetchNotifications]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [logout]);

  // Global click interceptor for "Start a community" buttons inside the community app shell
  useEffect(() => {
    if (isAdminSession || isAdminRoute || isAuthRoute) return undefined;

    const handleGlobalClick = (e) => {
      const target = e.target.closest('button, a');
      if (!target) return;
      const text = (target.textContent || '').trim().toLowerCase();
      if (
        text.includes('start a community') ||
        text.includes('create guild') ||
        text.includes('propose new collective') ||
        target.dataset.action === 'start-community'
      ) {
        e.preventDefault();
        e.stopPropagation();
        const activeUser = useAuthStore.getState().user;
        if (!activeUser) {
          useAuthModalStore.getState().openAuthModal({
            mode: 'login',
            reason: 'Sign in to create a new public community.',
          });
          return;
        }
        setIsCommunityWizardOpen(true);
      }
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => document.removeEventListener('click', handleGlobalClick, true);
  }, [isAdminSession, isAdminRoute, isAuthRoute]);

  // 1. Strict Isolated Admin Shell: Admins only ever see the /admin console
  if (isAdminSession || isAdminRoute) {
    return (
      <>
        <Routes>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
        <Toaster />
      </>
    );
  }

  // 2. Standalone Centered Auth Shell (No Navbar, No Sidebar, No Footer)
  if (isAuthRoute) {
    return (
      <div className="min-h-screen bg-background text-foreground bg-[radial-gradient(ellipse_at_top,_rgba(16,185,129,0.09),transparent_60%)] flex flex-col justify-center px-4 py-10 font-sans antialiased selection:bg-indigo-500/10 selection:text-primary transition-colors duration-200">
        <Routes>
          <Route
            path="/login"
            element={user ? <Navigate to="/" replace /> : <LoginPage />}
          />
          <Route
            path="/register"
            element={user ? <Navigate to="/" replace /> : <RegisterPage />}
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <Toaster />
      </div>
    );
  }

  // 3. Community Web App Shell (Guests & Regular Users)
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans antialiased selection:bg-indigo-500/10 selection:text-primary">
      <Navbar searchQuery={searchQuery} onSearch={setSearchQuery} />

      {!leftSidebarOpen && (
        <button
          type="button"
          onClick={toggleLeftSidebar}
          className="hidden lg:flex fixed left-0 top-24 z-20 items-center gap-1.5 py-1.5 px-2 bg-white hover:bg-slate-50 border border-l-0 border-slate-200/90 rounded-r-xl shadow-sm text-slate-500 hover:text-primary transition-all text-xs font-medium cursor-pointer group"
          title="Expand Navigation (Ctrl+B)"
        >
          <PanelLeftOpen className="w-4 h-4 text-slate-400 group-hover:text-primary" />
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider hidden group-hover:inline">Nav</span>
        </button>
      )}

      <div className="flex-1 w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 sm:py-8">
        <div className="flex gap-6 xl:gap-8 items-start w-full">
          {leftSidebarOpen && (
            <div className="hidden lg:block shrink-0 sticky top-[68px] max-h-[calc(100vh-5rem)] overflow-y-auto no-scrollbar transition-all duration-300 animate-in fade-in-50">
              <Sidebar className="w-60 xl:w-64" />
            </div>
          )}

          <main className="flex-1 min-w-0 transition-all duration-300">
            <Routes>
              <Route path="/" element={<QuestionsFeed />} />
              <Route path="/discussions" element={<DiscussionsFeed />} />
              <Route path="/questions/:slug" element={<QuestionDetail />} />
              <Route path="/discussions/:slug" element={<QuestionDetail />} />
              <Route path="/ask" element={<AskQuestion />} />
              <Route path="/explore" element={<CommunitiesHub />} />
              <Route path="/tags" element={<CommunitiesHub />} />
              <Route path="/communities" element={<CommunitiesHub />} />
              <Route path="/community" element={<CommunitiesHub />} />
              <Route path="/communities/:slug" element={<CommunityDetail />} />
              <Route path="/community/:slug" element={<CommunityDetail />} />
              <Route path="/tags-directory" element={<TagsDirectory />} />
              <Route path="/bookmarks" element={<BookmarksPage />} />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/profile/:id" element={<UserProfile />} />
              <Route path="/users/:id" element={<UserProfile />} />
              <Route path="/notifications" element={<NotificationsCenter />} />
              <Route path="/style-guide" element={<StyleGuide />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </div>

      <Footer />

      <CreateCommunityWizard
        isOpen={isCommunityWizardOpen}
        onClose={() => setIsCommunityWizardOpen(false)}
        onCreated={(newComm) => {
          window.dispatchEvent(new CustomEvent('community:created', { detail: newComm }));
        }}
      />

      <AuthModal />
      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
