import { useEffect, useRef } from "react";

interface AdRendererProps {
  code?: string;
  enabled?: boolean;
}

export default function AdRenderer({ code, enabled }: AdRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled || !code || !containerRef.current) return;

    // Clear previous contents
    containerRef.current.innerHTML = "";

    // Create a wrapper for the raw HTML
    const wrapper = document.createElement("div");
    wrapper.className = "w-full flex justify-center items-center";
    wrapper.innerHTML = code.trim();

    // Extract all script elements
    const scripts = Array.from(wrapper.querySelectorAll("script"));
    
    // Remove scripts from the wrapper before appending wrapper to the DOM
    scripts.forEach((s) => s.remove());

    // Append the non-script elements
    containerRef.current.appendChild(wrapper);

    // Re-create and execute scripts in order
    scripts.forEach((oldScript) => {
      const newScript = document.createElement("script");
      
      // Copy all attributes (e.g., src, async, defer, type)
      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });

      // Copy inner script content if any
      if (oldScript.textContent) {
        newScript.textContent = oldScript.textContent;
      }

      // Append script to container to run it
      containerRef.current?.appendChild(newScript);
    });
  }, [code, enabled]);

  if (!enabled || !code || code.trim() === "") {
    return null;
  }

  return (
    <div className="w-full flex justify-center select-none" id="ad-wrapper-container">
      <div ref={containerRef} className="w-full max-w-full overflow-hidden flex justify-center items-center" />
    </div>
  );
}
