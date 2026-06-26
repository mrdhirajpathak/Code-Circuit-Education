import { AlertTriangle, Key, Server, Terminal, Shield } from "lucide-react";

export default function FirebaseSetupWarning() {
  return (
    <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center p-6 text-[#0d1c2f] font-sans">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl border border-[#c5c6ce]/30 p-8 space-y-6">
        <div className="flex items-center gap-4 border-b border-[#c5c6ce]/20 pb-6">
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
            <AlertTriangle className="w-8 h-8 text-amber-500" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#031632]">
              Firebase Setup Required
            </h1>
            <p className="text-sm text-[#44474d] mt-1">
              Configuration is missing or incomplete
            </p>
          </div>
        </div>

        <p className="text-[#44474d] text-sm leading-relaxed">
          Code Circuit relies on <strong>Firebase Firestore</strong> and{" "}
          <strong>Firebase Authentication</strong> for real-time data and admin access.
          To run the application, please configure your local <code>.env</code> file
          with your project credentials.
        </p>

        <div className="bg-[#eff4ff] border border-[#dde9ff] rounded-xl p-5 space-y-4">
          <h2 className="font-semibold text-sm text-[#031632] flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#031632]" /> Required Environment Variables
          </h2>
          <div className="bg-[#031632] text-zinc-300 font-mono text-xs p-4 rounded-lg overflow-x-auto space-y-1 select-all">
            <p className="text-emerald-400"># Define these in your /.env file</p>
            <p>VITE_FIREBASE_API_KEY="AIzaSy..."</p>
            <p>VITE_FIREBASE_AUTH_DOMAIN="code-circuit.firebaseapp.com"</p>
            <p>VITE_FIREBASE_PROJECT_ID="code-circuit"</p>
            <p>VITE_FIREBASE_STORAGE_BUCKET="code-circuit.appspot.com"</p>
            <p>VITE_FIREBASE_MESSAGING_SENDER_ID="1234567890"</p>
            <p>VITE_FIREBASE_APP_ID="1:1234:web:abcd"</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="flex items-start gap-3 p-4 bg-[#f8f9ff] rounded-xl border border-[#c5c6ce]/20">
            <Key className="w-5 h-5 text-[#4e5f7e] mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-[#031632]">Secrets Admin Key</h3>
              <p className="text-[11px] text-[#44474d] mt-0.5">
                The credentials will be loaded securely client-side.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 p-4 bg-[#f8f9ff] rounded-xl border border-[#c5c6ce]/20">
            <Shield className="w-5 h-5 text-[#4e5f7e] mt-0.5" />
            <div>
              <h3 className="text-xs font-semibold text-[#031632]">Zero-Trust Security</h3>
              <p className="text-[11px] text-[#44474d] mt-0.5">
                Admin permissions are verified on Firestore via rules.
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-[#c5c6ce]/20 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#44474d]">
          <span className="flex items-center gap-1.5">
            <Server className="w-4 h-4 text-emerald-500" />
            Ready for Vercel &amp; Cloud Run
          </span>
          <span className="font-medium text-[#4e5f7e]">
            Code Circuit • Modernist CMS v2.4.0
          </span>
        </div>
      </div>
    </div>
  );
}
