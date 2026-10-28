import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { Toaster } from '@/components/ui/Toaster';
import { StyleGuide } from '@/pages/StyleGuide';
import { QuestionsFeed } from '@/pages/QuestionsFeed';
import { QuestionDetail } from '@/pages/QuestionDetail';
import { AskQuestion } from '@/pages/AskQuestion';
import { TagsDirectory } from '@/pages/TagsDirectory';
import { UserProfile } from '@/pages/UserProfile';
import { NotificationsCenter } from '@/pages/NotificationsCenter';
import { NotFound } from '@/pages/NotFound';

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const { fetchCurrentUser, fetchNotifications } = useAuthStore();

  useEffect(() => {
    fetchCurrentUser();
    fetchNotifications();
  }, [fetchCurrentUser, fetchNotifications]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-background text-foreground flex flex-col font-sans antialiased selection:bg-indigo-500/10 selection:text-primary">
        {/* Top Navbar */}
        <Navbar searchQuery={searchQuery} onSearch={setSearchQuery} />

        {/* Main Workspace Layout (Edge-to-Edge Linear/Vercel standard) */}
        <div className="flex-1 w-full px-4 sm:px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 sm:py-8">
          <div className="flex gap-6 xl:gap-8 items-start w-full">
            {/* Left Authoritative Sidebar (Docked to the left edge) */}
            <div className="hidden lg:block shrink-0">
              <Sidebar className="sticky top-24 w-60 xl:w-64" />
            </div>

            {/* Main Stage */}
            <main className="flex-1 min-w-0">
              <Routes>
                <Route path="/" element={<QuestionsFeed />} />
                <Route path="/discussions" element={<QuestionsFeed />} />
                <Route path="/questions/:slug" element={<QuestionDetail />} />
                <Route path="/discussions/:slug" element={<QuestionDetail />} />
                <Route path="/ask" element={<AskQuestion />} />
                <Route path="/tags" element={<TagsDirectory />} />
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

        {/* Global Toast Engine */}
        <Toaster />
      </div>
    </BrowserRouter>
  );
}
