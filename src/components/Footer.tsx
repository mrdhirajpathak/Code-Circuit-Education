import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Shield, Instagram, Youtube } from "lucide-react";
import { fetchAppSettings } from "../lib/db";
import { AppSettings } from "../types";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    async function loadSettings() {
      try {
        const s = await fetchAppSettings();
        setSettings(s);
      } catch (err) {
        console.error("Error loading footer settings:", err);
      }
    }
    loadSettings();
  }, []);

  const instagramUrl = settings?.instagramUrl || "https://instagram.com/codecircuit";
  const youtubeUrl = settings?.youtubeUrl || "https://youtube.com/@codecircuit";

  return (
    <footer className="bg-slate-900 text-slate-400 font-sans border-t border-slate-800" id="cc-main-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 col-span-1 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-white rounded-lg flex items-center justify-center">
                <span className="font-display font-extrabold text-slate-900 text-base">C</span>
              </div>
              <span className="font-display font-extrabold text-lg tracking-tight text-white">
                Code<span className="text-slate-400 font-medium">Circuit</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Code Circuit is India's premier educational updates portal. We deliver authenticated intelligence on government jobs, recruitment examinations, results, and welfare schemes.
            </p>
          </div>

          {/* Quick categories links */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Portals</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/jobs" className="hover:text-white transition-colors">Latest Govt Jobs</Link>
              </li>
              <li>
                <Link to="/jobs?type=result" className="hover:text-white transition-colors">Exam Results</Link>
              </li>
              <li>
                <Link to="/jobs?type=admit_card" className="hover:text-white transition-colors">Admit Cards</Link>
              </li>
              <li>
                <Link to="/jobs?type=scheme" className="hover:text-white transition-colors">Welfare Schemes</Link>
              </li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wider uppercase mb-4">Information</h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-slate-500" />
                <span>info@codecircuit.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-slate-500" />
                <span>Secure Server Infrastructure</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <p>&copy; {currentYear} Code Circuit. All rights reserved.</p>
          
          {/* Social media logos */}
          <div className="flex items-center gap-4" id="footer-social-links">
            <span className="text-slate-500 font-medium">Connect with us:</span>
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-pink-400 rounded-lg transition-all"
              title="Instagram Profile"
            >
              <Instagram className="h-4.5 w-4.5" />
            </a>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-rose-500 rounded-lg transition-all"
              title="YouTube Channel"
            >
              <Youtube className="h-4.5 w-4.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
