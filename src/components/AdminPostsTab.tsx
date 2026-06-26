import React, { useState } from "react";
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  FileText, 
  Check, 
  X, 
  Save, 
  Globe, 
  ChevronRight, 
  FolderPlus 
} from "lucide-react";
import { Post, Category, PostType, PostStatus } from "../types";
import { savePost, deletePost } from "../lib/db";
import NotificationToast from "./NotificationToast";
import ConfirmationModal from "./ConfirmationModal";

interface AdminPostsTabProps {
  posts: Post[];
  categories: Category[];
  onRefresh: () => void;
}

export default function AdminPostsTab({ posts, categories, onRefresh }: AdminPostsTabProps) {
  const [editingPost, setEditingPost] = useState<Partial<Post> | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [postToDelete, setPostToDelete] = useState<string | null>(null);

  // Generate slug from title automatically
  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "") // Remove non-word characters
      .replace(/[\s_]+/g, "-") // Replace spaces with dashes
      .replace(/^-+|-+$/g, ""); // Remove trailing/leading dashes
  };

  const handleCreateNew = () => {
    setEditingPost({
      title: "",
      slug: "",
      content: "",
      category: categories[0]?.name || "General",
      type: "job",
      status: "draft",
      board: "",
      lastDate: "",
      applyLink: "",
      eligibility: "",
      feeGeneral: "",
      feeReserved: "",
      paymentMode: "",
      startDate: "",
      examDate: "",
      views: 0,
      isFeatured: false,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || !editingPost.title || !editingPost.slug) return;

    setIsSaving(true);
    try {
      const payload = {
        title: editingPost.title,
        slug: editingPost.slug,
        content: editingPost.content || "",
        category: editingPost.category || "General",
        type: editingPost.type || "job",
        status: editingPost.status || "draft",
        board: editingPost.board || "",
        lastDate: editingPost.lastDate || "",
        applyLink: editingPost.applyLink || "",
        eligibility: editingPost.eligibility || "",
        feeGeneral: editingPost.feeGeneral || "",
        feeReserved: editingPost.feeReserved || "",
        paymentMode: editingPost.paymentMode || "",
        startDate: editingPost.startDate || "",
        examDate: editingPost.examDate || "",
        views: editingPost.views || 0,
        isFeatured: !!editingPost.isFeatured,
        image: editingPost.image || "",
        publishedAt: editingPost.publishedAt || (editingPost.status === "published" ? new Date().toISOString() : ""),
        createdAt: editingPost.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await savePost({
        ...payload,
        id: editingPost.id,
      });

      setEditingPost(null);
      setToast({ message: "Post saved successfully!", type: "success" });
      onRefresh();
    } catch (error) {
      console.error("Error saving post:", error);
      setToast({ message: "Failed to save post.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const executeDelete = async () => {
    if (!postToDelete) return;
    try {
      await deletePost(postToDelete);
      setToast({ message: "Post deleted successfully!", type: "success" });
      onRefresh();
    } catch (error) {
      console.error("Error deleting post:", error);
      setToast({ message: "Failed to delete post.", type: "error" });
    } finally {
      setPostToDelete(null);
    }
  };

  return (
    <div className="space-y-6" id="cc-admin-posts-view">
      {/* List / Form Controller */}
      {!editingPost ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-bold text-slate-900 font-display">Manage Bulletins</h2>
              <p className="text-xs text-slate-500">Create, publish, edit, or delete recruitment files.</p>
            </div>
            <button
              onClick={handleCreateNew}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Plus className="h-4 w-4" /> Create Update
            </button>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                    <th className="px-6 py-4">Title &amp; Type</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Views</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-600">
                  {posts.map((post) => (
                    <tr key={post.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-800 max-w-sm truncate">{post.title}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1">
                          <span className="font-bold uppercase tracking-wide">{post.type.replace("_", " ")}</span>
                          <span>•</span>
                          <span>{post.board || "No Board"}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded font-semibold">
                          {post.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            post.status === "published"
                              ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                              : "bg-amber-50 text-amber-600 border border-amber-100"
                          }`}
                        >
                          {post.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-mono font-medium">{post.views || 0}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => setEditingPost(post)}
                          className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg hover:text-slate-950 border border-slate-100 transition-colors"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setPostToDelete(post.id)}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg border border-rose-100/40 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {posts.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-10 text-center text-slate-400 font-medium">
                        No articles posted yet. Click 'Create Update' to add files.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Form view for Edit/Create */
        <form onSubmit={handleSave} className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
          <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center">
            <h3 className="font-display font-bold text-sm tracking-wide flex items-center gap-2">
              <FileText className="h-4.5 w-4.5 text-indigo-400" />
              {editingPost.id ? "Edit Educational Update" : "Create Career update"}
            </h3>
            <button
              type="button"
              onClick={() => setEditingPost(null)}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 space-y-6 text-xs text-slate-600 font-medium">
            
            {/* Title & Slug */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold uppercase tracking-wider">Bullet Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. SSC CGL recruitment exam results 2024"
                  value={editingPost.title || ""}
                  onChange={(e) => {
                    const title = e.target.value;
                    setEditingPost((prev) => ({
                      ...prev,
                      title,
                      slug: prev?.id ? prev.slug : generateSlug(title), // Auto-slug on create only
                    }));
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold uppercase tracking-wider">SEO URL Slug</label>
                <input
                  type="text"
                  required
                  placeholder="ssc-cgl-recruitment-exam-results-2024"
                  value={editingPost.slug || ""}
                  onChange={(e) => setEditingPost((prev) => ({ ...prev, slug: generateSlug(e.target.value) }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            {/* Type, Category & Board */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold uppercase tracking-wider">Post Type</label>
                <select
                  value={editingPost.type || "job"}
                  onChange={(e) => setEditingPost((prev) => ({ ...prev, type: e.target.value as PostType }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="job">Government Job</option>
                  <option value="result">Exam Result</option>
                  <option value="admit_card">Admit Card</option>
                  <option value="scheme">Welfare Scheme</option>
                  <option value="news">Latest News</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold uppercase tracking-wider">Category</label>
                <select
                  value={editingPost.category || ""}
                  onChange={(e) => setEditingPost((prev) => ({ ...prev, category: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                  {categories.length === 0 && <option value="General">General</option>}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold uppercase tracking-wider">Recruitment Board</label>
                <input
                  type="text"
                  placeholder="e.g. Staff Selection Commission (SSC)"
                  value={editingPost.board || ""}
                  onChange={(e) => setEditingPost((prev) => ({ ...prev, board: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>
            </div>

            {/* Overview Table Details (Dates, Fees, Eligibility, Apply Link) */}
            <div className="bg-slate-50/50 p-5 rounded-xl border border-slate-200/50 space-y-4">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wide block border-b border-slate-200 pb-1.5">
                Bullet Summary &amp; Overview Tables (Optional, recommended for jobs/results)
              </span>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold uppercase">Registration Start Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Nov 1, 2024"
                    value={editingPost.startDate || ""}
                    onChange={(e) => setEditingPost((prev) => ({ ...prev, startDate: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold uppercase text-rose-600">Apply Last Date</label>
                  <input
                    type="text"
                    placeholder="e.g. Dec 15, 2024"
                    value={editingPost.lastDate || ""}
                    onChange={(e) => setEditingPost((prev) => ({ ...prev, lastDate: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold uppercase">Exam Date / Release</label>
                  <input
                    type="text"
                    placeholder="e.g. Jan 2025"
                    value={editingPost.examDate || ""}
                    onChange={(e) => setEditingPost((prev) => ({ ...prev, examDate: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold uppercase">General/OBC Fee</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹100/-"
                    value={editingPost.feeGeneral || ""}
                    onChange={(e) => setEditingPost((prev) => ({ ...prev, feeGeneral: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold uppercase">Reserved Category Fee</label>
                  <input
                    type="text"
                    placeholder="e.g. ₹0/- (Nil)"
                    value={editingPost.feeReserved || ""}
                    onChange={(e) => setEditingPost((prev) => ({ ...prev, feeReserved: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold uppercase">Fee Payment Mode</label>
                  <input
                    type="text"
                    placeholder="e.g. Debit Card / Net Banking"
                    value={editingPost.paymentMode || ""}
                    onChange={(e) => setEditingPost((prev) => ({ ...prev, paymentMode: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold uppercase">Eligibility Qualifications</label>
                  <input
                    type="text"
                    placeholder="e.g. 10+2 Intermediate with minimum 50% Marks"
                    value={editingPost.eligibility || ""}
                    onChange={(e) => setEditingPost((prev) => ({ ...prev, eligibility: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-400 font-semibold uppercase">Official Apply Link</label>
                  <input
                    type="url"
                    placeholder="https://ssc.gov.in"
                    value={editingPost.applyLink || ""}
                    onChange={(e) => setEditingPost((prev) => ({ ...prev, applyLink: e.target.value }))}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Featured and Status toggles */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold uppercase tracking-wider">Status</label>
                <select
                  value={editingPost.status || "draft"}
                  onChange={(e) => setEditingPost((prev) => ({ ...prev, status: e.target.value as PostStatus }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-900"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400 font-bold uppercase tracking-wider">Image Banner URL</label>
                <input
                  type="url"
                  placeholder="https://res.cloudinary.com/..."
                  value={editingPost.image || ""}
                  onChange={(e) => setEditingPost((prev) => ({ ...prev, image: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="flex items-center gap-3 pt-6 pl-4">
                <input
                  type="checkbox"
                  id="isFeatured"
                  checked={!!editingPost.isFeatured}
                  onChange={(e) => setEditingPost((prev) => ({ ...prev, isFeatured: e.target.checked }))}
                  className="h-4.5 w-4.5 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300"
                />
                <label htmlFor="isFeatured" className="text-slate-700 font-bold uppercase tracking-wide cursor-pointer">
                  Feature on Home
                </label>
              </div>
            </div>

            {/* Markdown content */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-slate-400 font-bold uppercase tracking-wider">Notification Markdown Content</label>
                <span className="text-[10px] text-slate-400 font-medium">Supports # H1, ## H2, **Bold**, [Links](url), and - Bullets</span>
              </div>
              <textarea
                rows={12}
                required
                placeholder="Write recruitment details, eligibility criteria, vacancies, and application guidelines here..."
                value={editingPost.content || ""}
                onChange={(e) => setEditingPost((prev) => ({ ...prev, content: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 font-mono text-xs"
              />
            </div>

          </div>

          <div className="bg-slate-50 border-t border-slate-100 px-6 py-4 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditingPost(null)}
              className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-slate-700 font-bold text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Save className="h-4.5 w-4.5" />
              {isSaving ? "Saving..." : "Save Update"}
            </button>
          </div>
        </form>
      )}

      {/* Custom Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!postToDelete}
        title="Confirm Deletion"
        message="Are you absolutely sure you want to delete this recruitment bulletin update? This action cannot be undone."
        onConfirm={executeDelete}
        onCancel={() => setPostToDelete(null)}
      />

      {/* Custom Success/Error Toast */}
      {toast && (
        <NotificationToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
