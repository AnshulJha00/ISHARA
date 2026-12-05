import { useState, type FormEvent } from 'react';
import { Calendar, Heart, MessageSquare, Send, Users } from 'lucide-react';
import { COMMUNITY_POSTS, UPCOMING_EVENTS } from '../data/mockPages';
import type { CommunityPost } from '../types';

export function CommunityPage() {
  const [posts, setPosts] = useState<CommunityPost[]>(COMMUNITY_POSTS);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleCreatePost = (e: FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;

    const created: CommunityPost = {
      id: `post-${Date.now()}`,
      author: 'Anshul',
      role: 'Ishara Contributor',
      avatarInitials: 'AN',
      avatarColor: 'bg-blue-600',
      timeAgo: 'Just now',
      tag: 'Discussion',
      title: newTitle.trim(),
      body: newBody.trim(),
      likes: 1,
      replies: 0,
    };
    setPosts((prev) => [created, ...prev]);
    setNewTitle('');
    setNewBody('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Ishara Community
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Connect with educators, Deaf advocates, and students building inclusive tools.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Feed */}
        <div className="lg:col-span-8 space-y-4">
          {/* Quick Post Composer */}
          <form
            onSubmit={handleCreatePost}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-5 space-y-3"
          >
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              Share a tip or question
            </div>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Topic title (e.g. Regional variations for Thank You)"
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
            <textarea
              rows={2}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Write your thoughts for the community..."
              className="w-full px-3.5 py-2 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30 resize-none"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2F6FED] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Post Update
              </button>
            </div>
          </form>

          {/* Discussion Posts */}
          {posts.map((post) => {
            const liked = likedIds.includes(post.id);
            const displayLikes = post.likes + (liked ? 1 : 0);

            return (
              <article
                key={post.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full ${post.avatarColor} text-white text-xs font-bold flex items-center justify-center`}
                    >
                      {post.avatarInitials}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {post.author}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {post.role} • {post.timeAgo}
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-[#2F6FED] dark:bg-blue-950/60 dark:text-blue-300">
                    {post.tag}
                  </span>
                </div>

                <h2 className="text-base font-bold text-slate-900 dark:text-white mt-3.5">
                  {post.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {post.body}
                </p>

                <div className="flex items-center gap-5 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <button
                    type="button"
                    onClick={() => handleToggleLike(post.id)}
                    className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      liked ? 'text-rose-600 dark:text-rose-400 font-semibold' : 'hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                    <span>{displayLikes}</span>
                  </button>
                  <span className="inline-flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4" />
                    <span>{post.replies} replies</span>
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Right Sidebar: Upcoming Workshops */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-5">
            <div className="flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-[#1B8A6B]" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Upcoming Workshops
              </h2>
            </div>

            <div className="space-y-3">
              {UPCOMING_EVENTS.map((ev) => (
                <div
                  key={ev.id}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70"
                >
                  <div className="text-xs font-semibold text-[#2F6FED] dark:text-blue-400">
                    {ev.format}
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {ev.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {ev.date}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-2">
                    <Users className="w-3.5 h-3.5" />
                    <span>{ev.attendees} registered</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
