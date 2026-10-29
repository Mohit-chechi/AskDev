import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  SlidersHorizontal,
  X,
  AlertTriangle,
  RotateCcw,
  Search,
  CheckCircle,
  PanelRightOpen,
} from 'lucide-react';
import api from '@/api/axios';
import { Button } from '@/components/ui/Button';
import { QuestionCard } from '@/components/ui/QuestionCard';
import { SortTabs } from '@/components/ui/SortTabs';
import { SkeletonLoader } from '@/components/ui/SkeletonLoader';
import { EmptyState } from '@/components/ui/EmptyState';
import { RightSidebar } from '@/components/layout/RightSidebar';
import { formatMetric, cn } from '@/lib/utils';
import { toast } from '@/components/ui/Toaster';
import { useLayoutStore } from '@/store/useLayoutStore';

export function QuestionsFeed() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { rightSidebarOpen, toggleRightSidebar } = useLayoutStore();

  const [isScrolledHeader, setIsScrolledHeader] = useState(false);

  // Dynamic scroll listener for sticky contracting discussion header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolledHeader(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Helper for sticky scroll state preview
  useEffect(() => {
    if (searchParams.get('previewSticky') === '1') {
      const timer = setTimeout(() => {
        window.scrollTo({ top: 380, behavior: 'instant' });
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  // URL state
  const searchQuery = searchParams.get('search') || '';
  const currentTag = searchParams.get('tag') || '';
  const currentSort = searchParams.get('sort') || 'newest';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  // Data & loading states
  const [questions, setQuestions] = useState([]);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter sub-panel state
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [customTagInput, setCustomTagInput] = useState('');

  // Fetch questions from live API
  const fetchQuestions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page: currentPage,
        limit: 10,
        sort: currentSort,
      };
      if (searchQuery) params.search = searchQuery;
      if (currentTag) params.tag = currentTag;

      const res = await api.get('/questions', { params });
      setQuestions(res.data.questions || []);
      setTotalQuestions(res.data.pagination?.total || 0);
      setTotalPages(res.data.pagination?.pages || 1);
    } catch (err) {
      console.error('Failed to load questions:', err);
      setError(err.response?.data?.error || 'Failed to fetch questions from the server.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, currentTag, currentSort, currentPage]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // Update URL params helper
  const updateQuery = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === undefined || val === '') {
        newParams.delete(key);
      } else {
        newParams.set(key, val);
      }
    });
    // Reset to page 1 on search / sort / filter change
    if ('search' in updates || 'tag' in updates || 'sort' in updates) {
      newParams.set('page', '1');
    }
    setSearchParams(newParams);
  };

  const handleSortChange = (sortId) => {
    updateQuery({ sort: sortId });
  };

  const handleTagClick = (tag) => {
    updateQuery({ tag: tag.toLowerCase() });
  };

  const handleClearFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const handleApplyFilterPanel = (e) => {
    e.preventDefault();
    if (customTagInput.trim()) {
      updateQuery({ tag: customTagInput.trim().toLowerCase() });
      setCustomTagInput('');
    }
    setShowFilterPanel(false);
  };

  return (
    <div className="w-full">
      <div className="flex flex-col lg:flex-row gap-6 xl:gap-8 items-start justify-between w-full">
        {/* Main Feed Column */}
        <section className="flex-1 min-w-0 flex flex-col space-y-6">
          {/* Feed Header Card with Sticky Contracting Motion */}
          <div
            className={cn(
              'sticky top-[56px] z-20 rounded-2xl border transition-all duration-300 ease-out overflow-hidden',
              isScrolledHeader
                ? 'bg-white/85 backdrop-blur-xl border-slate-200/90 shadow-[0_6px_24px_-4px_rgba(0,0,0,0.08)] py-2.5 px-4 sm:px-5'
                : 'bg-white border-slate-200/80 p-5 sm:p-6 shadow-sm'
            )}
          >
            {/* Decorative soft gradient blob */}
            <div
              className={cn(
                'absolute top-0 right-0 w-64 h-32 bg-gradient-to-bl from-indigo-100/40 via-violet-100/20 to-transparent pointer-events-none rounded-tr-xl transition-opacity duration-300',
                isScrolledHeader ? 'opacity-0' : 'opacity-100'
              )}
            />

            <div
              className={cn(
                'flex items-center justify-between gap-3 relative z-10 transition-all duration-300',
                isScrolledHeader ? 'pb-2' : 'flex-col sm:flex-row sm:items-center pb-4'
              )}
            >
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1
                    className={cn(
                      'font-display font-bold text-slate-900 tracking-tight transition-all duration-300 truncate',
                      isScrolledHeader ? 'text-lg sm:text-xl' : 'text-2xl sm:text-3xl'
                    )}
                  >
                    {searchQuery ? 'Search Results' : currentTag ? `#${currentTag}` : 'All Discussions'}
                  </h1>

                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono text-[11px] font-semibold border border-slate-200/70 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                    <span>{formatMetric(totalQuestions)}</span>
                  </span>
                </div>

                {/* Subtitle description collapses smoothly when scrolled */}
                <div
                  className={cn(
                    'transition-all duration-300 ease-out overflow-hidden',
                    isScrolledHeader ? 'max-h-0 opacity-0 mt-0' : 'max-h-16 opacity-100 mt-1'
                  )}
                >
                  <p className="text-xs sm:text-sm text-slate-500">
                    {searchQuery
                      ? `Showing query matches for "${searchQuery}" across title, body, and tags.`
                      : currentTag
                      ? `Showing community discussions tagged with #${currentTag}.`
                      : 'Explore, debug, and contribute solutions across the collective architecture stack.'}
                  </p>
                </div>
              </div>

              {/* Action Button: contracts slightly when sticky */}
              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <Button
                  variant="glow"
                  size={isScrolledHeader ? 'sm' : 'default'}
                  onClick={() => navigate('/ask')}
                  className={cn(
                    'gap-1.5 transition-all duration-300',
                    isScrolledHeader ? 'px-3 py-1.5 text-xs shadow-xs' : 'px-4 py-2'
                  )}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>{isScrolledHeader ? 'New' : 'New Discussion'}</span>
                </Button>
              </div>
            </div>

            {/* Filter & Sort Tab Toolbar */}
            <div
              className={cn(
                'flex flex-wrap items-center justify-between gap-2.5 transition-all duration-300 rounded-b-xl',
                isScrolledHeader
                  ? 'pt-2 border-t border-slate-100/80 -mx-4 sm:-mx-5 -mb-2.5 px-4 sm:px-5 py-2 bg-slate-50/50'
                  : 'pt-3.5 border-t border-slate-100 -mx-5 sm:-mx-6 -mb-5 sm:-mb-6 px-5 sm:px-6 py-3 bg-slate-50/70'
              )}
            >
              {/* Sort Tabs with animated pulse indicator */}
              <SortTabs currentSort={currentSort} onSortChange={handleSortChange} />

              <button
                type="button"
                onClick={() => setShowFilterPanel(!showFilterPanel)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors shadow-2xs cursor-pointer select-none ${
                  showFilterPanel || currentTag
                    ? 'bg-indigo-50 border-indigo-200 text-primary font-semibold'
                    : 'bg-white border-slate-200 text-slate-700 hover:text-primary hover:border-indigo-300'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Filter</span>
                {currentTag && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </button>
            </div>
          </div>

          {/* Active Filter Badges Bar (when search or tag is active) */}
          {(searchQuery || currentTag) && (
            <div className="flex items-center gap-2 p-3 bg-white border border-slate-200/80 rounded-xl text-xs text-slate-600 shadow-2xs">
              <span className="font-semibold text-slate-700">Active Filters:</span>
              {searchQuery && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-800 font-mono text-[11px]">
                  <span>search: "{searchQuery}"</span>
                  <X
                    className="w-3.5 h-3.5 cursor-pointer hover:text-rose-500"
                    onClick={() => updateQuery({ search: '' })}
                  />
                </span>
              )}
              {currentTag && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-mono text-[11px] font-semibold">
                  <span>#{currentTag}</span>
                  <X
                    className="w-3.5 h-3.5 cursor-pointer hover:text-rose-500"
                    onClick={() => updateQuery({ tag: '' })}
                  />
                </span>
              )}
              <button
                type="button"
                onClick={handleClearFilters}
                className="ml-auto text-primary hover:underline text-xs font-semibold cursor-pointer"
              >
                Reset all
              </button>
            </div>
          )}

          {/* Collapsible Filter Sub-Panel (Stitch design specification) */}
          {showFilterPanel && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4 animate-in fade-in-50 duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 text-xs">
                <div>
                  <span className="font-mono text-[11px] font-semibold text-slate-700 uppercase tracking-wider block mb-2">
                    Filter by
                  </span>
                  <div className="space-y-1.5 text-slate-600">
                    <label className="flex items-center gap-2 cursor-pointer hover:text-slate-900">
                      <input
                        type="checkbox"
                        checked={currentSort === 'unanswered'}
                        onChange={(e) => updateQuery({ sort: e.target.checked ? 'unanswered' : 'newest' })}
                        className="accent-primary rounded"
                      />
                      <span>No answers yet</span>
                    </label>
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[11px] font-semibold text-slate-700 uppercase tracking-wider block mb-2">
                    Sorted by
                  </span>
                  <div className="space-y-1.5 text-slate-600">
                    {['newest', 'votes', 'active'].map((s) => (
                      <label key={s} className="flex items-center gap-2 cursor-pointer hover:text-slate-900 capitalize">
                        <input
                          type="radio"
                          name="filter-sort"
                          checked={currentSort === s}
                          onChange={() => updateQuery({ sort: s })}
                          className="accent-primary"
                        />
                        <span>{s === 'votes' ? 'Highest score' : s === 'active' ? 'Most activity' : 'Date created'}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-mono text-[11px] font-semibold text-slate-700 uppercase tracking-wider block mb-2">
                    Tagged with
                  </span>
                  <form onSubmit={handleApplyFilterPanel} className="space-y-2">
                    <input
                      type="text"
                      value={customTagInput}
                      onChange={(e) => setCustomTagInput(e.target.value)}
                      placeholder="e.g. rust, react, mongodb..."
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-primary font-mono text-xs"
                    />
                    <div className="flex justify-end gap-2">
                      <Button type="submit" size="sm" variant="primary" className="h-7 text-xs">
                        Apply
                      </Button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* 4 FEED STATES: Loading, Error, Empty, Content */}
          {loading ? (
            <div className="space-y-4">
              <SkeletonLoader type="question-card" count={4} />
            </div>
          ) : error ? (
            <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 mx-auto flex items-center justify-center">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Failed to load questions
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  {error}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={fetchQuestions}
                className="gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry</span>
              </Button>
            </div>
          ) : questions.length === 0 ? (
            <EmptyState
              title={
                searchQuery
                  ? `No results for "${searchQuery}"`
                  : currentTag
                  ? `No discussions under #${currentTag}`
                  : 'No discussions found'
              }
              description={
                searchQuery || currentTag
                  ? 'Try broadening your search term or clearing active filters to see all community discussions.'
                  : 'Be the first developer to start a discussion!'
              }
              actionLabel={searchQuery || currentTag ? 'Clear All Filters' : 'New Discussion'}
              onAction={
                searchQuery || currentTag
                  ? handleClearFilters
                  : () => navigate('/ask')
              }
            />
          ) : (
            <div className="space-y-3.5">
              {questions.map((question) => (
                <QuestionCard
                  key={question._id}
                  question={question}
                  onTagClick={handleTagClick}
                />
              ))}

              {/* Pagination Bar matching Stitch specification */}
              {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-4 px-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage <= 1}
                      onClick={() => updateQuery({ page: currentPage - 1 })}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs hover:border-slate-300 transition-colors disabled:opacity-40 cursor-pointer shadow-2xs"
                    >
                      Prev
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                      const isActive = p === currentPage;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => updateQuery({ page: p })}
                          className={`w-8 h-8 rounded-lg font-mono text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                            isActive
                              ? 'bg-gradient-to-tr from-indigo-600 to-violet-600 text-white shadow-xs shadow-indigo-500/30'
                              : 'bg-white border border-slate-200 text-slate-700 hover:border-indigo-300 hover:text-primary shadow-2xs'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      disabled={currentPage >= totalPages}
                      onClick={() => updateQuery({ page: currentPage + 1 })}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs hover:border-slate-300 transition-colors disabled:opacity-40 cursor-pointer shadow-2xs"
                    >
                      Next
                    </button>
                  </div>

                  <div className="text-xs font-mono text-slate-400">
                    Page <span className="font-bold text-slate-700">{currentPage}</span> of{' '}
                    <span className="font-bold text-slate-700">{totalPages}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Right Sidebar Column (Docked to the right edge, Collapsible, Fits in 1 Screen) */}
        {rightSidebarOpen && (
          <div className="w-full lg:w-80 xl:w-84 2xl:w-96 shrink-0 sticky top-[68px] max-h-[calc(100vh-5rem)] overflow-hidden transition-all duration-300 animate-in fade-in-50">
            <RightSidebar onTagClick={handleTagClick} />
          </div>
        )}

        {/* Collapsed Right Rail Quick Re-open Handle */}
        {!rightSidebarOpen && (
          <button
            type="button"
            onClick={toggleRightSidebar}
            className="hidden lg:flex fixed right-0 top-24 z-20 items-center gap-1.5 py-1.5 px-2 bg-white hover:bg-slate-50 border border-r-0 border-slate-200/90 rounded-l-xl shadow-sm text-slate-500 hover:text-primary transition-all text-xs font-medium cursor-pointer group"
            title="Expand Community Context Rail (Ctrl+] )"
          >
            <PanelRightOpen className="w-4 h-4 text-slate-400 group-hover:text-primary" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider hidden group-hover:inline">Info</span>
          </button>
        )}
      </div>
    </div>
  );
}
