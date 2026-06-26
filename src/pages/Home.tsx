import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { 
  Briefcase, 
  Award, 
  FileCheck, 
  Landmark, 
  Newspaper, 
  Search, 
  TrendingUp, 
  Clock, 
  ArrowRight,
  Eye,
  Bookmark
} from "lucide-react";
import { fetchPublishedPosts, fetchCategories, fetchAppSettings } from "../lib/db";
import { Post, Category, AppSettings } from "../types";
import { BannerAd, NativeAd } from "../components/AdComponents";

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchVal, setSearchVal] = useState("");
  const navigate = useNavigate();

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
        console.error("Error loading home page data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/jobs?search=${encodeURIComponent(searchVal.trim())}`);
    }
  };

  // Filter posts by type
  const filterByType = (type: string) => {
    return posts.filter((p) => p.type === type).slice(0, 8);
  };

  const jobs = filterByType("job");
  const results = filterByType("result");
  const admitCards = filterByType("admit_card");
  const schemes = filterByType("scheme");
  const news = filterByType("news");

  // Featured / Hot Posts (either marked isFeatured or sorted by views)
  const featuredPosts = posts
    .filter((p) => p.isFeatured)
    .slice(0, 4);

  const trendingPosts = [...posts]
    .sort((a, b) => (b.views || 0) - (a.views || 0))
    .slice(0, 5);

  const getPostIconColor = (type: string) => {
    switch (type) {
      case "job": return "bg-blue-50 text-blue-600 border-blue-100";
      case "result": return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "admit_card": return "bg-amber-50 text-amber-600 border-amber-100";
      case "scheme": return "bg-indigo-50 text-indigo-600 border-indigo-100";
      default: return "bg-rose-50 text-rose-600 border-rose-100";
    }
  };

  const formatBadge = (type: string) => {
    switch (type) {
      case "job": return "Govt Job";
      case "result": return "Result";
      case "admit_card": return "Admit Card";
      case "scheme": return "Govt Scheme";
      default: return "Latest News";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16 font-sans">
      <Helmet>
        <title>{settings?.websiteTitle || "Code Circuit - Sarkari Exam Updates, Latest Jobs & Results"}</title>
        <meta name="description" content={settings?.websiteDescription || "India's premier education portal for secure careers. Access real-time intelligence on Sarkari recruitment, exams, outcomes, and welfare systems."} />
        <meta property="og:title" content={settings?.websiteTitle || "Code Circuit - Sarkari Exam Updates, Latest Jobs & Results"} />
        <meta property="og:description" content={settings?.websiteDescription || "India's premier education portal for secure careers. Access real-time intelligence on Sarkari recruitment, exams, outcomes, and welfare systems."} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={settings?.websiteTitle || "Code Circuit - Sarkari Exam Updates, Latest Jobs & Results"} />
        <meta name="twitter:description" content={settings?.websiteDescription || "India's premier education portal for secure careers. Access real-time intelligence on Sarkari recruitment, exams, outcomes, and welfare systems."} />
      </Helmet>
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white py-16 px-4 md:px-8 shadow-inner">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.15),transparent)] pointer-events-none" />
        <div className="max-w-7xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold tracking-wide uppercase">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
            Code Circuit News Updates
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold tracking-tight max-w-3xl mx-auto leading-tight">
            {settings?.websiteTitle || "Code Circuit"}
          </h1>
          <p className="text-slate-300 text-base md:text-lg max-w-2xl mx-auto font-light leading-relaxed">
            {settings?.websiteDescription || "India's premier education portal for secure careers. Access real-time intelligence on Sarkari recruitment, exams, outcomes, and welfare systems."}
          </p>

          {/* Clean Search Form */}
          <form onSubmit={handleSearch} className="max-w-xl mx-auto pt-4 relative">
            <div className="relative flex items-center bg-white rounded-full shadow-lg p-1.5">
              <input
                type="text"
                placeholder="Search jobs, results, or admit cards..."
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="w-full pl-6 pr-4 py-2.5 rounded-full text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-0 text-sm md:text-base font-medium"
              />
              <button
                type="submit"
                className="bg-slate-900 text-white hover:bg-slate-800 px-6 py-2.5 rounded-full text-sm font-semibold transition-colors flex items-center gap-2"
              >
                <Search className="h-4 w-4" />
                Find
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Below Homepage Hero Section Ad Placement */}
      {settings?.adsEnabled && settings.belowHeroEnabled && settings.belowHeroCode && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
          <BannerAd code={settings.belowHeroCode} enabled={settings.adsEnabled} />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Columns (Left) */}
        <div className="lg:col-span-8 space-y-8">
          {loading ? (
            <div className="space-y-6" id="cc-home-skeletons">
              {[1, 2, 3].map((n) => (
                <div key={n} className="bg-white p-6 rounded-xl border border-slate-200 animate-pulse space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-1/4" />
                  <div className="h-6 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="bg-white border border-slate-200/80 rounded-2xl p-12 text-center shadow-sm">
              <div className="w-16 h-16 bg-slate-50 text-slate-400 border border-slate-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bookmark className="h-8 w-8" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 font-display">No Current Updates</h2>
              <p className="text-slate-500 text-sm mt-2 max-w-md mx-auto">
                No articles are published yet. The site administrator will update this space shortly with the latest educational updates.
              </p>
            </div>
          ) : (
            <>
              {/* Featured Slider Banner if any */}
              {featuredPosts.length > 0 && (
                <div className="bg-gradient-to-r from-indigo-900 to-indigo-950 rounded-2xl p-6 md:p-8 text-white shadow-md relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-4">
                    <Briefcase className="w-48 h-48" />
                  </div>
                  <span className="bg-amber-500 text-indigo-950 font-semibold px-2.5 py-1 rounded text-xs uppercase tracking-wider">
                    Featured Update
                  </span>
                  <h2 className="text-xl md:text-2xl font-bold font-display mt-4 leading-snug">
                    {featuredPosts[0].title}
                  </h2>
                  <p className="text-indigo-200 text-sm mt-2 max-w-xl line-clamp-2">
                    {featuredPosts[0].board || "Official Notification"} • Last Date to Apply: {featuredPosts[0].lastDate || "Check details"}
                  </p>
                  <div className="mt-5">
                    <Link
                      to={`/post/${featuredPosts[0].slug}`}
                      className="inline-flex items-center gap-2 bg-white text-indigo-950 px-5 py-2 rounded-lg font-semibold text-sm hover:bg-indigo-50 transition-colors shadow-sm"
                    >
                      View Details
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Bento Grid Portal Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="cc-portal-bento">
                
                {/* Latest Jobs Card */}
                <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden">
                  <div className="bg-gradient-to-r from-blue-50 to-white px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-blue-100 rounded-lg text-blue-600 border border-blue-200/50">
                        <Briefcase className="h-5 w-5" />
                      </div>
                      <h2 className="font-display font-bold text-slate-800 tracking-tight text-base">Latest Govt Jobs</h2>
                    </div>
                    <Link to="/jobs?type=job" className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1">
                      See All <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <div className="p-4 flex-1 divide-y divide-slate-100">
                    {jobs.length > 0 ? (
                      jobs.map((post) => (
                        <Link key={post.id} to={`/post/${post.slug}`} className="block py-3 group">
                          <h3 className="text-sm font-semibold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-2">
                            {post.title}
                          </h3>
                          <div className="flex gap-4 items-center mt-1.5 text-xs text-slate-400 font-medium">
                            <span>{post.board || "Govt Job"}</span>
                            {post.lastDate && (
                              <span className="text-rose-500 flex items-center gap-1 font-semibold">
                                <Clock className="h-3 w-3" />
                                {post.lastDate}
                              </span>
                            )}
                          </div>
                        </Link>
                      ))
                    ) : (
                      <p className="text-slate-400 text-xs text-center py-6">No jobs active right now</p>
                    )}
                  </div>
                </div>

                {/* Admit Cards Card */}
                <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-50 to-white px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-amber-100 rounded-lg text-amber-600 border border-amber-200/50">
                        <FileCheck className="h-5 w-5" />
                      </div>
                      <h2 className="font-display font-bold text-slate-800 tracking-tight text-base">Admit Cards</h2>
                    </div>
                    <Link to="/jobs?type=admit_card" className="text-xs font-semibold text-amber-600 hover:text-amber-800 flex items-center gap-1">
                      See All <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <div className="p-4 flex-1 divide-y divide-slate-100">
                    {admitCards.length > 0 ? (
                      admitCards.map((post) => (
                        <Link key={post.id} to={`/post/${post.slug}`} className="block py-3 group">
                          <h3 className="text-sm font-semibold text-slate-800 group-hover:text-amber-600 transition-colors line-clamp-2">
                            {post.title}
                          </h3>
                          <div className="flex gap-4 items-center mt-1.5 text-xs text-slate-400 font-medium">
                            <span>{post.board || "Education Board"}</span>
                            {post.examDate && <span>Exam: {post.examDate}</span>}
                          </div>
                        </Link>
                      ))
                    ) : (
                      <p className="text-slate-400 text-xs text-center py-6">No admit cards released yet</p>
                    )}
                  </div>
                </div>

                {/* Between Homepage Sections Adsterra Placement */}
                {settings?.adsEnabled && settings.betweenSectionsEnabled && settings.betweenSectionsCode && (
                  <div className="col-span-1 md:col-span-2" id="between-sections-ad-slot">
                    <NativeAd code={settings.betweenSectionsCode} enabled={settings.adsEnabled} />
                  </div>
                )}

                {/* Results Card */}
                <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col overflow-hidden col-span-1 md:col-span-2">
                  <div className="bg-gradient-to-r from-emerald-50 to-white px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600 border border-emerald-200/50">
                        <Award className="h-5 w-5" />
                      </div>
                      <h2 className="font-display font-bold text-slate-800 tracking-tight text-base">Latest Results</h2>
                    </div>
                    <Link to="/jobs?type=result" className="text-xs font-semibold text-emerald-600 hover:text-emerald-800 flex items-center gap-1">
                      See All <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 divide-y divide-slate-100 md:divide-y-0">
                    {results.length > 0 ? (
                      results.map((post) => (
                        <Link key={post.id} to={`/post/${post.slug}`} className="block py-3 border-b border-slate-100 group">
                          <h3 className="text-sm font-semibold text-slate-800 group-hover:text-emerald-600 transition-colors line-clamp-1">
                            {post.title}
                          </h3>
                          <span className="text-[11px] font-medium text-slate-400 mt-1 block">
                            {post.board || "Result Declared"}
                          </span>
                        </Link>
                      ))
                    ) : (
                      <p className="text-slate-400 text-xs text-center py-6 col-span-2">No results declared recently</p>
                    )}
                  </div>
                </div>

                {/* Welfare Schemes & Educational News */}
                <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm hover:shadow-md transition-shadow p-5 md:col-span-2 space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h2 className="font-display font-bold text-slate-800 tracking-tight text-lg flex items-center gap-2">
                      <Landmark className="h-5 w-5 text-indigo-500" />
                      Welfare Schemes &amp; Directives
                    </h2>
                    <Link to="/jobs?type=scheme" className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                      Explore All <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {schemes.slice(0, 4).map((scheme) => (
                      <Link
                        key={scheme.id}
                        to={`/post/${scheme.slug}`}
                        className="p-4 bg-slate-50 hover:bg-indigo-50/40 rounded-xl border border-slate-100 transition-colors group"
                      >
                        <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide">Scheme</span>
                        <h3 className="text-sm font-bold text-slate-800 mt-1 line-clamp-2 group-hover:text-indigo-900 transition-colors">
                          {scheme.title}
                        </h3>
                        <p className="text-xs text-slate-400 mt-2">Eligibility: {scheme.eligibility || "All Candidates"}</p>
                      </Link>
                    ))}
                    {schemes.length === 0 && (
                      <p className="text-slate-400 text-xs text-center py-6 col-span-2">No welfare schemes posted yet</p>
                    )}
                  </div>
                </div>

              </div>
            </>
          )}
        </div>

        {/* Sidebar (Right) */}
        <aside className="lg:col-span-4 space-y-8">
          
          {/* Quick Stats / Category Filters */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-display font-bold text-slate-800 text-sm tracking-wider uppercase flex items-center gap-2 pb-3 border-b border-slate-100">
              <TrendingUp className="h-4.5 w-4.5 text-slate-500" />
              Categories &amp; Groups
            </h3>
            {categories.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    to={`/jobs?category=${encodeURIComponent(cat.name)}`}
                    className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-semibold transition-colors"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-xs py-2">No categories defined</p>
            )}
          </div>

          {/* Adsterra Sidebar Ad placement */}
          <BannerAd
            code={settings?.sidebarCode}
            enabled={settings?.adsEnabled && settings?.sidebarEnabled}
            className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm"
          />

          {/* Trending Posts */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-display font-bold text-slate-800 text-sm tracking-wider uppercase flex items-center gap-2 pb-3 border-b border-slate-100">
              <TrendingUp className="h-4.5 w-4.5 text-indigo-500" />
              Trending Now
            </h3>
            <div className="space-y-4">
              {trendingPosts.length > 0 ? (
                trendingPosts.map((post, idx) => (
                  <Link key={post.id} to={`/post/${post.slug}`} className="flex items-start gap-3 group">
                    <span className="text-xl font-display font-black text-slate-300 w-6 text-right group-hover:text-indigo-500 transition-colors">
                      {idx + 1}
                    </span>
                    <div className="space-y-1 flex-1">
                      <h4 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors leading-snug line-clamp-2">
                        {post.title}
                      </h4>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                        <span className={`px-1.5 py-0.5 rounded font-bold border ${getPostIconColor(post.type)}`}>
                          {formatBadge(post.type)}
                        </span>
                        <span className="flex items-center gap-0.5">
                          <Eye className="h-3 w-3" />
                          {post.views || 0}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))
              ) : (
                <p className="text-slate-400 text-xs py-2">No active trends</p>
              )}
            </div>
          </div>

        </aside>
      </div>

      {/* Footer Ad Placement */}
      {settings?.adsEnabled && settings.footerEnabled && settings.footerCode && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <BannerAd code={settings.footerCode} enabled={settings.adsEnabled} />
        </div>
      )}
    </div>
  );
}
