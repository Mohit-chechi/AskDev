# Component Kit Inventory & Contract

Every component listed below must be built and validated in all defined states in the `/style-guide` route **before** assembling full feature pages.

---

| Component | Props | States | Wrapped shadcn Primitive | Stitch Screen Implementation |
| :--- | :--- | :--- | :--- | :--- |
| **`Button`** | `variant` (primary, secondary, ghost, destructive, glow), `size` (sm, md, lg), `isLoading`, `children` | Default, Hover, Active, Disabled, Loading | `shadcn/ui/button` | Stitch `.glow-primary-btn` & secondary outline buttons |
| **`Input`** | `icon`, `error`, `shortcut`, standard HTML input props | Default, Hover, Focus (indigo ring), Error, Disabled | `shadcn/ui/input` | Stitch Search Bar (`/` kbd) & title input field |
| **`Textarea`** | `rows`, `error`, standard textarea props | Default, Focus, Error, Disabled | `shadcn/ui/textarea` | Stitch Question/Answer form textareas |
| **`Card`** | `interactive`, `variant` (default, flat, accepted), `children` | Default, Hover (lift -1px + soft shadow), Selected | `shadcn/ui/card` | Stitch `.feed-card` & hero containers |
| **`TagChip`** | `tag`, `count`, `removable`, `onRemove`, `clickable` | Default, Hover, Active, Removable | Custom primitive | Stitch pastel tag chips (`#react`, `#next.js`) |
| **`Avatar`** | `src`, `name`, `size` (sm, md, lg), `ring` | Default, Loading skeleton, Fallback initials | `shadcn/ui/avatar` | Stitch user avatars with `ring-2 ring-indigo-500/30` |
| **`Badge`** | `variant` (solved, trending, answered, unanswered, rep, demo), `children` | Default, Hover | `shadcn/ui/badge` | Stitch `Solved` green pill, `Trending` flame, `hub` pill |
| **`Tabs`** | `tabs` `[{ id, label, count }]`, `activeTab`, `onChange` | Default, Active (white pill + dot indicator), Hover | `shadcn/ui/tabs` | Stitch feed tabs (`Newest`, `Active`, `Most Voted`) |
| **`SortTabs`** | `currentSort`, `onSortChange` | Default, Active, Keyboard focused | Custom over Tabs | Stitch feed sort toolbar with live pulse indicator |
| **`VoteControl`** | `voteScore`, `myVote` (+1, -1, 0), `onVote`, `isAuthor`, `orientation` (vertical/horizontal) | Unvoted, Upvoted (accent), Downvoted (danger), Optimistic updating, 403 tooltip | Custom primitive | Stitch Question Detail left vote column |
| **`QuestionCard`** | `question` object (title, slug, body, author, tags, voteScore, answerCount, viewCount, acceptedAnswerId, createdAt) | Default, Hover (lift + glow), Solved state, Unanswered dashed state | Composite (Card, TagChip, Avatar, Badge) | Stitch primary feed item (`.feed-card`) |
| **`MarkdownRenderer`**| `content` (raw markdown string) | Clean rendered preview, syntax-highlighted code blocks, safe inline text | Custom (react-markdown + remark-gfm + rehype-highlight) | Stitch formatted body paragraphs and code snippets |
| **`EmptyState`** | `icon`, `title`, `description`, `actionLabel`, `onAction` | Standard centered display | Custom layout | Feed empty state, search no-results state |
| **`SkeletonLoader`**| `type` (question-card, detail, tag-card, text-line), `count` | Shimmer pulse animation | `shadcn/ui/skeleton` | Async loading lifecycle |
| **`PageHeader`** | `title`, `description`, `action`, `badge` | Standard responsive stack | Custom layout | Stitch "All Questions" header + total count pill |
| **`Navbar`** | `user`, `unreadNotificationsCount`, `onSearch` | Fixed top, blur backdrop, mobile responsive | Custom layout | Stitch top navigation bar with gradient accent line |
| **`Sidebar`** | `activeRoute`, `items` | Default, Active route highlight, Collapsed mobile drawer | Custom layout | Stitch left sidebar (`Feeds`, `Community`, Hub Activity) |
| **`NotificationBell`**| `unreadCount`, `notifications[]`, `onMarkRead`, `onMarkAllRead` | Idle, Unread badge dot, Open dropdown, Empty | `shadcn/ui/dropdown-menu` | Stitch top-bar bell with pink unread badge |
| **`Toast`** | Integrated Sonner instance (`toast.success`, `toast.error`, `toast.info`) | Slide-in, Auto-dismiss, Dismiss button | `shadcn/ui/sonner` | Vote feedback, copy code feedback, error toasts |
