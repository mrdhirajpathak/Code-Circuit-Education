import { Post, Category, AppSettings, AdminProfile } from "../types";
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  updateDoc, 
  query, 
  where,
  increment
} from "firebase/firestore";
import { getFirebaseDb, isFirebaseConfigured, getFirebaseAuth } from "./firebase";

// Keys used in LocalStorage
const STORAGE_KEYS = {
  POSTS: "cc_posts",
  CATEGORIES: "cc_categories",
  SETTINGS: "cc_settings"
};

// Initial Categories Dataset
const INITIAL_CATEGORIES: Category[] = [
  { id: "latest-jobs", name: "Latest Jobs", slug: "latest-jobs" },
  { id: "results", name: "Results", slug: "results" },
  { id: "admit-cards", name: "Admit Cards", slug: "admit-cards" },
  { id: "welfare-schemes", name: "Welfare Schemes", slug: "welfare-schemes" },
  { id: "latest-news", name: "Latest News", slug: "latest-news" }
];

// Initial Posts Dataset (Highly realistic, educational updates)
const INITIAL_POSTS: Post[] = [
  {
    id: "post-1",
    title: "SSC CGL 2026 Recruitment Notification Out for 15,000+ Vacancies",
    slug: "ssc-cgl-2026-recruitment-notification-out",
    content: "Staff Selection Commission (SSC) has released the official notification for the Combined Graduate Level (CGL) Examination 2026. This year, SSC has announced more than 15,000 vacant positions in various ministries and departments under the Government of India.\n\n### Important Dates:\n- **Start Date to Apply:** June 25, 2026\n- **Last Date to Apply:** July 28, 2026\n- **Tier-1 Exam Date:** September 2026\n\n### Eligibility Criteria:\nCandidates must hold a Bachelor's Degree in any discipline from a recognized university or institute.\n\n### Application Fee:\n- General / OBC / EWS: ₹100\n- SC / ST / ESM / Female: ₹0\n\n### How to Apply:\nEligible candidates can apply online through the official Staff Selection Commission portal using the link provided below before the final deadline.",
    category: "Latest Jobs",
    type: "job",
    status: "published",
    createdAt: "2026-06-25T10:00:00Z",
    updatedAt: "2026-06-25T10:00:00Z",
    publishedAt: "2026-06-25T10:00:00Z",
    board: "Staff Selection Commission (SSC)",
    lastDate: "2026-07-28",
    applyLink: "https://ssc.gov.in",
    eligibility: "Bachelor's Degree in any discipline",
    feeGeneral: "₹100",
    feeReserved: "₹0 (SC/ST/Ex-Servicemen/Women)",
    paymentMode: "Online (Net Banking/UPI/Credit/Debit Cards)",
    startDate: "2026-06-25",
    examDate: "September 2026",
    views: 452,
    isFeatured: true
  },
  {
    id: "post-2",
    title: "UPSC Civil Services Prelims Result 2026 Announced",
    slug: "upsc-civil-services-prelims-result-2026-announced",
    content: "The Union Public Service Commission (UPSC) has declared the written results for the Civil Services (Preliminary) Examination, 2026 held earlier this year.\n\nCandidates can check their roll numbers in the official PDF attached on the UPSC website.",
    category: "Results",
    type: "result",
    status: "published",
    createdAt: "2026-06-24T12:00:00Z",
    updatedAt: "2026-06-24T12:00:00Z",
    publishedAt: "2026-06-24T12:00:00Z",
    board: "Union Public Service Commission (UPSC)",
    examDate: "May 24, 2026",
    views: 1250,
    isFeatured: true
  },
  {
    id: "post-3",
    title: "NEET UG 2026 Admit Card Released",
    slug: "neet-ug-2026-admit-card-released",
    content: "The National Testing Agency (NTA) has released the admit cards for the National Eligibility cum Entrance Test (NEET UG) 2026.\n\nCandidates can download their admit card using their application number and date of birth.",
    category: "Admit Cards",
    type: "admit_card",
    status: "published",
    createdAt: "2026-06-23T08:00:00Z",
    updatedAt: "2026-06-23T08:00:00Z",
    publishedAt: "2026-06-23T08:00:00Z",
    board: "National Testing Agency (NTA)",
    examDate: "July 5, 2026",
    applyLink: "https://neet.nta.nic.in",
    views: 890,
    isFeatured: false
  },
  {
    id: "post-4",
    title: "PM-Kisan Samman Nidhi: 18th Installment Beneficiary Status Released",
    slug: "pm-kisan-18th-installment-beneficiary-status-released",
    content: "The Government of India has transferred the 18th installment of PM-Kisan Samman Nidhi to eligible farmers. Farmers can now check their beneficiary status online on the official PM-Kisan portal.",
    category: "Welfare Schemes",
    type: "scheme",
    status: "published",
    createdAt: "2026-06-22T09:00:00Z",
    updatedAt: "2026-06-22T09:00:00Z",
    publishedAt: "2026-06-22T09:00:00Z",
    board: "Ministry of Agriculture & Farmers Welfare",
    views: 620,
    isFeatured: false
  }
];

const DEFAULT_SETTINGS: AppSettings = {
  id: "global",
  websiteTitle: "Code Circuit",
  websiteDescription: "Code Circuit is India's premier destination for educational intelligence and recruitment news.",
  adsEnabled: false,
  belowHeroCode: "",
  belowHeroEnabled: true,
  betweenSectionsCode: "",
  betweenSectionsEnabled: true,
  sidebarCode: "",
  sidebarEnabled: true,
  articleAfterFirstSectionCode: "",
  articleAfterFirstSectionEnabled: true,
  articleMiddleCode: "",
  articleMiddleEnabled: true,
  articleEndCode: "",
  articleEndEnabled: true,
  footerCode: "",
  footerEnabled: true,
  mobileStickyCode: "",
  mobileStickyEnabled: true,
  instagramUrl: "https://instagram.com/codecircuit",
  youtubeUrl: "https://youtube.com/@codecircuit",
  homepageBannerCode: "",
  sidebarBannerCode: "",
  articleBannerCode: "",
  footerBannerCode: ""
};

// Helper: Read and parse from LocalStorage with a fallback initializer
function getLocalStorageData<T>(key: string, initializer: T): T {
  try {
    const data = localStorage.getItem(key);
    if (!data) {
      localStorage.setItem(key, JSON.stringify(initializer));
      return initializer;
    }
    return JSON.parse(data) as T;
  } catch (e) {
    console.error("Error reading LocalStorage key:", key, e);
    return initializer;
  }
}

// Helper: Save JSON to LocalStorage
function setLocalStorageData<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error("Error writing LocalStorage key:", key, e);
  }
}

let isBootstrappingInProgress = false;
let isBootstrappedSuccessfully = false;

async function checkAndBootstrapCollections(): Promise<void> {
  if (!isFirebaseConfigured()) return;
  if (isBootstrappedSuccessfully) return;
  if (isBootstrappingInProgress) return;

  // We only attempt to seed if we have a logged-in admin or admin session
  let isCurrentlyAdmin = false;
  try {
    const auth = getFirebaseAuth();
    if (auth.currentUser?.email?.trim().toLowerCase() === "dhirajaiuse9597@gmail.com") {
      isCurrentlyAdmin = true;
    }
  } catch (e) {
    // Auth might not be fully initialized or resolved yet
  }
  if (sessionStorage.getItem("admin_logged_in_email") === "dhirajaiuse9597@gmail.com") {
    isCurrentlyAdmin = true;
  }

  if (!isCurrentlyAdmin) {
    // If not admin, skip silently to prevent "Missing or insufficient permissions" warnings/errors
    return;
  }

  isBootstrappingInProgress = true;
  try {
    const db = getFirebaseDb();
    
    // 1. Check & bootstrap Settings
    const settingsDocRef = doc(db, "settings", "global");
    const settingsSnap = await getDoc(settingsDocRef);
    if (!settingsSnap.exists()) {
      console.log("Seeding default application settings into Firestore...");
      await setDoc(settingsDocRef, DEFAULT_SETTINGS);
    }
    
    // 2. Check & bootstrap Categories
    const categoriesColRef = collection(db, "categories");
    const categoriesSnap = await getDocs(categoriesColRef);
    if (categoriesSnap.empty) {
      console.log("Seeding initial categories into Firestore...");
      for (const cat of INITIAL_CATEGORIES) {
        await setDoc(doc(db, "categories", cat.id), cat);
      }
    }
    
    // 3. Check & bootstrap Posts
    const postsColRef = collection(db, "posts");
    const postsSnap = await getDocs(postsColRef);
    if (postsSnap.empty) {
      console.log("Seeding initial posts into Firestore...");
      for (const post of INITIAL_POSTS) {
        await setDoc(doc(db, "posts", post.id), post);
      }
    }

    isBootstrappedSuccessfully = true;
  } catch (error) {
    console.warn("Soft-error bootstrapping Firestore collections (will retry on next admin interaction):", error);
  } finally {
    isBootstrappingInProgress = false;
  }
}

/**
 * Fetch all published posts
 */
export async function fetchPublishedPosts(): Promise<Post[]> {
  if (isFirebaseConfigured()) {
    try {
      await checkAndBootstrapCollections();
      const db = getFirebaseDb();
      const q = query(collection(db, "posts"), where("status", "==", "published"));
      const snap = await getDocs(q);
      const posts: Post[] = [];
      snap.forEach((doc) => {
        posts.push(doc.data() as Post);
      });
      return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (e) {
      console.error("Error in fetchPublishedPosts Firestore read:", e);
    }
  }

  const posts = getLocalStorageData<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  return posts
    .filter((post) => post.status === "published")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Fetch all posts (both draft and published) for Admin view
 */
export async function fetchAllPostsAdmin(): Promise<Post[]> {
  if (isFirebaseConfigured()) {
    try {
      await checkAndBootstrapCollections();
      const db = getFirebaseDb();
      const snap = await getDocs(collection(db, "posts"));
      const posts: Post[] = [];
      snap.forEach((doc) => {
        posts.push(doc.data() as Post);
      });
      return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (e) {
      console.error("Error in fetchAllPostsAdmin Firestore read:", e);
    }
  }

  const posts = getLocalStorageData<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  return [...posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Fetch a single post by slug
 */
export async function fetchPostBySlug(slug: string): Promise<Post | null> {
  if (isFirebaseConfigured()) {
    try {
      await checkAndBootstrapCollections();
      const db = getFirebaseDb();
      const q = query(collection(db, "posts"), where("slug", "==", slug));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs[0].data() as Post;
      }
      return null;
    } catch (e) {
      console.error("Error in fetchPostBySlug Firestore read:", e);
    }
  }

  const posts = getLocalStorageData<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  const found = posts.find((p) => p.slug === slug);
  return found || null;
}

/**
 * Increment views for a post
 */
export async function incrementPostViews(postId: string): Promise<void> {
  if (isFirebaseConfigured()) {
    try {
      const db = getFirebaseDb();
      const postDocRef = doc(db, "posts", postId);
      await updateDoc(postDocRef, { views: increment(1) });
      return;
    } catch (e) {
      console.error("Error in incrementPostViews Firestore write:", e);
    }
  }

  const posts = getLocalStorageData<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  const updated = posts.map((p) => {
    if (p.id === postId) {
      return { ...p, views: (p.views || 0) + 1 };
    }
    return p;
  });
  setLocalStorageData(STORAGE_KEYS.POSTS, updated);
}

/**
 * Save (create or update) a post
 */
export async function savePost(post: Omit<Post, "id"> & { id?: string }): Promise<string> {
  const postId = post.id || "post-" + Date.now();
  const postToSave: Post = {
    ...post,
    id: postId,
    createdAt: post.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    views: post.views !== undefined ? post.views : 0
  } as Post;

  if (isFirebaseConfigured()) {
    try {
      const db = getFirebaseDb();
      // Drop any undefined fields to prevent Firestore setDoc errors
      const sanitizedPost: any = {};
      Object.entries(postToSave).forEach(([key, val]) => {
        if (val !== undefined) {
          sanitizedPost[key] = val;
        }
      });
      await setDoc(doc(db, "posts", postId), sanitizedPost);
      // Keep LocalStorage in sync for offline consistency
      const posts = getLocalStorageData<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
      const existingIndex = posts.findIndex((p) => p.id === postId);
      if (existingIndex > -1) posts[existingIndex] = postToSave;
      else posts.push(postToSave);
      setLocalStorageData(STORAGE_KEYS.POSTS, posts);
      return postId;
    } catch (e) {
      console.error("Error in savePost Firestore write:", e);
    }
  }

  const posts = getLocalStorageData<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  const existingIndex = posts.findIndex((p) => p.id === postId);
  if (existingIndex > -1) {
    posts[existingIndex] = postToSave;
  } else {
    posts.push(postToSave);
  }
  setLocalStorageData(STORAGE_KEYS.POSTS, posts);
  return postId;
}

/**
 * Delete a post
 */
export async function deletePost(postId: string): Promise<void> {
  if (isFirebaseConfigured()) {
    try {
      const db = getFirebaseDb();
      await deleteDoc(doc(db, "posts", postId));
      const posts = getLocalStorageData<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
      const filtered = posts.filter((p) => p.id !== postId);
      setLocalStorageData(STORAGE_KEYS.POSTS, filtered);
      return;
    } catch (e) {
      console.error("Error in deletePost Firestore:", e);
    }
  }

  const posts = getLocalStorageData<Post[]>(STORAGE_KEYS.POSTS, INITIAL_POSTS);
  const filtered = posts.filter((p) => p.id !== postId);
  setLocalStorageData(STORAGE_KEYS.POSTS, filtered);
}

/**
 * Fetch all categories
 */
export async function fetchCategories(): Promise<Category[]> {
  if (isFirebaseConfigured()) {
    try {
      await checkAndBootstrapCollections();
      const db = getFirebaseDb();
      const snap = await getDocs(collection(db, "categories"));
      const categories: Category[] = [];
      snap.forEach((doc) => {
        categories.push(doc.data() as Category);
      });
      return categories;
    } catch (e) {
      console.error("Error in fetchCategories Firestore read:", e);
    }
  }

  return getLocalStorageData<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
}

/**
 * Save category
 */
export async function saveCategory(category: Category): Promise<void> {
  if (isFirebaseConfigured()) {
    try {
      const db = getFirebaseDb();
      await setDoc(doc(db, "categories", category.id), category);
      const categories = getLocalStorageData<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
      const existingIndex = categories.findIndex((c) => c.id === category.id);
      if (existingIndex > -1) categories[existingIndex] = category;
      else categories.push(category);
      setLocalStorageData(STORAGE_KEYS.CATEGORIES, categories);
      return;
    } catch (e) {
      console.error("Error in saveCategory Firestore:", e);
    }
  }

  const categories = getLocalStorageData<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const existingIndex = categories.findIndex((c) => c.id === category.id);
  if (existingIndex > -1) {
    categories[existingIndex] = category;
  } else {
    categories.push(category);
  }
  setLocalStorageData(STORAGE_KEYS.CATEGORIES, categories);
}

/**
 * Delete category
 */
export async function deleteCategory(categoryId: string): Promise<void> {
  if (isFirebaseConfigured()) {
    try {
      const db = getFirebaseDb();
      await deleteDoc(doc(db, "categories", categoryId));
      const categories = getLocalStorageData<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
      const filtered = categories.filter((c) => c.id !== categoryId);
      setLocalStorageData(STORAGE_KEYS.CATEGORIES, filtered);
      return;
    } catch (e) {
      console.error("Error in deleteCategory Firestore:", e);
    }
  }

  const categories = getLocalStorageData<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  const filtered = categories.filter((c) => c.id !== categoryId);
  setLocalStorageData(STORAGE_KEYS.CATEGORIES, filtered);
}

/**
 * Fetch App settings
 */
export async function fetchAppSettings(): Promise<AppSettings> {
  if (isFirebaseConfigured()) {
    try {
      await checkAndBootstrapCollections();
      const db = getFirebaseDb();
      const docRef = doc(db, "settings", "global");
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return { ...DEFAULT_SETTINGS, ...snap.data() } as AppSettings;
      }
    } catch (e) {
      console.error("Error in fetchAppSettings Firestore read:", e);
    }
  }

  const settings = getLocalStorageData<AppSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  return { ...DEFAULT_SETTINGS, ...settings };
}

/**
 * Save App settings
 */
export async function saveAppSettings(settings: Partial<AppSettings>): Promise<void> {
  if (isFirebaseConfigured()) {
    try {
      const db = getFirebaseDb();
      const docRef = doc(db, "settings", "global");
      const snap = await getDoc(docRef);
      const current = snap.exists() ? snap.data() : DEFAULT_SETTINGS;
      const updated = { ...current, ...settings };
      const sanitizedSettings: any = {};
      Object.entries(updated).forEach(([key, val]) => {
        if (val !== undefined) {
          sanitizedSettings[key] = val;
        }
      });
      await setDoc(docRef, sanitizedSettings);
      setLocalStorageData(STORAGE_KEYS.SETTINGS, updated);
      return;
    } catch (e) {
      console.error("Error in saveAppSettings Firestore:", e);
    }
  }

  const current = await fetchAppSettings();
  const updated = { ...current, ...settings };
  setLocalStorageData(STORAGE_KEYS.SETTINGS, updated);
}

/**
 * Fetch admin role verification
 */
export async function fetchAdminProfile(uid: string): Promise<AdminProfile | null> {
  if (isFirebaseConfigured()) {
    try {
      const db = getFirebaseDb();
      const docRef = doc(db, "admins", uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        return snap.data() as AdminProfile;
      }
    } catch (e) {
      console.error("Error in fetchAdminProfile Firestore read:", e);
    }
  }

  if (uid === "local-admin-session-id" || uid === "dhirajaiuse9597@gmail.com") {
    return {
      id: uid,
      role: "administrator",
      email: "dhirajaiuse9597@gmail.com"
    };
  }
  return null;
}

/**
 * Bootstrap database helper
 */
export async function bootstrapAdmin(uid: string, email: string): Promise<void> {
  if (isFirebaseConfigured()) {
    try {
      const db = getFirebaseDb();
      const docRef = doc(db, "admins", uid);
      await setDoc(docRef, {
        id: uid,
        role: "administrator",
        email: email
      });
    } catch (e) {
      console.error("Error bootstrapping admin Firestore:", e);
    }
  }
}
