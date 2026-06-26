import React, { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { 
  fetchAllPostsAdmin, 
  fetchCategories, 
  fetchAppSettings,
  bootstrapAdmin
} from "../lib/db";
import { Post, Category, AppSettings } from "../types";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "../lib/firebase";

import AdminPostsTab from "../components/AdminPostsTab";
import AdminCategoriesTab from "../components/AdminCategoriesTab";
import AdminAdsTab from "../components/AdminAdsTab";
import AdminSettingsTab from "../components/AdminSettingsTab";

import { 
  LayoutDashboard, 
  FileText, 
  FolderSearch, 
  Megaphone, 
  Sliders, 
  LogOut, 
  Lock, 
  Mail, 
  Loader2,
  Clock
} from "lucide-react";

export default function AdminDashboard() {
  // Authentication & Profile States
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Form Fields for Login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  // Active Tab Selector
  const [activeTab, setActiveTab] = useState<"dash" | "posts" | "cats" | "ads" | "settings">("dash");

  // CMS Data States
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettings | null>(null);
  const [dataLoading, setDataLoading] = useState(false);

  // Check sessionStorage / Firebase Auth for admin session on mount
  useEffect(() => {
    let unsubscribe = () => {};

    if (isFirebaseConfigured()) {
      try {
        const auth = getFirebaseAuth();
        unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
          if (firebaseUser && firebaseUser.email) {
            const isEmailAdmin = firebaseUser.email.trim().toLowerCase() === "dhirajaiuse9597@gmail.com";
            setUser(isEmailAdmin ? { email: firebaseUser.email } : null);
            setIsAdmin(isEmailAdmin);
          } else {
            setUser(null);
            setIsAdmin(false);
          }
          setAuthLoading(false);
        });
      } catch (err) {
        console.error("Auth listener registration failed:", err);
        setUser(null);
        setIsAdmin(false);
        setAuthLoading(false);
      }
    } else {
      const savedEmail = sessionStorage.getItem("admin_logged_in_email");
      if (savedEmail === "dhirajaiuse9597@gmail.com") {
        setUser({ email: savedEmail });
        setIsAdmin(true);
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setAuthLoading(false);
    }

    return () => unsubscribe();
  }, []);

  // Load backend CMS data when authenticated
  const loadCmsData = async () => {
    if (!isAdmin) return;
    setDataLoading(true);
    try {
      const [fetchedPosts, fetchedCats, fetchedSettings] = await Promise.all([
        fetchAllPostsAdmin(),
        fetchCategories(),
        fetchAppSettings(),
      ]);
      setPosts(fetchedPosts);
      setCategories(fetchedCats);
      setAppSettings(fetchedSettings);
    } catch (error) {
      console.error("Error fetching CMS settings:", error);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadCmsData();
    }
  }, [isAdmin]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setLoginLoading(true);

    const trimmedEmail = email.trim().toLowerCase();

    if (isFirebaseConfigured()) {
      try {
        const auth = getFirebaseAuth();
        
        // Try standard sign-in
        try {
          await signInWithEmailAndPassword(auth, trimmedEmail, password);
        } catch (authError: any) {
          // If credentials match default admin, auto-register them in Firebase Auth
          if (
            trimmedEmail === "dhirajaiuse9597@gmail.com" && 
            password === "Dhiraj.kumar@1818" &&
            (authError.code === "auth/user-not-found" || 
             authError.code === "auth/invalid-credential" || 
             authError.code === "auth/error" || 
             authError.message?.includes("invalid"))
          ) {
            console.log("Admin account not found in Firebase Auth. Provisioning dynamically...");
            const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
            await bootstrapAdmin(userCredential.user.uid, trimmedEmail);
          } else {
            throw authError;
          }
        }

        // Auth succeeded
        sessionStorage.setItem("admin_logged_in_email", trimmedEmail);
        setUser({ email: trimmedEmail });
        setIsAdmin(trimmedEmail === "dhirajaiuse9597@gmail.com");
      } catch (error: any) {
        console.error("Firebase Login Error:", error);
        setLoginError(
          error.code === "auth/wrong-password" || error.code === "auth/invalid-credential"
            ? "Invalid password. Please try again."
            : "Failed to sign in. Verify your connection or credentials."
        );
      } finally {
        setLoginLoading(false);
      }
    } else {
      // Local Mode Fallback
      setTimeout(() => {
        if (trimmedEmail === "dhirajaiuse9597@gmail.com" && password === "Dhiraj.kumar@1818") {
          sessionStorage.setItem("admin_logged_in_email", trimmedEmail);
          setUser({ email: trimmedEmail });
          setIsAdmin(true);
        } else {
          setLoginError("Invalid email address or password. Please try again.");
        }
        setLoginLoading(false);
      }, 600);
    }
  };

  const handleLogout = async () => {
    if (isFirebaseConfigured()) {
      try {
        const auth = getFirebaseAuth();
        await signOut(auth);
      } catch (e) {
        console.error("Error signing out from Firebase Auth:", e);
      }
    }
    sessionStorage.removeItem("admin_logged_in_email");
    setUser(null);
    setIsAdmin(false);
    setActiveTab("dash");
  };

  // Compute stats for Admin dashboard summary
  const totalViews = posts.reduce((sum, p) => sum + (p.views || 0), 0);
  const publishedCount = posts.filter((p) => p.status === "published").length;
  const draftCount = posts.filter((p) => p.status === "draft").length;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center gap-3">
        <Loader2 className="h-10 w-10 animate-spin text-slate-800" />
        <span className="text-sm font-semibold text-slate-500 font-sans">Verifying security clearances...</span>
      </div>
    );
  }

  // RENDER: LOGIN MODULE (If not authenticated)
  if (!user) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center p-6 font-sans select-none" id="cc-admin-login-view">
        <Helmet>
          <title>Admin Login - Code Circuit</title>
          <meta name="robots" content="noindex, nofollow" />
        </Helmet>
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-200/50 p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="h-11 w-11 bg-slate-900 text-white rounded-xl flex items-center justify-center shadow-md mx-auto">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 font-display">
              Admin Pannel
            </h1>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5 text-xs text-slate-600 font-medium">
              <label className="text-slate-400 font-bold uppercase tracking-wider">Email</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                <Mail className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 font-medium">
              <label className="text-slate-400 font-bold uppercase tracking-wider">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
                <Lock className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-slate-400" />
              </div>
            </div>

            {loginError && (
              <p className="text-xs text-rose-500 font-bold bg-rose-50 border border-rose-100 p-3 rounded-xl leading-relaxed">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors shadow-md flex justify-center items-center gap-2"
            >
              {loginLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Unlocking...
                </>
              ) : (
                "Log In"
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // RENDER: SECURE ADMIN CONTROL PANEL
  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col md:flex-row font-sans" id="cc-secure-admin-dashboard">
      <Helmet>
        <title>Admin Control Panel - Code Circuit</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      
      {/* Sidebar Controls */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-400 flex-shrink-0 border-r border-slate-800 flex flex-col select-none">
        
        {/* Brand Segment */}
        <div className="p-6 border-b border-slate-800/80 flex items-center gap-2.5">
          <div className="h-8 w-8 bg-white rounded-lg flex items-center justify-center">
            <span className="font-display font-extrabold text-slate-900 text-base">C</span>
          </div>
          <div>
            <span className="font-display font-extrabold text-white text-base block tracking-tight">Code Circuit</span>
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Admin Panel</span>
          </div>
        </div>

        {/* User Badge */}
        <div className="px-6 py-4 border-b border-slate-800/50 bg-slate-950/20 text-xs space-y-1">
          <span className="text-slate-500 block">Logged in as:</span>
          <span className="font-semibold text-slate-300 truncate block max-w-full">{user.email}</span>
        </div>

        {/* Navigation Tabs */}
        <nav className="p-4 flex-1 space-y-1">
          {[
            { id: "dash", label: "Dashboard", icon: LayoutDashboard },
            { id: "posts", label: "Manage Posts", icon: FileText },
            { id: "cats", label: "Categories", icon: FolderSearch },
            { id: "ads", label: "Adsterra Ads", icon: Megaphone },
            { id: "settings", label: "Website Settings", icon: Sliders },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-xs font-semibold transition-all ${
                  active
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-900/30"
                    : "hover:bg-slate-800/60 text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Logout Control */}
        <div className="p-4 border-t border-slate-800/80">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition-colors"
          >
            <LogOut className="h-4 w-4 text-slate-400" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Console Stage */}
      <main className="flex-1 p-6 md:p-8 overflow-y-auto space-y-6">
        {dataLoading ? (
          <div className="h-[60vh] flex flex-col justify-center items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-slate-800" />
            <span className="text-xs font-semibold text-slate-400 uppercase">Synchronizing database...</span>
          </div>
        ) : (
          <>
            {/* TAB RENDER: DASHBOARD OVERVIEW */}
            {activeTab === "dash" && (
              <div className="space-y-6" id="cc-tab-dashboard">
                
                <div>
                  <h1 className="text-xl md:text-2xl font-display font-black text-slate-900">Control Dashboard</h1>
                  <p className="text-xs text-slate-500 font-medium">Welcome back, administrator. Here is a live health feed for Code Circuit.</p>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  
                  {/* Total Posts */}
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Total Bulletins</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-display font-extrabold text-slate-900">{posts.length}</span>
                      <span className="text-xs text-slate-400 font-medium">created</span>
                    </div>
                  </div>

                  {/* Published */}
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Live Published</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-display font-extrabold text-emerald-600">{publishedCount}</span>
                      <span className="text-xs text-slate-400 font-medium">on public site</span>
                    </div>
                  </div>

                  {/* Drafts */}
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Drafts / In-review</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-display font-extrabold text-amber-500">{draftCount}</span>
                      <span className="text-xs text-slate-400 font-medium">pending</span>
                    </div>
                  </div>

                  {/* Views */}
                  <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Cumulative Views</span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-display font-extrabold text-indigo-600">{totalViews}</span>
                      <span className="text-xs text-slate-400 font-medium">reads</span>
                    </div>
                  </div>

                </div>

                {/* Recent Activities list */}
                <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="font-display font-bold text-slate-800 text-sm tracking-wider uppercase pb-3 border-b border-slate-100 flex items-center gap-2">
                    <Clock className="h-4.5 w-4.5 text-slate-400" />
                    Recent Updates activity feed
                  </h3>
                  <div className="divide-y divide-slate-100 text-xs text-slate-600 font-medium">
                    {posts.slice(0, 5).map((p) => (
                      <div key={p.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="space-y-0.5">
                          <span className="font-bold text-slate-800 line-clamp-1">{p.title}</span>
                          <span className="text-[10px] text-slate-400">Slug: {p.slug}</span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase flex-shrink-0">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                    {posts.length === 0 && (
                      <p className="text-slate-400 text-center py-6">No bulletin logs found. Get started by writing a post!</p>
                    )}
                  </div>
                </div>

              </div>
            )}

            {/* TAB RENDER: POSTS */}
            {activeTab === "posts" && (
              <AdminPostsTab 
                posts={posts} 
                categories={categories} 
                onRefresh={loadCmsData} 
              />
            )}

            {/* TAB RENDER: CATEGORIES */}
            {activeTab === "cats" && (
              <AdminCategoriesTab 
                categories={categories} 
                onRefresh={loadCmsData} 
              />
            )}

            {/* TAB RENDER: ADS */}
            {activeTab === "ads" && appSettings && (
              <AdminAdsTab 
                settings={appSettings} 
                onRefresh={loadCmsData} 
              />
            )}

            {/* TAB RENDER: SETTINGS */}
            {activeTab === "settings" && appSettings && (
              <AdminSettingsTab 
                settings={appSettings} 
                onRefresh={loadCmsData} 
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
