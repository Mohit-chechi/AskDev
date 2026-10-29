import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PanelLeftOpen } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useLayoutStore } from '@/store/useLayoutStore';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { Footer } from '@/components/layout/Footer';
import { Toaster } from '@/components/ui/Toaster';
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
import { NotFound } from '@/pages/NotFound';
import { CreateCommunityWizard } from '@/components/community/CreateCommunityWizard';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCommunityWizardOpen, setIsCommunityWizardOpen] = useState(false);
  const { fetchCurrentUser, fetchNotifications } = useAuthStore();
  const { leftSidebarOpen, toggleLeftSidebar } = useLayoutStore();

  useEffect(() => {
    fetchCurrentUser();
    fetchNotifications();
  }, [fetchCurrentUser, fetchNotifications]);

  // Global click interceptor for "Start a community" buttons across all components
  useEffect(() => {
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
        setIsCommunityWizardOpen(true);
      }
    };

    document.addEventListener('click', handleGlobalClick, true);
    return () => document.removeEventListener('click', handleGlobalClick, true);
  }, []);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans antialiased selection:bg-indigo-500/10 selection:text-primary">
        {/* Top Navbar */}
        <Navbar searchQuery={searchQuery} onSearch={setSearchQuery} />

        {/* Collapsed Left Sidebar Quick Re-open Handle */}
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

        {/* Main Workspace Layout (Edge-to-Edge Linear/Vercel standard) */}
        <div className="flex-1 w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 sm:py-8">
          <div className="flex gap-6 xl:gap-8 items-start w-full">
            {/* Left Authoritative Sidebar (Collapsible, Viewport-Fixed) */}
            {leftSidebarOpen && (
              <div className="hidden lg:block shrink-0 sticky top-[68px] max-h-[calc(100vh-5rem)] overflow-y-auto no-scrollbar transition-all duration-300 animate-in fade-in-50">
                <Sidebar className="w-60 xl:w-64" />
              </div>
            )}

            {/* Main Stage (Expands fluidly when sidebars collapse) */}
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
                <Route path="/profile" element={<UserProfile />} />
                <Route path="/profile/:id" element={<UserProfile />} />
                <Route path="/users/:id" element={<UserProfile />} />
                <Route path="/notifications" element={<NotificationsCenter />} />
                <Route path="/style-guide" element={<StyleGuide />} />
                {/* 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
          </div>
        </div>

        {/* Linear/Vercel Full Footer */}
        <Footer />

        {/* Global Community Creator Wizard Modal */}
        <CreateCommunityWizard
          isOpen={isCommunityWizardOpen}
          onClose={() => setIsCommunityWizardOpen(false)}
        />

        {/* Global Toast Engine */}
        <Toaster />
      </div>
    </BrowserRouter>
  );
}
