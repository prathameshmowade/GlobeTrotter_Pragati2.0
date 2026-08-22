'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/auth-store';
import { formatDate } from '@/lib/utils';
import type { CommunityPost, Trip } from '@/types';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Users,
  Heart,
  MessageCircle,
  Share2,
  Send,
  Loader2,
  Globe,
  Image as ImageIcon,
  MapPin,
  Sparkles,
  Info,
  Check,
} from 'lucide-react';

export default function CommunityPage() {
  const { user } = useAuthStore();
  const [posts, setPosts] = useState<(CommunityPost & { profile?: { full_name: string; avatar_url: string | null }; trip?: Trip })[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Wireframe Filter & Search States
  const [searchQuery, setSearchQuery] = useState('');
  const [groupBy, setGroupBy] = useState<'all' | 'destination' | 'likes'>('all');
  const [filterType, setFilterType] = useState<'all' | 'with-photos' | 'popular'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'likes' | 'title'>('recent');

  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from('community_posts')
      .select('*, profile:profiles(full_name, avatar_url), trip:trips(name)')
      .order('created_at', { ascending: false });
    if (data) setPosts(data as typeof posts);
    setIsLoading(false);
  };

  const handlePost = async () => {
    if (!newTitle.trim() || !newContent.trim() || !user) return;
    setIsPosting(true);

    const supabase = createClient();
    await supabase.from('community_posts').insert({
      user_id: user.id,
      title: newTitle.trim(),
      content: newContent.trim(),
      image_url: imageUrl.trim() || null,
    });

    setNewTitle('');
    setNewContent('');
    setImageUrl('');
    setShowImageInput(false);
    setIsPosting(false);
    await fetchPosts();
  };

  const handleLike = async (postId: string, currentLikes: number) => {
    if (likedPosts.has(postId)) return;
    
    setLikedPosts(new Set([...likedPosts, postId]));
    const supabase = createClient();
    await supabase
      .from('community_posts')
      .update({ likes_count: currentLikes + 1 })
      .eq('id', postId);
    
    setPosts(posts.map(p => p.id === postId ? { ...p, likes_count: p.likes_count + 1 } : p));
  };

  const handleSharePost = async (postId: string, title: string) => {
    await navigator.clipboard.writeText(`${window.location.origin}/community#${postId}`);
    setCopiedPostId(postId);
    setTimeout(() => setCopiedPostId(null), 2000);
  };

  // Filter & Search
  let filtered = posts.filter(p => {
    const matchesSearch = 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.trip?.name || '').toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (filterType === 'with-photos' && !p.image_url) return false;
    if (filterType === 'popular' && p.likes_count < 10) return false;

    return true;
  });

  // Sort
  filtered = [...filtered].sort((a, b) => {
    if (sortBy === 'likes') return b.likes_count - a.likes_count;
    if (sortBy === 'title') return a.title.localeCompare(b.title);
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Wireframe Header Callout */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/80 via-purple-50/60 to-pink-50/80 border border-blue-100 flex items-start gap-3">
        <div className="w-8 h-8 rounded-xl bg-blue-600 flex items-center justify-center text-white flex-shrink-0 mt-0.5">
          <Info className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-gray-800">Community Section</h2>
          <p className="text-xs text-gray-600 leading-relaxed mt-0.5">
            Where all travelers share experiences, tips, and photos about trips and activities.
            Use the search bar, group by, filter, and sort options to find exact recommendations for your next itinerary.
          </p>
        </div>
      </div>

      {/* Screen 10 Wireframe: Top Search & Filters Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search bar ...."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field !pl-10 text-sm py-2"
          />
        </div>
        <button
          onClick={() => setGroupBy(groupBy === 'all' ? 'destination' : groupBy === 'destination' ? 'likes' : 'all')}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" /> Group by: {groupBy}
        </button>
        <button
          onClick={() => setFilterType(filterType === 'all' ? 'with-photos' : filterType === 'with-photos' ? 'popular' : 'all')}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" /> Filter: {filterType}
        </button>
        <button
          onClick={() => setSortBy(sortBy === 'recent' ? 'likes' : sortBy === 'likes' ? 'title' : 'recent')}
          className="btn-secondary flex items-center gap-1.5 text-xs py-2 px-3"
        >
          <ArrowUpDown className="w-3.5 h-3.5" /> Sort by: {sortBy}
        </button>
      </div>

      {/* Screen 10 Title: Community Tab */}
      <div className="flex items-center justify-between pt-1">
        <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <Users className="w-6 h-6 text-blue-500" />
          Community tab
        </h1>
        <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-600">
          {filtered.length} Posts
        </span>
      </div>

      {/* Create Post Section */}
      <div className="glass-card rounded-2xl p-5 shadow-sm border border-gray-100">
        <div className="flex items-start gap-4">
          {/* User Circular Avatar */}
          <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-md shadow-blue-500/20">
            {user?.full_name?.charAt(0)?.toUpperCase() || 'T'}
          </div>

          <div className="flex-1 space-y-3">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Post title (e.g. Hidden gems in Rome or Budget tips)..."
              className="input-field text-sm font-semibold"
            />
            <textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Share your travel experience, itinerary highlights, or activity reviews..."
              className="input-field text-sm resize-none"
              rows={3}
            />

            {showImageInput && (
              <div className="animate-scale-in">
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Paste image URL (e.g. https://images.unsplash.com/...)"
                  className="input-field text-xs py-2"
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => setShowImageInput(!showImageInput)}
                className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors ${
                  showImageInput ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {showImageInput ? 'Cancel Image' : 'Attach Image URL'}
              </button>

              <button
                onClick={handlePost}
                disabled={!newTitle.trim() || !newContent.trim() || isPosting}
                className="btn-primary text-xs py-2 px-5 flex items-center gap-1.5 disabled:opacity-50"
              >
                {isPosting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                Share Experience
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Screen 10 Post Feed: Circular Avatar on Left, Clean Post Card on Right */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-4">
              <div className="w-12 h-12 rounded-full skeleton flex-shrink-0" />
              <div className="flex-1 h-44 rounded-2xl skeleton" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Globe className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <h3 className="font-semibold text-gray-700">No community posts match your filter</h3>
          <p className="text-xs text-gray-400 mt-1">Try changing search query or be the first to share an experience!</p>
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((post) => {
            const hasLiked = likedPosts.has(post.id);
            return (
              <div key={post.id} id={post.id} className="flex items-start gap-4 animate-slide-up">
                {/* Screen 10 Left: Circular Avatar */}
                <div className="w-12 h-12 rounded-full gradient-cool flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow-md shadow-cyan-500/20">
                  {post.profile?.full_name?.charAt(0)?.toUpperCase() || 'T'}
                </div>

                {/* Screen 10 Right: Rectangular Card Content */}
                <div className="flex-1 glass-card rounded-2xl p-5 shadow-sm border border-gray-100 hover:border-blue-200 transition-all">
                  {/* Author Meta */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-gray-800 text-sm">
                        {post.profile?.full_name || 'Traveler'}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        · {formatDate(post.created_at)}
                      </span>
                    </div>

                    {post.trip && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-600 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {post.trip.name}
                      </span>
                    )}
                  </div>

                  {/* Title & Body */}
                  <h3 className="font-bold text-gray-900 text-base mb-1.5">
                    {post.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {post.content}
                  </p>

                  {/* Post Image */}
                  {post.image_url && (
                    <div className="mt-3 rounded-xl overflow-hidden max-h-72 border border-gray-100">
                      <img
                        src={post.image_url}
                        alt=""
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}

                  {/* Actions Bar */}
                  <div className="flex items-center gap-6 mt-4 pt-3 border-t border-gray-100">
                    <button
                      onClick={() => handleLike(post.id, post.likes_count)}
                      className={`flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                        hasLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${hasLiked ? 'fill-red-500 text-red-500' : ''}`} />
                      <span>{post.likes_count} Likes</span>
                    </button>

                    <button
                      className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-blue-600 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Comment</span>
                    </button>

                    <button
                      onClick={() => handleSharePost(post.id, post.title)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-green-600 transition-colors ml-auto"
                    >
                      {copiedPostId === post.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-green-600" />
                          <span className="text-green-600">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Share</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
