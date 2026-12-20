import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Mail, MapPin, MessageSquare, Phone, Search, UtensilsCrossed, X } from 'lucide-react';
import type { AppSection, BlogCategory, BlogPostRecord } from '../types';
import { HERO_IMAGE_PATH } from '../data/seedBlogPosts';
import {
  BLOG_CATEGORIES,
  RESTAURANT_CONTACT,
  SOCIAL_CHANNELS,
  filterBlogPosts,
  formatShortDate,
} from '../utils/crmLogic';

interface BlogSectionProps {
  posts: BlogPostRecord[];
  loading: boolean;
  onNavigate: (section: AppSection) => void;
}

export const BlogSection: React.FC<BlogSectionProps> = ({
  posts,
  loading,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>('All');
  const [activePost, setActivePost] = useState<BlogPostRecord | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!activePost) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePost(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePost]);

  const filteredPosts = useMemo(
    () =>
      filterBlogPosts(posts, {
        query: searchQuery,
        category: selectedCategory,
      }),
    [posts, searchQuery, selectedCategory]
  );

  const featuredPost = useMemo(
    () => filteredPosts.find((p) => p.featured) || filteredPosts[0] || null,
    [filteredPosts]
  );

  const secondaryPosts = useMemo(
    () => filteredPosts.filter((p) => p.id !== featuredPost?.id),
    [filteredPosts, featuredPost]
  );

  const markImageFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <div className="space-y-16">
      {/* Editorial Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2 space-y-8">
            <div className="space-y-5">
              <p className="text-xs font-medium text-[#1B4D3E]">
                Emily Restaurant · Seasonal Journal &amp; Live Concierge
              </p>
              <h1
                className="font-editorial font-semibold text-[#161816] tracking-tight leading-[1.06]"
                style={{ fontSize: 'clamp(2.35rem, 4vw, 3.65rem)', textWrap: 'balance' }}
              >
                Wood-fired dining, morning sourdough, and stories from the pass.
              </h1>
              <p className="text-base text-[#575B56] leading-relaxed max-w-md">
                Read dispatches from Chef Emily Laurent, chat live with our dining room concierge,
                or submit a private table inquiry directly to our guest team.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('chat')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                Open Live Chat
              </button>
              <button
                type="button"
                onClick={() => onNavigate('leads')}
                className="inline-flex items-center px-5 py-2.5 text-sm font-medium bg-white text-[#161816] border border-[#E5E3DD] rounded-lg hover:bg-[#F3F2EF] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Request a Table Lead
              </button>
              <a
                href="#contact-us-section"
                className="inline-flex items-center gap-1 px-2 py-2 text-xs font-medium text-[#1B4D3E] hover:underline whitespace-nowrap shrink-0"
              >
                <span>Visit or Contact</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-xl overflow-hidden border border-[#E5E3DD] bg-[#EAE7E0]">
              {!failedImages['hero'] ? (
                <img
                  src={HERO_IMAGE_PATH}
                  alt="Emily Restaurant sunlit oak dining room during golden hour"
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed('hero')}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EFECE6] to-[#E0DDD5] text-[#575B56] p-8">
                  <UtensilsCrossed className="w-10 h-10 mb-3 text-[#1B4D3E]" />
                  <span className="font-editorial text-2xl text-[#161816]">Emily Restaurant</span>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-6">
                <p className="text-xs text-white/85">
                  Winter Dining Room · Open Wednesday through Sunday
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Service Features Bento Grid */}
      <section id="features" aria-labelledby="features-heading" className="max-w-6xl mx-auto px-6">
        <div className="border-t border-[#E5E3DD] pt-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2
                id="features-heading"
                className="font-editorial text-3xl font-semibold text-[#161816]"
              >
                Hospitality &amp; Dining Services
              </h2>
              <p className="text-sm text-[#575B56] max-w-xl">
                Every dining experience at Emily Restaurant combines wood-fired craft with direct,
                human-led guest service from first inquiry to dessert.
              </p>
            </div>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1B4D3E] hover:underline whitespace-nowrap shrink-0"
            >
              <span>See How It Works</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 bg-white border border-[#E5E3DD] rounded-xl p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <div className="space-y-2.5">
                <p className="text-xs font-mono tabular-nums text-[#1B4D3E]">
                  01. Wood-Fired Tasting Kitchen
                </p>
                <h3 className="font-editorial text-2xl font-semibold text-[#161816]">
                  Seasonal Menus &amp; Morning Sourdough Atelier
                </h3>
                <p className="text-sm text-[#575B56] leading-relaxed">
                  Tasting courses cooked over seasoned white oak embers, paired with stone-deck
                  naturally leavened bread and cool-climate cellar pours.
                </p>
              </div>
              <div>
                <a
                  href="#journal"
                  onClick={() => setSelectedCategory('Seasonal Menu')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4D3E] hover:underline"
                >
                  <span>Explore Seasonal Dispatches</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="md:col-span-5 bg-white border border-[#E5E3DD] rounded-xl p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <div className="space-y-2.5">
                <p className="text-xs font-mono tabular-nums text-[#1B4D3E]">
                  02. Real-Time Concierge
                </p>
                <h3 className="font-editorial text-2xl font-semibold text-[#161816]">
                  Direct Live Chat With Our Floor Team
                </h3>
                <p className="text-sm text-[#575B56] leading-relaxed">
                  Coordinate same-week seating, cellar recommendations, or seating questions
                  directly with our dining room host.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('chat')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
                >
                  <span>Open Live Concierge</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="md:col-span-5 bg-white border border-[#E5E3DD] rounded-xl p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <div className="space-y-2.5">
                <p className="text-xs font-mono tabular-nums text-[#1B4D3E]">
                  03. Private Suppers &amp; Buyouts
                </p>
                <h3 className="font-editorial text-2xl font-semibold text-[#161816]">
                  Long-Table Celebrations Up to 36 Guests
                </h3>
                <p className="text-sm text-[#575B56] leading-relaxed">
                  Custom printed tasting menus, magnum cellar pairings, and dedicated hearth service
                  tailored to your gathering.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('leads')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
                >
                  <span>Submit Event Inquiry</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="md:col-span-7 bg-white border border-[#E5E3DD] rounded-xl p-7 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <div className="space-y-2.5">
                <p className="text-xs font-mono tabular-nums text-[#1B4D3E]">
                  04. Self-Managed Guest Profiles
                </p>
                <h3 className="font-editorial text-2xl font-semibold text-[#161816]">
                  Saved Dietary Preferences &amp; Table Notes
                </h3>
                <p className="text-sm text-[#575B56] leading-relaxed">
                  Maintain your personal guest record, preferred contact channel, allergies, and
                  tasting notifications in one secure profile.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onNavigate('account')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
                >
                  <span>Manage Guest Account</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" aria-labelledby="how-it-works-heading" className="max-w-6xl mx-auto px-6">
        <div className="bg-[#F3F2EF]/75 border border-[#E5E3DD] rounded-2xl p-8 sm:p-10 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2
                id="how-it-works-heading"
                className="font-editorial text-3xl font-semibold text-[#161816]"
              >
                How It Works
              </h2>
              <p className="text-sm text-[#575B56] max-w-xl">
                Three clear steps from exploring seasonal menus to sitting down at our Menlo Park
                dining room.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="px-4 py-2 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start a Table Request
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-3 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <p className="font-mono text-xs font-semibold tabular-nums text-[#1B4D3E]">Step 01</p>
              <h3 className="text-base font-semibold text-[#161816]">Explore Menus &amp; Stories</h3>
              <p className="text-xs text-[#575B56] leading-relaxed">
                Read weekly kitchen dispatches, cellar pairings, and private dining availability in
                our culinary journal.
              </p>
            </div>

            <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-3 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <p className="font-mono text-xs font-semibold tabular-nums text-[#1B4D3E]">Step 02</p>
              <h3 className="text-base font-semibold text-[#161816]">Message or Submit a Lead</h3>
              <p className="text-xs text-[#575B56] leading-relaxed">
                Share your party size and preferred date via the lead form, Live Chat, or WhatsApp
                on 0601375180.
              </p>
            </div>

            <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-3 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <p className="font-mono text-xs font-semibold tabular-nums text-[#1B4D3E]">Step 03</p>
              <h3 className="text-base font-semibold text-[#161816]">Arrive in Menlo Park</h3>
              <p className="text-xs text-[#575B56] leading-relaxed">
                Join us on Pigeon Street with your table preferences, allergies, and wine notes
                prepared before arrival.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Grid */}
      <section id="benefits" aria-labelledby="benefits-heading" className="max-w-6xl mx-auto px-6">
        <div className="space-y-6">
          <div className="space-y-2">
            <h2
              id="benefits-heading"
              className="font-editorial text-3xl font-semibold text-[#161816]"
            >
              Why Guests Choose Emily Restaurant
            </h2>
            <p className="text-sm text-[#575B56] max-w-xl">
              Practical hospitality benefits designed for relaxed evening dining and seamless group
              celebrations.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-2.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <p className="text-sm font-semibold text-[#161816]">Direct Human Response</p>
              <p className="text-xs text-[#575B56] leading-relaxed">
                Connect straight with our dining room desk via Live Chat, WhatsApp, or email with
                zero automated call queues.
              </p>
            </div>

            <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-2.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <p className="text-sm font-semibold text-[#161816]">Peak-Harvest Sourcing</p>
              <p className="text-xs text-[#575B56] leading-relaxed">
                Weekly menu rotations built around small-farm produce, heritage grains, and whole
                wood-fired cuts.
              </p>
            </div>

            <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-2.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <p className="text-sm font-semibold text-[#161816]">Saved Dietary Care</p>
              <p className="text-xs text-[#575B56] leading-relaxed">
                Record allergies and seating preferences once in your account so every visit starts
                seamlessly.
              </p>
            </div>

            <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 space-y-2.5 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <p className="text-sm font-semibold text-[#161816]">Private Event Clarity</p>
              <p className="text-xs text-[#575B56] leading-relaxed">
                Tracked inquiry stages from New to Booked with transparent menu planning and cellar
                pairings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Category Filter Toolbar + Culinary Journal */}
      <section id="journal" className="max-w-6xl mx-auto px-6 space-y-8">
        <div className="border-y border-[#E5E3DD] py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search
              className="w-4 h-4 text-[#575B56] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <label htmlFor="blog-search-input" className="sr-only">
              Search culinary journal articles
            </label>
            <input
              id="blog-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search recipes, wine notes, events..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-[#E5E3DD] rounded-lg text-[#161816] placeholder:text-[#8A8E88] focus:outline-none focus:ring-2 focus:ring-[#1B4D3E]/25 focus:border-[#1B4D3E]"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter journal by category"
            className="flex flex-wrap items-center gap-1.5 bg-[#F3F2EF] p-1 rounded-lg"
          >
            {BLOG_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white text-[#161816] shadow-xs'
                      : 'text-[#575B56] hover:text-[#161816]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Loading State */}
        {loading && posts.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8" aria-busy="true">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="border border-[#E5E3DD] bg-white rounded-xl overflow-hidden animate-pulse"
              >
                <div className="h-64 bg-[#EAE7E0]" />
                <div className="p-6 space-y-3">
                  <div className="h-3 w-40 bg-[#EAE7E0] rounded" />
                  <div className="h-6 w-3/4 bg-[#EAE7E0] rounded" />
                  <div className="h-4 w-full bg-[#EAE7E0] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="bg-white border border-[#E5E3DD] rounded-xl p-12 text-center space-y-3">
            <h2 className="text-2xl font-semibold text-[#161816]">No matching stories</h2>
            <p className="text-sm text-[#575B56] max-w-md mx-auto">
              No journal articles matched your search or category selection. Reset filters to view
              all dispatches from Emily Restaurant.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="px-4 py-2 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors cursor-pointer"
            >
              Reset Journal Filters
            </button>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Featured Article */}
            {featuredPost && (
              <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white border border-[#E5E3DD] rounded-xl overflow-hidden items-stretch transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
                <div className="lg:col-span-6 h-72 lg:h-auto min-h-[300px] bg-[#EAE7E0]">
                  {featuredPost.coverImage && !failedImages[featuredPost.id] ? (
                    <img
                      src={featuredPost.coverImage}
                      alt={featuredPost.title}
                      referrerPolicy="no-referrer"
                      onError={() => markImageFailed(featuredPost.id)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F3F2EF] to-[#E5E3DD] text-[#575B56] p-8">
                      <UtensilsCrossed className="w-8 h-8 mb-2 text-[#1B4D3E]" />
                      <span className="font-editorial text-lg text-[#161816]">
                        {featuredPost.category}
                      </span>
                    </div>
                  )}
                </div>
                <div className="lg:col-span-6 p-8 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#575B56]">
                      <span className="font-medium text-[#1B4D3E]">{featuredPost.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(featuredPost.createdAtMs)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{featuredPost.readTimeMinutes} min read</span>
                    </div>
                    <h2
                      className="font-editorial text-3xl font-semibold text-[#161816] leading-tight"
                      style={{ textWrap: 'balance' }}
                    >
                      {featuredPost.title}
                    </h2>
                    <p className="text-sm text-[#575B56] leading-relaxed">{featuredPost.excerpt}</p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-[#E5E3DD]">
                    <span className="text-xs text-[#575B56]">By {featuredPost.authorName}</span>
                    <button
                      type="button"
                      onClick={() => setActivePost(featuredPost)}
                      className="px-4 py-2 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-colors cursor-pointer"
                    >
                      Read Dispatch
                    </button>
                  </div>
                </div>
              </article>
            )}

            {/* Secondary Grid */}
            {secondaryPosts.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {secondaryPosts.map((post) => (
                  <article
                    key={post.id}
                    className="bg-white border border-[#E5E3DD] rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40"
                  >
                    <div>
                      <div className="h-52 bg-[#EAE7E0] overflow-hidden">
                        {post.coverImage && !failedImages[post.id] ? (
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            referrerPolicy="no-referrer"
                            onError={() => markImageFailed(post.id)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F3F2EF] to-[#E5E3DD] text-[#575B56] p-6">
                            <UtensilsCrossed className="w-7 h-7 mb-2 text-[#1B4D3E]" />
                            <span className="text-xs font-medium">{post.category}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-6 space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#575B56]">
                          <span className="font-medium text-[#1B4D3E]">{post.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatShortDate(post.createdAtMs)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{post.readTimeMinutes} min read</span>
                        </div>
                        <h3 className="font-editorial text-2xl font-semibold text-[#161816] leading-snug">
                          {post.title}
                        </h3>
                        <p className="text-sm text-[#575B56] leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      </div>
                    </div>

                    <div className="px-6 py-4 border-t border-[#E5E3DD] flex items-center justify-between">
                      <span className="text-xs text-[#575B56]">By {post.authorName}</span>
                      <button
                        type="button"
                        onClick={() => setActivePost(post)}
                        className="text-xs font-semibold text-[#1B4D3E] hover:underline cursor-pointer"
                      >
                        Read Article
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Social Media Integration Directory */}
      <section className="max-w-6xl mx-auto px-6">
        <div className="border-t border-[#E5E3DD] pt-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2 className="font-editorial text-3xl font-semibold text-[#161816]">
                Connect Across Social Channels
              </h2>
              <p className="text-sm text-[#575B56] max-w-xl">
                Follow Emily Restaurant for daily harvest arrivals, hearth reels, and seasonal
                tasting releases across every platform.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('leads')}
              className="px-4 py-2 text-xs font-medium text-[#161816] bg-white border border-[#E5E3DD] rounded-lg hover:bg-[#F3F2EF] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tell Us Where You Found Us
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {SOCIAL_CHANNELS.map((channel) => (
              <a
                key={channel.id}
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-white border border-[#E5E3DD] rounded-xl p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#161816] group-hover:text-[#1B4D3E]">
                      {channel.name}
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 text-[#8A8E88] group-hover:text-[#1B4D3E]"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-xs font-mono text-[#1B4D3E]">{channel.handle}</p>
                </div>
                <p className="text-xs text-[#575B56] leading-relaxed">{channel.tagline}</p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section
        id="contact-us-section"
        aria-labelledby="contact-us-heading"
        className="max-w-6xl mx-auto px-6"
      >
        <div className="border-t border-[#E5E3DD] pt-12 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <h2
                id="contact-us-heading"
                className="font-editorial text-3xl font-semibold text-[#161816]"
              >
                Contact Us
              </h2>
              <p className="text-sm text-[#575B56] max-w-xl">
                Visit Emily Restaurant in Menlo Park, Pretoria, message us on WhatsApp, or reach our
                hospitality desk directly by email.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('chat')}
                className="px-4 py-2 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Open Live Chat
              </button>
              <button
                type="button"
                onClick={() => onNavigate('leads')}
                className="px-4 py-2 text-xs font-medium text-[#161816] bg-white border border-[#E5E3DD] rounded-lg hover:bg-[#F3F2EF] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Request a Table
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-[#575B56]">
                  <span>Location</span>
                  <MapPin className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
                </div>
                <p className="text-base font-semibold text-[#161816]">
                  {RESTAURANT_CONTACT.location}
                </p>
              </div>
              <p className="text-xs text-[#575B56]">{RESTAURANT_CONTACT.hours}</p>
            </div>

            <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-[#575B56]">
                  <span>Phone / WhatsApp</span>
                  <Phone className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
                </div>
                <a
                  href={RESTAURANT_CONTACT.phoneHref}
                  className="inline-block text-base font-semibold font-mono tabular-nums text-[#161816] hover:text-[#1B4D3E] transition-colors"
                >
                  {RESTAURANT_CONTACT.phoneDisplay}
                </a>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                <a
                  href={RESTAURANT_CONTACT.phoneHref}
                  className="text-[#1B4D3E] hover:underline whitespace-nowrap"
                >
                  Call Directly
                </a>
                <a
                  href={RESTAURANT_CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#1B4D3E] hover:underline whitespace-nowrap"
                >
                  <span>WhatsApp</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="bg-white border border-[#E5E3DD] rounded-xl p-6 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4D3E]/40">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-[#575B56]">
                  <span>Email Address</span>
                  <Mail className="w-4 h-4 text-[#1B4D3E]" aria-hidden="true" />
                </div>
                <a
                  href={RESTAURANT_CONTACT.emailHref}
                  className="inline-block text-base font-semibold text-[#161816] hover:text-[#1B4D3E] transition-colors break-all"
                >
                  {RESTAURANT_CONTACT.email}
                </a>
              </div>
              <p className="text-xs text-[#575B56]">
                Reservations, private dining, and hospitality inquiries
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Article Reader Modal */}
      {activePost && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-reader-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setActivePost(null)}
        >
          <div
            className="bg-[#FAF9F7] border border-[#E5E3DD] rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-[#FAF9F7]/95 backdrop-blur-xs border-b border-[#E5E3DD] px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[#575B56]">
                <span className="font-medium text-[#1B4D3E]">{activePost.category}</span>
                <span aria-hidden="true">·</span>
                <span>{formatShortDate(activePost.createdAtMs)}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{activePost.readTimeMinutes} min read</span>
              </div>
              <button
                type="button"
                aria-label="Close article reader"
                onClick={() => setActivePost(null)}
                className="p-1.5 rounded-lg text-[#575B56] hover:bg-[#F3F2EF] hover:text-[#161816] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {activePost.coverImage && !failedImages[activePost.id] && (
              <div className="h-64 sm:h-72 bg-[#EAE7E0]">
                <img
                  src={activePost.coverImage}
                  alt={activePost.title}
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed(activePost.id)}
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-8 space-y-6">
              <div className="space-y-2">
                <h2
                  id="article-reader-title"
                  className="font-editorial text-3xl sm:text-4xl font-semibold text-[#161816] leading-tight"
                >
                  {activePost.title}
                </h2>
                <p className="text-xs text-[#575B56]">Written by {activePost.authorName}</p>
              </div>

              <div className="space-y-4 text-[15px] text-[#2D312E] leading-relaxed">
                {activePost.content.split('\n\n').map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="pt-6 border-t border-[#E5E3DD] flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActivePost(null);
                    onNavigate('chat');
                  }}
                  className="px-4 py-2 text-xs font-medium bg-[#1B4D3E] text-white rounded-lg hover:bg-[#143A2F] cursor-pointer"
                >
                  Ask Our Concierge About This Story
                </button>
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  className="px-4 py-2 text-xs font-medium text-[#575B56] hover:text-[#161816] cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
