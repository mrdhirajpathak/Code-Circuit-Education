import React, { useState } from "react";
import { Save, ShieldCheck, SquareTerminal, Sparkles } from "lucide-react";
import { AppSettings } from "../types";
import { saveAppSettings } from "../lib/db";
import NotificationToast from "./NotificationToast";

interface AdminAdsTabProps {
  settings: AppSettings;
  onRefresh: () => void;
}

export default function AdminAdsTab({ settings, onRefresh }: AdminAdsTabProps) {
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  // Global Toggle
  const [adsEnabled, setAdsEnabled] = useState(settings.adsEnabled);

  // Individual location codes
  const [belowHeroCode, setBelowHeroCode] = useState(settings.belowHeroCode || "");
  const [betweenSectionsCode, setBetweenSectionsCode] = useState(settings.betweenSectionsCode || "");
  const [sidebarCode, setSidebarCode] = useState(settings.sidebarCode || "");
  const [articleAfterFirstSectionCode, setArticleAfterFirstSectionCode] = useState(settings.articleAfterFirstSectionCode || "");
  const [articleMiddleCode, setArticleMiddleCode] = useState(settings.articleMiddleCode || "");
  const [articleEndCode, setArticleEndCode] = useState(settings.articleEndCode || "");
  const [footerCode, setFooterCode] = useState(settings.footerCode || "");
  const [mobileStickyCode, setMobileStickyCode] = useState(settings.mobileStickyCode || "");

  // Individual location toggles (Select where ads appear)
  const [belowHeroEnabled, setBelowHeroEnabled] = useState(
    settings.belowHeroEnabled !== undefined ? settings.belowHeroEnabled : true
  );
  const [betweenSectionsEnabled, setBetweenSectionsEnabled] = useState(
    settings.betweenSectionsEnabled !== undefined ? settings.betweenSectionsEnabled : true
  );
  const [sidebarEnabled, setSidebarEnabled] = useState(
    settings.sidebarEnabled !== undefined ? settings.sidebarEnabled : true
  );
  const [articleAfterFirstSectionEnabled, setArticleAfterFirstSectionEnabled] = useState(
    settings.articleAfterFirstSectionEnabled !== undefined ? settings.articleAfterFirstSectionEnabled : true
  );
  const [articleMiddleEnabled, setArticleMiddleEnabled] = useState(
    settings.articleMiddleEnabled !== undefined ? settings.articleMiddleEnabled : true
  );
  const [articleEndEnabled, setArticleEndEnabled] = useState(
    settings.articleEndEnabled !== undefined ? settings.articleEndEnabled : true
  );
  const [footerEnabled, setFooterEnabled] = useState(
    settings.footerEnabled !== undefined ? settings.footerEnabled : true
  );
  const [mobileStickyEnabled, setMobileStickyEnabled] = useState(
    settings.mobileStickyEnabled !== undefined ? settings.mobileStickyEnabled : true
  );

  const [isSaving, setIsSaving] = useState(false);

  const handleSaveAds = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveAppSettings({
        adsEnabled,
        belowHeroCode: belowHeroCode.trim(),
        belowHeroEnabled,
        betweenSectionsCode: betweenSectionsCode.trim(),
        betweenSectionsEnabled,
        sidebarCode: sidebarCode.trim(),
        sidebarEnabled,
        articleAfterFirstSectionCode: articleAfterFirstSectionCode.trim(),
        articleAfterFirstSectionEnabled,
        articleMiddleCode: articleMiddleCode.trim(),
        articleMiddleEnabled,
        articleEndCode: articleEndCode.trim(),
        articleEndEnabled,
        footerCode: footerCode.trim(),
        footerEnabled,
        mobileStickyCode: mobileStickyCode.trim(),
        mobileStickyEnabled,
        // Sync backward compatibility keys for robust fallback support
        homepageBannerCode: belowHeroCode.trim(),
        sidebarBannerCode: sidebarCode.trim(),
        articleBannerCode: articleAfterFirstSectionCode.trim(),
        footerBannerCode: footerCode.trim(),
      });
      setToast({ message: "Adsterra advertising codes saved successfully!", type: "success" });
      onRefresh();
    } catch (error) {
      console.error("Error saving ad settings:", error);
      setToast({ message: "Failed to save ad settings.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  const adLocationsList = [
    {
      id: "belowHero",
      label: "Below Homepage Hero Section",
      description: "Appears directly underneath the homepage header/search banner. Excellent for a high-performing 728x90 desktop / 320x50 mobile banner.",
      code: belowHeroCode,
      setCode: setBelowHeroCode,
      enabled: belowHeroEnabled,
      setEnabled: setBelowHeroEnabled,
      placeholder: "Paste <script> or HTML code for Below Homepage Hero banner..."
    },
    {
      id: "betweenSections",
      label: "Between Homepage Sections",
      description: "Appears on the homepage between key panels like Latest Jobs and Government Schemes. Perfect for a responsive Native Banner.",
      code: betweenSectionsCode,
      setCode: setBetweenSectionsCode,
      enabled: betweenSectionsEnabled,
      setEnabled: setBetweenSectionsEnabled,
      placeholder: "Paste <script> or HTML code for Between Homepage Sections..."
    },
    {
      id: "sidebar",
      label: "Sidebar",
      description: "Appears in the right sidebar context rail on both the Homepage and Post Details. Great for a 300x250 square display ad.",
      code: sidebarCode,
      setCode: setSidebarCode,
      enabled: sidebarEnabled,
      setEnabled: setSidebarEnabled,
      placeholder: "Paste <script> or HTML code for Sidebar ad..."
    },
    {
      id: "articleAfterFirstSection",
      label: "After First Section of Every Article",
      description: "Appears right after key metadata overview table on every post page. Ideal for standard Native Banner or premium display ads.",
      code: articleAfterFirstSectionCode,
      setCode: setArticleAfterFirstSectionCode,
      enabled: articleAfterFirstSectionEnabled,
      setEnabled: setArticleAfterFirstSectionEnabled,
      placeholder: "Paste <script> or HTML code for Article First Section banner..."
    },
    {
      id: "articleMiddle",
      label: "Middle of Long Articles",
      description: "Appears centered inside long notification content, breaking up prose organically. Recommended for responsive native links.",
      code: articleMiddleCode,
      setCode: setArticleMiddleCode,
      enabled: articleMiddleEnabled,
      setEnabled: setArticleMiddleEnabled,
      placeholder: "Paste <script> or HTML code for Article Middle body banner..."
    },
    {
      id: "articleEnd",
      label: "End of Every Article",
      description: "Appears directly beneath the final notification details on every article. Outstanding for native recommendation widgets.",
      code: articleEndCode,
      setCode: setArticleEndCode,
      enabled: articleEndEnabled,
      setEnabled: setArticleEndEnabled,
      placeholder: "Paste <script> or HTML code for End of Article banner..."
    },
    {
      id: "footer",
      label: "Footer Section",
      description: "Renders at the very bottom center of the website above the system copyright credits. Ideal for a wide 728x90 leader banner.",
      code: footerCode,
      setCode: setFooterCode,
      enabled: footerEnabled,
      setEnabled: setFooterEnabled,
      placeholder: "Paste <script> or HTML code for Footer banner..."
    },
    {
      id: "mobileSticky",
      label: "Mobile Sticky Footer",
      description: "Affixed permanently to the screen bottom for handheld users, floating on top of main content with high click-through potential.",
      code: mobileStickyCode,
      setCode: setMobileStickyCode,
      enabled: mobileStickyEnabled,
      setEnabled: setMobileStickyEnabled,
      placeholder: "Paste <script> tag for mobile sticky popups or overlays..."
    }
  ];

  return (
    <div className="space-y-6" id="cc-admin-ads-view">
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 font-display flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-500" />
            Adsterra Advertisement Control
          </h2>
          <p className="text-xs text-slate-500 font-medium">Configure advertising placements, scripts, and selective target rails across our portals.</p>
        </div>
      </div>

      <form onSubmit={handleSaveAds} className="space-y-6">
        
        {/* Toggle Panel */}
        <div className="bg-white border border-slate-200/85 rounded-2xl p-5 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <ShieldCheck className="h-4.5 w-4.5 text-indigo-600" />
              Global Advertising Toggle
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">Turn all advertisements on or off globally. Preserves original layout perfectly if disabled.</p>
          </div>
          <div className="flex items-center">
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={adsEnabled}
                onChange={(e) => setAdsEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>
        </div>

        {/* Ad Placements Grid */}
        <div className="space-y-6">
          <div className="border-b border-slate-200 pb-2">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select Placements &amp; Configure Codes</h3>
          </div>

          <div className="grid grid-cols-1 gap-6 text-xs text-slate-600 font-medium">
            {adLocationsList.map((loc) => (
              <div key={loc.id} className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
                
                {/* Header with Title and checkbox toggle */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-50 pb-3">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                      <SquareTerminal className="h-4.5 w-4.5 text-indigo-500/80" />
                      {loc.label}
                    </h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed max-w-2xl">{loc.description}</p>
                  </div>
                  
                  {/* Toggle Checkbox ("Select where ads appear") */}
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 rounded-lg px-3 py-1.5 shrink-0">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Active</span>
                    <input
                      type="checkbox"
                      id={`enable-${loc.id}`}
                      checked={loc.enabled}
                      onChange={(e) => loc.setEnabled(e.target.checked)}
                      className="h-4 w-4 rounded text-indigo-600 focus:ring-indigo-500 border-slate-300 cursor-pointer"
                    />
                  </div>
                </div>

                {/* Textarea code */}
                <div className="space-y-1">
                  <label htmlFor={`code-${loc.id}`} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    Adsterra Script Code
                  </label>
                  <textarea
                    id={`code-${loc.id}`}
                    rows={4}
                    placeholder={loc.placeholder}
                    value={loc.code}
                    onChange={(e) => loc.setCode(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-[11px]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Save Button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition-colors flex items-center gap-1.5 shadow-md hover:shadow-lg"
          >
            <Save className="h-4.5 w-4.5" />
            {isSaving ? "Saving Config..." : "Save Ad Settings"}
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
