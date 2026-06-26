import React, { useState } from "react";
import { Plus, Trash2, FolderPlus, Save } from "lucide-react";
import { Category } from "../types";
import { saveCategory, deleteCategory } from "../lib/db";
import NotificationToast from "./NotificationToast";
import ConfirmationModal from "./ConfirmationModal";

interface AdminCategoriesTabProps {
  categories: Category[];
  onRefresh: () => void;
}

export default function AdminCategoriesTab({ categories, onRefresh }: AdminCategoriesTabProps) {
  const [newCatName, setNewCatName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [catToDelete, setCatToDelete] = useState<string | null>(null);

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_]+/g, "-")
      .replace(/^-+|-+$/g, "");
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    setIsSaving(true);
    try {
      const slug = generateSlug(newCatName);
      // Generate a clean ID
      const catId = `cat-${Date.now()}`;
      await saveCategory({
        id: catId,
        name: newCatName.trim(),
        slug: slug,
      });

      setNewCatName("");
      setToast({ message: "Category created successfully!", type: "success" });
      onRefresh();
    } catch (error) {
      console.error("Error creating category:", error);
      setToast({ message: "Failed to save category.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const executeDelete = async () => {
    if (!catToDelete) return;
    try {
      await deleteCategory(catToDelete);
      setToast({ message: "Category deleted successfully!", type: "success" });
      onRefresh();
    } catch (error) {
      console.error("Error deleting category:", error);
      setToast({ message: "Failed to delete category.", type: "error" });
    } finally {
      setCatToDelete(null);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="cc-admin-categories-view">
      
      {/* Category List */}
      <div className="md:col-span-7 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 font-display">Global Categories</h2>
          <p className="text-xs text-slate-500">Group job updates, results, and bulletins efficiently.</p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Category Name</th>
                <th className="px-6 py-4">URL Slug</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-600 font-medium">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-slate-800 font-bold">{cat.name}</td>
                  <td className="px-6 py-4 font-mono text-slate-400">{cat.slug}</td>
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => setCatToDelete(cat.id)}
                      className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg border border-rose-100/40 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-10 text-center text-slate-400 font-medium">
                    No active category filters. Please add some on the right.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Category Form (Right Pane) */}
      <div className="md:col-span-5 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 font-display">New Category</h2>
          <p className="text-xs text-slate-500 font-medium">Define a new segment filter.</p>
        </div>

        <form onSubmit={handleAddCategory} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Category Name</label>
            <input
              type="text"
              required
              placeholder="e.g. UPSC Examinations"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 font-medium"
            />
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-[10px] text-slate-400 font-medium leading-relaxed">
            URL Slug will be generated automatically based on your entry. Double-check for spacing and correct typography.
          </div>

          <button
            type="submit"
            disabled={isSaving || !newCatName.trim()}
            className="w-full bg-slate-900 text-white font-bold py-2.5 px-4 rounded-xl text-xs hover:bg-slate-800 transition-colors flex items-center justify-center gap-1.5 shadow-sm"
          >
            <FolderPlus className="h-4.5 w-4.5" />
            {isSaving ? "Saving..." : "Add Category"}
          </button>
        </form>
      </div>

      {/* Custom Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!catToDelete}
        title="Confirm Category Deletion"
        message="Are you sure you want to delete this category? Any associated articles will remain but their category reference will be unchanged."
        onConfirm={executeDelete}
        onCancel={() => setCatToDelete(null)}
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
