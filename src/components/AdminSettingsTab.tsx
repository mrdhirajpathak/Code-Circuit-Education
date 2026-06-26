import React, { useState } from "react";
import { Save, Globe, Eye, Instagram, Youtube } from "lucide-react";
import { AppSettings } from "../types";
import { saveAppSettings } from "../lib/db";
import NotificationToast from "./NotificationToast";

interface AdminSettingsTabProps {
  settings: AppSettings;
  onRefresh: () => void;
}

export default function AdminSettingsTab({ settings, onRefresh }: AdminSettingsTabProps) {
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [websiteTitle, setWebsiteTitle] = useState(settings.websiteTitle || "");
  const [websiteDescription, setWebsiteDescription] = useState(settings.websiteDescription || "");
  const [instagramUrl, setInstagramUrl] = useState(settings.instagramUrl || "https://instagram.com/codecircuit");
  const [youtubeUrl, setYoutubeUrl] = useState(settings.youtubeUrl || "https://youtube.com/@codecircuit");
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveAppSettings({
        websiteTitle: websiteTitle.trim(),
        websiteDescription: websiteDescription.trim(),
        instagramUrl: instagramUrl.trim(),
        youtubeUrl: youtubeUrl.trim(),
      });
      setToast({ message: "Website settings saved successfully!", type: "success" });
      onRefresh();
    } catch (error) {
      console.error("Error saving website settings:", error);
      setToast({ message: "Failed to update website settings.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6" id="cc-admin-settings-view">
      
      <div>
        <h2 className="text-lg font-bold text-slate-900 font-display">General Website Customization</h2>
        <p className="text-xs text-slate-500 font-medium">Update SEO titles, greetings, and descriptions across the application portals.</p>
      </div>

      <form onSubmit={handleSaveSettings} className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm space-y-5">
        
        {/* Website Title */}
        <div className="space-y-1.5 text-xs text-slate-600 font-medium">
          <label className="text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Globe className="h-4.5 w-4.5 text-slate-400" /> Hero Title Banner
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Code Circuit - Indian Govt Recruitment Intelligence"
            value={websiteTitle}
            onChange={(e) => setWebsiteTitle(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 font-bold text-sm"
          />
        </div>

        {/* Website Description */}
        <div className="space-y-1.5 text-xs text-slate-600 font-medium">
          <label className="text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
            <Eye className="h-4.5 w-4.5 text-slate-400" /> Portal Subtitle / SEO Description
          </label>
          <textarea
            rows={5}
            required
            placeholder="India's premier education portal for secure careers..."
            value={websiteDescription}
            onChange={(e) => setWebsiteDescription(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 leading-relaxed font-medium"
          />
        </div>

        {/* Social Media Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5 text-xs text-slate-600 font-medium">
            <label className="text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Instagram className="h-4.5 w-4.5 text-pink-600" /> Instagram Profile URL
            </label>
            <input
              type="url"
              placeholder="https://instagram.com/your-profile"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 font-semibold"
            />
          </div>

          <div className="space-y-1.5 text-xs text-slate-600 font-medium">
            <label className="text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Youtube className="h-4.5 w-4.5 text-rose-600" /> YouTube Channel URL
            </label>
            <input
              type="url"
              placeholder="https://youtube.com/@your-channel"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 font-semibold"
            />
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-[10px] text-slate-400 font-medium leading-relaxed">
          These changes are pushed dynamically to Firestore and will immediately propagate to all users visiting the homepage, including SEO meta crawlers and footer social icons.
        </div>

        {/* Action Button */}
        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Save className="h-4.5 w-4.5" />
            {isSaving ? "Saving..." : "Save Customization"}
          </button>
        </div>

      </form>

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
