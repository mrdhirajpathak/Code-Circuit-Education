import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { 
  Calendar, 
  MapPin, 
  UserCheck, 
  CreditCard, 
  ExternalLink, 
  Share2, 
  Check, 
  Copy, 
  Clock, 
  Eye, 
  ArrowLeft,
  ChevronRight,
  Send,
  BookOpen
} from "lucide-react";
import { fetchPostBySlug, incrementPostViews, fetchAppSettings, fetchPublishedPosts } from "../lib/db";
import { Post, AppSettings } from "../types";
import SimpleMarkdownRenderer from "../components/SimpleMarkdownRenderer";
import { BannerAd, NativeAd } from "../components/AdComponents";

export default function PostDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function loadPost() {
      if (!slug) return;
      setLoading(true);
      try {
        const [fetchedPost, fetchedSettings, allPublished] = await Promise.all([
          fetchPostBySlug(slug),
          fetchAppSettings(),
          fetchPublishedPosts()
        ]);

        if (fetchedPost) {
          setPost(fetchedPost);
          setSettings(fetchedSettings);
          setRecentPosts(allPublished.filter(p => p.id !== fetchedPost.id).slice(0, 5));
          
          // Increment views dynamically on mount
          await incrementPostViews(fetchedPost.id);
        } else {
          setPost(null);
        }
      } catch (error) {
        console.error("Error loading post:", error);
      } finally {
        setLoading(false);
      }
    }
    loadPost();
  }, [slug]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareText = encodeURIComponent(post ? `Check out this educational update: ${post.title}` : "");
  const currentUrl = encodeURIComponent(window.location.href);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/50 py-12">
        <div className="max-w-4xl mx-auto px-4 space-y-8 animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-1/4" />
          <div className="h-10 bg-slate-200 rounded w-3/4" />
          <div className="h-64 bg-slate-200 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-4 bg-slate-200 rounded w-full" />
            <div className="h-4 bg-slate-200 rounded w-5/6" />
            <div className="h-4 bg-slate-200 rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-slate-50/50 flex flex-col items-center justify-center p-6 text-center">
        <div className="p-4 bg-slate-100 rounded-full border border-slate-200 mb-4 text-slate-400">
          <BookOpen className="h-12 w-12" />
        </div>
        <h1 className="text-xl font-bold text-slate-800 font-display">Update Not Found</h1>
        <p className="text-sm text-slate-500 mt-2 max-w-sm">
          The educational bulletin or career notification you requested cannot be located in our records.
        </p>
        <Link
          to="/jobs"
          className="mt-6 px-5 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-all flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Directory
        </Link>
      </div>
    );
  }

  // Check if any specific table fields exist (otherwise hide the table section)
  const hasTableData = post.startDate || post.lastDate || post.examDate || 
                       post.feeGeneral || post.feeReserved || post.eligibility;

  // Create clean description for SEO
  const cleanExcerpt = post.content
    .replace(/[#*`\[\]()]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 155);

  const seoTitle = `${post.title} - ${post.board || "Notification"} | ${settings?.websiteTitle || "Code Circuit"}`;
  const seoDesc = `${cleanExcerpt}... Find application fees, important dates, eligibility criteria, and apply online details.`;

  return (
    <div className="min-h-screen bg-slate-50/50 pb-16 font-sans">
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDesc} />
        <meta property="og:title" content={seoTitle} />
        <meta property="og:description" content={seoDesc} />
        <meta property="og:type" content="article" />
        {post.image && <meta property="og:image" content={post.image} />}
        <meta name="twitter:card" content={post.image ? "summary_large_image" : "summary"} />
        <meta name="twitter:title" content={seoTitle} />
        <meta name="twitter:description" content={seoDesc} />
        {post.image && <meta name="twitter:image" content={post.image} />}
      </Helmet>
      
      {/* Below Header Adsterra placement */}
      {settings?.adsEnabled && settings.belowHeroEnabled && settings.belowHeroCode && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <BannerAd code={settings.belowHeroCode} enabled={settings.adsEnabled} />
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs */}
        <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold uppercase tracking-wider mb-6">
          <Link to="/" className="hover:text-slate-600">Home</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/jobs" className="hover:text-slate-600">Directory</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-slate-600 truncate max-w-xs">{post.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content Pane (8 columns) */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* Header / Meta Segment */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-slate-400">
                <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg uppercase tracking-wider">
                  {post.type.replace("_", " ")}
                </span>
                <span>•</span>
                <span className="text-slate-500 font-bold uppercase tracking-wide">
                  {post.board || "Notification Board"}
                </span>
              </div>

              <h1 className="text-2xl md:text-3xl font-display font-black text-slate-900 leading-snug">
                {post.title}
              </h1>

              <div className="flex flex-wrap items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-400 font-medium gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>Published: {new Date(post.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5">
                    <Eye className="h-4 w-4" />
                    {post.views || 0} Views
                  </span>
                </div>
              </div>
            </div>

            {/* After First Section of every article Adsterra placement */}
            {settings?.adsEnabled && settings.articleAfterFirstSectionEnabled && settings.articleAfterFirstSectionCode && (
              <div className="mb-4">
                <NativeAd code={settings.articleAfterFirstSectionCode} enabled={settings.adsEnabled} />
              </div>
            )}

            {/* Brief Job Card Summary / Info Table */}
            {hasTableData && (
              <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
                <div className="bg-slate-900 text-white px-6 py-4 flex items-center gap-2">
                  <BookOpen className="h-5 w-5 text-indigo-400" />
                  <h2 className="font-display font-bold text-base tracking-wide">Update Overview &amp; Key Details</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
                  {/* Important Dates */}
                  <div className="p-6 space-y-4">
                    <h3 className="font-display font-bold text-slate-800 text-sm tracking-wide flex items-center gap-2">
                      <Clock className="h-4.5 w-4.5 text-indigo-500" /> Important Dates
                    </h3>
                    <div className="space-y-2.5 text-xs text-slate-600">
                      <div className="flex justify-between items-center py-1 border-b border-slate-50">
                        <span className="font-medium text-slate-400">Application Start:</span>
                        <span className="font-bold text-slate-800">{post.startDate || "To be updated"}</span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-slate-50">
                        <span className="font-medium text-slate-400">Last Date to Apply:</span>
                        <span className="font-bold text-rose-500">{post.lastDate || "To be updated"}</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="font-medium text-slate-400">Exam / Admit Card:</span>
                        <span className="font-bold text-slate-800">{post.examDate || "To be announced"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Fees & Qualification */}
                  <div className="p-6 space-y-4">
                    <h3 className="font-display font-bold text-slate-800 text-sm tracking-wide flex items-center gap-2">
                      <CreditCard className="h-4.5 w-4.5 text-emerald-500" /> Application Fees
                    </h3>
                    <div className="space-y-2.5 text-xs text-slate-600">
                      <div className="flex justify-between items-center py-1 border-b border-slate-50">
                        <span className="font-medium text-slate-400">General / OBC:</span>
                        <span className="font-bold text-slate-800">{post.feeGeneral || "Check notification"}</span>
                      </div>
                      <div className="flex justify-between items-center py-1 border-b border-slate-50">
                        <span className="font-medium text-slate-400">Reserved (SC/ST/PH):</span>
                        <span className="font-bold text-slate-800">{post.feeReserved || "Check notification"}</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="font-medium text-slate-400">Payment Mode:</span>
                        <span className="font-bold text-slate-800">{post.paymentMode || "Online"}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Eligibility banner */}
                {post.eligibility && (
                  <div className="bg-indigo-50/50 p-6 border-t border-slate-100 space-y-2">
                    <h3 className="font-display font-bold text-slate-800 text-sm tracking-wide flex items-center gap-2">
                      <UserCheck className="h-4.5 w-4.5 text-indigo-500" /> Qualification / Eligibility criteria
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {post.eligibility}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Article Image if present */}
            {post.image && (
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm max-h-96">
                <img
                  src={post.image}
                  alt={post.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Middle of long articles Adsterra Placement */}
            {settings?.adsEnabled && settings.articleMiddleEnabled && settings.articleMiddleCode && (
              <div className="my-4">
                <NativeAd code={settings.articleMiddleCode} enabled={settings.adsEnabled} />
              </div>
            )}

            {/* Custom Markdown-rendered description content */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="text-lg font-display font-extrabold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                Full Notification &amp; Application Steps
              </h2>
              <SimpleMarkdownRenderer content={post.content} />
            </div>

            {/* End of every article Adsterra Placement */}
            {settings?.adsEnabled && settings.articleEndEnabled && settings.articleEndCode && (
              <div className="pt-4">
                <BannerAd code={settings.articleEndCode} enabled={settings.adsEnabled} />
              </div>
            )}

          </div>

          {/* Sidebar Area (4 columns) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Quick Action Box: Apply Online & Link info */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-display font-bold text-slate-800 text-sm tracking-wider uppercase pb-3 border-b border-slate-100">
                Aspirant Utilities
              </h3>
              
              {post.applyLink ? (
                <a
                  href={post.applyLink}
                  target="_blank"
                  referrerPolicy="no-referrer"
                  rel="noopener noreferrer"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl text-center shadow-md shadow-indigo-200/50 hover:shadow-lg transition-all flex items-center justify-center gap-2 group"
                >
                  Apply Online / Visit Website
                  <ExternalLink className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </a>
              ) : (
                <div className="text-xs text-slate-400 font-medium leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                  Please consult the official notification document for physical form submission or offline recruitment steps.
                </div>
              )}

              {/* Share updates segment */}
              <div className="pt-2">
                <span className="text-slate-400 font-semibold text-[11px] uppercase block tracking-wider mb-2">
                  Share this Update
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {/* Copy Link button */}
                  <button
                    onClick={handleCopyLink}
                    className="flex flex-col items-center justify-center gap-1.5 p-2.5 bg-slate-50 hover:bg-slate-100 rounded-lg text-slate-600 hover:text-slate-800 transition-colors border border-slate-100"
                  >
                    {copied ? <Check className="h-4.5 w-4.5 text-emerald-500" /> : <Copy className="h-4.5 w-4.5" />}
                    <span className="text-[10px] font-bold uppercase">{copied ? "Copied" : "Copy"}</span>
                  </button>

                  {/* Telegram */}
                  <a
                    href={`https://t.me/share/url?url=${currentUrl}&text=${shareText}`}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center justify-center gap-1.5 p-2.5 bg-sky-50 hover:bg-sky-100 rounded-lg text-sky-600 transition-colors border border-sky-100/30"
                  >
                    <Send className="h-4.5 w-4.5" />
                    <span className="text-[10px] font-bold uppercase">Telegram</span>
                  </a>

                  {/* Whatsapp */}
                  <a
                    href={`https://api.whatsapp.com/send?text=${shareText}%20${currentUrl}`}
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center justify-center gap-1.5 p-2.5 bg-emerald-50 hover:bg-emerald-100 rounded-lg text-emerald-600 transition-colors border border-emerald-100/30"
                  >
                    <Share2 className="h-4.5 w-4.5" />
                    <span className="text-[10px] font-bold uppercase">WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Adsterra Sidebar Ad */}
            <BannerAd
              code={settings?.sidebarCode}
              enabled={settings?.adsEnabled && settings?.sidebarEnabled}
              className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-sm text-center"
            />

            {/* Other Recent Bulletins */}
            {recentPosts.length > 0 && (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-display font-bold text-slate-800 text-sm tracking-wider uppercase pb-3 border-b border-slate-100">
                  Other Active updates
                </h3>
                <div className="space-y-4">
                  {recentPosts.map((rPost) => (
                    <Link key={rPost.id} to={`/post/${rPost.slug}`} className="block group">
                      <h4 className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors leading-snug line-clamp-2">
                        {rPost.title}
                      </h4>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium mt-1">
                        <span className="uppercase">{rPost.board || "Notification"}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>

      </div>

      {/* Dynamic Adsterra Footer Sticky Banner */}
      {settings?.adsEnabled && settings.mobileStickyEnabled && settings.mobileStickyCode && (
        <div className="fixed bottom-0 left-0 right-0 bg-white/95 border-t border-slate-200 shadow-xl py-2 z-50 flex justify-center items-center">
          <BannerAd code={settings.mobileStickyCode} enabled={settings.adsEnabled} />
        </div>
      )}
    </div>
  );
}
