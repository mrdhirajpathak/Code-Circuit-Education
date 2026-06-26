import React from "react";
import AdRenderer from "./AdRenderer";

interface AdComponentProps {
  code?: string;
  enabled?: boolean;
  className?: string;
}

/**
 * Reusable Banner Ad Component
 * Centered, clean layout with an optional subtle, professional label.
 * Renders absolutely nothing if disabled or if code is empty.
 */
export function BannerAd({ code, enabled = true, className = "" }: AdComponentProps) {
  if (!enabled || !code || code.trim() === "") {
    return null;
  }

  return (
    <div className={`w-full flex flex-col items-center justify-center py-4 my-2 select-none ${className}`} id="adsterra-banner-ad-container">
      <span className="text-[9px] font-medium text-slate-400 uppercase tracking-widest mb-1.5 block text-center">
        Advertisement
      </span>
      <div className="w-full max-w-full overflow-hidden flex justify-center items-center">
        <AdRenderer code={code} enabled={enabled} />
      </div>
    </div>
  );
}

/**
 * Reusable Native Banner / Organic Recommendation Ad Component
 * Spanned/integrated layout, suited for content sections and bento grids.
 * Renders absolutely nothing if disabled or if code is empty.
 */
export function NativeAd({ code, enabled = true, className = "" }: AdComponentProps) {
  if (!enabled || !code || code.trim() === "") {
    return null;
  }

  return (
    <div className={`w-full bg-slate-50 border border-slate-200/40 rounded-2xl p-4 my-4 select-none ${className}`} id="adsterra-native-ad-container">
      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-2 block text-center">
        Sponsored Links
      </span>
      <div className="w-full max-w-full overflow-hidden flex justify-center items-center">
        <AdRenderer code={code} enabled={enabled} />
      </div>
    </div>
  );
}
