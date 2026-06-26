import React, { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { 
  Search, 
  Briefcase, 
  Award, 
  FileCheck, 
  Landmark, 
  Newspaper, 
  Filter, 
  Calendar, 
  Eye, 
  ArrowUpDown,
  BookOpen
} from "lucide-react";
import { fetchPublishedPosts, fetchCategories, fetchAppSettings } from "../lib/db";
import { Post, Category, AppSettings } from "../types";
import AdRenderer from "../components/AdRenderer";

export default function JobsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // States for local filter selection
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [selectedType, setSelectedType] = useState(searchParams.get("type") || "all");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "all");
  const [sortBy, setSortBy] = useState<"newest" | "views">("newest");

  useEffect(() => {
    async function loadData() {
      try {
        const [fetchedPosts, fetchedCats, fetchedSettings] = await Promise.all([
          fetchPublishedPosts(),
          fetchCategories(),
          fetchAppSettings(),
        ]);
        setPosts(fetchedPosts);
        setCategories(fetchedCats);
        setSettings(fetchedSettings);
      } catch (error) {
        console.error("Error loading directory data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Sync params from URL to local state when URL changes
  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");
    setSelectedType(searchParams.get("type") || "all");
    setSelectedCategory(searchParams.get("category") || "all");
  }, [searchParams]);

  // Handle local changes and update URL search query
  const applyFilters = (updates: { search?: string; type?: string; category?: string }) => {
    const newParams = new URLSearchParams(searchParams);
    
    if (updates.search !== undefined) {
      if (updates.search) newParams.set("search", updates.search);
      else newParams.delete("search");
    }
    if (updates.type !== undefined) {
      if (updates.type !== "all") newParams.set("type", updates.type);
      else newParams.delete("type");
    }
    if (updates.category !== undefined) {
      if (updates.category !== "all") newParams.set("category", updates.category);
      else newParams.delete("category");
    }
    
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilters({ search: searchQuery });
  };

  // Filter & Sort actual posts in memory
  const filteredPosts = posts
    .filter((post) => {
      // Type matching
      if (selectedType !== "all" && post.type !== selectedType) return false;

      // Category matching
      if (selectedCategory !== "all" && post.category !== selectedCategory) return false;

      // Keyword matching
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const inTitle = post.title.toLowerCase().includes(query);
        const inContent = post.content.toLowerCase().includes(query);
        const inBoard = post.board?.toLowerCase().includes(query) || false;
        if (!inTitle && !inContent && !inBoard) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === "views") {
        return (b.views || 0) - (a.views || 0);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  const getPostIcon = (type: string) => {
    switch (type) {
      case "job": return <Briefcase className="h-5 w-5 text-blue-600" />;
      case "result": return <Award className="h-5 w-5 text-emerald-600" />;
      case "admit_card": return <FileCheck className="h-5 w-5 text-amber-600" />;
      case "scheme": return <Landmark className="h-5 w-5 text-indigo-600" />;
      default: return <Newspaper className="h-5 w-5 text-rose-600" />;
    }
  };

  const formatBadge = (type: string) => {
    switch (type) {
      case "job": return "Govt Job";
      case "result": return "Result";
      case "admit_card": return "Admit Card";
      case "scheme": return "Scheme";
      default: return "News";
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedType("all");
    setSelectedCategory("all");
    setSearchParams(new URLSearchParams());
  };

  const getPageMeta = () => {
    let title = "Educational updates Directory";
    let desc = "Find and explore current recruitment news, results, admit cards, and schemes.";
    
    const parts: string[] = [];
    if (selectedType !== "all") {
      parts.push(formatBadge(selectedType) + "s");
    }
    if (selectedCategory !== "all") {
      parts.push(selectedCategory);
    }
    if (searchQuery) {
      parts.push(`Search: "${searchQuery}"`);
    }

    if (parts.length > 0) {
      title = `${parts.join(" | ")} - Directory`;
      desc = `Explore filtered results for ${parts.join(", ")} on ${settings?.websiteTitle || "Code Circuit"}. Find active postings, qualifications, dates, and direct application links.`;
    } else {
      title = `Sarkari Exam Directory | ${settings?.websiteTitle || "Code Circuit"}`;
      desc = `Full directory of ${settings?.websiteTitle || "Code Circuit"}. Browse active government jobs, sarkari exam results, admit cards, social welfare schemes, and educational news.`;
    }

    return { title, desc };
  };

  const { title: metaTitle, desc: metaDesc } = getPageMeta();

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16 font-sans">
      <Helmet>
        <title>{metaTitle}</title>
        <meta name="description" content={metaDesc} />
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={metaDesc} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={metaTitle} />
        <meta name="twitter:description" content={metaDesc} />
      </Helmet>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Breadcrumb & Header */}
        <div className="mb-6 space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold uppercase tracking-wider">
            <Link to="/" className="hover:text-slate-600">Home</Link>
            <span>/</span>
            <span className="text-slate-600">Directory</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-display font-black text-slate-900">
            Educational updates Directory
          </h1>
          <p className="text-slate-500 text-sm">
            Find and explore current recruitment news, results, admit cards, and schemes.
          </p>
        </div>

        {/* Dynamic Adsterra Header Banner */}
        {settings?.adsEnabled && settings.homepageBannerCode && (
          <div className="mb-8">
            <AdRenderer code={settings.homepageBannerCode} enabled={settings.adsEnabled} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar Filters (3 columns on desktop) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-5">
              
              <div className="flex justify-between items-center pb-3 border-b border-slate-100">
                <span className="font-display font-bold text-slate-800 text-sm flex items-center gap-1.5 uppercase tracking-wide">
                  <Filter className="h-4 w-4 text-slate-400" /> Filters
                </span>
                {(searchQuery || selectedType !== "all" || selectedCategory !== "all") && (
                  <button onClick={clearFilters} className="text-xs text-rose-600 hover:text-rose-800 font-bold">
                    Clear
                  </button>
                )}
              </div>

              {/* Keyword Search */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase">Search Keywords</label>
                <form onSubmit={handleSearchSubmit} className="relative">
                  <input
                    type="text"
                    placeholder="Type and hit Enter..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-3 pr-8 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900 text-slate-800"
                  />
                  <Search className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 cursor-pointer" onClick={() => applyFilters({ search: searchQuery })} />
                </form>
              </div>

              {/* Category Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase">Category Group</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    applyFilters({ category: e.target.value });
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900 text-slate-700 font-medium"
                >
                  <option value="all">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Post Type Filter */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 uppercase">Post Type</label>
                <div className="space-y-1">
                  {[
                    { value: "all", label: "All Types" },
                    { value: "job", label: "Government Jobs" },
                    { value: "result", label: "Results / Scores" },
                    { value: "admit_card", label: "Admit Cards" },
                    { value: "scheme", label: "Welfare Schemes" },
                    { value: "news", label: "General News" },
                  ].map((t) => (
                    <button
                      key={t.value}
                      onClick={() => {
                        setSelectedType(t.value);
                        applyFilters({ type: t.value });
                      }}
                      className={`w-full text-left px-3 py-2 text-xs rounded-lg font-medium transition-colors ${
                        selectedType === t.value
                          ? "bg-slate-900 text-white font-semibold"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

            </div>

            {/* Adsterra Sidebar Ad */}
            {settings?.adsEnabled && settings.sidebarBannerCode && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm text-center">
                <span className="text-[10px] font-semibold text-slate-400 block mb-2 uppercase">Official Sponsor</span>
                <AdRenderer code={settings.sidebarBannerCode} enabled={settings.adsEnabled} />
              </div>
            )}
          </div>

          {/* Directory Content List (9 columns on desktop) */}
          <div className="lg:col-span-9 space-y-4">
            
            {/* Sorting and result count */}
            <div className="flex items-center justify-between bg-white border border-slate-200/80 rounded-xl px-4 py-3 shadow-sm text-xs">
              <span className="text-slate-500 font-medium">
                Showing <strong className="text-slate-800">{filteredPosts.length}</strong> updates
              </span>
              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                <span className="text-slate-500">Sort:</span>
                <button
                  onClick={() => setSortBy("newest")}
                  className={`font-semibold ${sortBy === "newest" ? "text-slate-900" : "text-slate-400 hover:text-slate-600"}`}
                >
                  Newest
                </button>
                <span className="text-slate-300">|</span>
                <button
                  onClick={() => setSortBy("views")}
                  className={`font-semibold ${sortBy === "views" ? "text-slate-900" : "text-slate-400 hover:text-slate-600"}`}
                >
                  Popularity
                </button>
              </div>
            </div>

            {/* List */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="bg-white p-6 rounded-2xl border border-slate-200 animate-pulse space-y-3">
                    <div className="h-4 bg-slate-200 rounded w-1/5" />
                    <div className="h-6 bg-slate-200 rounded w-2/3" />
                    <div className="h-4 bg-slate-200 rounded w-1/3" />
                  </div>
                ))}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-sm space-y-3">
                <BookOpen className="h-12 w-12 text-slate-300 mx-auto" />
                <h3 className="text-base font-bold text-slate-800">No matching updates found</h3>
                <p className="text-slate-500 text-xs max-w-sm mx-auto">
                  Try clearing your filter parameters or search query to explore other documents.
                </p>
                <button
                  onClick={clearFilters}
                  className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPosts.map((post) => (
                  <div
                    key={post.id}
                    className="bg-white border border-slate-200/80 rounded-2xl p-5 md:p-6 shadow-sm hover:shadow-md hover:border-slate-300/80 transition-all flex flex-col sm:flex-row items-start gap-4"
                  >
                    {/* Icon */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex-shrink-0">
                      {getPostIcon(post.type)}
                    </div>

                    {/* Meta & Title */}
                    <div className="flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-slate-400 uppercase tracking-wide">
                          {post.board || "Notification"}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase">
                          {formatBadge(post.type)}
                        </span>
                        <span className="px-2 py-0.5 bg-slate-50 text-slate-500 border border-slate-100 rounded text-[10px] font-medium">
                          {post.category}
                        </span>
                      </div>

                      <Link to={`/post/${post.slug}`}>
                        <h2 className="text-base md:text-lg font-bold text-slate-800 hover:text-indigo-600 transition-colors leading-snug">
                          {post.title}
                        </h2>
                      </Link>

                      {/* Snippet / Description helper */}
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-2 font-medium">
                        {post.content.replace(/[#*`]/g, "").slice(0, 160)}...
                      </p>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-2 font-medium border-t border-slate-50">
                        {post.lastDate && (
                          <span className="text-rose-500 flex items-center gap-1 font-bold">
                            <Calendar className="h-3.5 w-3.5" />
                            Apply by: {post.lastDate}
                          </span>
                        )}
                        <span>Published: {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                        <span className="flex items-center gap-1 ml-auto">
                          <Eye className="h-3.5 w-3.5" />
                          {post.views || 0} views
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Dynamic Adsterra Footer Banner */}
            {settings?.adsEnabled && settings.footerBannerCode && (
              <div className="pt-6">
                <AdRenderer code={settings.footerBannerCode} enabled={settings.adsEnabled} />
              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}
