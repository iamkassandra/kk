import React, { useState } from "react";
import { FirebaseProvider, useFirebase } from "./components/FirebaseProvider";
import { loginWithGoogle, logoutUser, testConnection } from "./firebase";
import { RiskScanner } from "./components/RiskScanner";
import { AgentReviewChat } from "./components/AgentReviewChat";
import { AssetGenerator } from "./components/AssetGenerator";
import { LaunchPreflight } from "./components/LaunchPreflight";
import { PricingTiers } from "./components/PricingTiers";
import { Shield, Sparkles, Layout, Brain, ListCollapse, LogIn, LogOut, Code, AlertCircle, Info, Calendar } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Tying the dashboard elements under the active Firebase context wrapper
function DashboardContent() {
  const { user, profile, loading } = useFirebase();
  const [activeTab, setActiveTab] = useState<"scan" | "chat" | "asset" | "preflight" | "pricing">("scan");

  const [authLoading, setAuthLoading] = useState(false);

  const handleSignIn = async () => {
    setAuthLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error(err);
    }
  };

  // Maps active subscription tags beautifully
  const getTierBadge = (tier: string) => {
    switch (tier) {
      case "solo": return "text-cyan-400 bg-cyan-500/10 border-cyan-500/20 [SOLO CODE MASTER]";
      case "commercial": return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20 [COMMERCIAL AUDITOR]";
      default: return "text-zinc-400 bg-zinc-950 border-zinc-800 [ANONYMOUS BUILDER]";
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between selection:bg-emerald-500/20 selection:text-emerald-300">
      
      {/* 1. SECURE SITE NAVIGATION HEADER */}
      <header className="bg-zinc-900/40 backdrop-blur-md border-b border-zinc-900 sticky top-0 z-50 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
              <Shield className="w-5 h-5 text-zinc-950" />
            </div>
            <div>
              <h1 className="text-sm font-display font-semibold tracking-tight text-zinc-100 uppercase flex items-center gap-1">
                SHIPSAFE AI
              </h1>
              <span className="block text-[9px] font-mono uppercase text-zinc-500 tracking-wider">
                Vibe-Coding Launch Guardrail Kit
              </span>
            </div>
          </div>

          {/* User Auth controls */}
          <div className="flex items-center gap-3">
            {loading ? (
              <span className="text-xs font-mono text-zinc-600 uppercase animate-pulse">Syncing...</span>
            ) : user ? (
              <div className="flex items-center gap-3">
                {/* Profile Display */}
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-[11px] font-mono text-zinc-400 font-medium">
                    {user.displayName || user.email}
                  </span>
                  <span className={`text-[8px] font-mono uppercase px-2 py-0.5 rounded border text-center w-fit ml-auto mt-0.5 ${getTierBadge(profile?.tier || "free")}`}>
                  </span>
                </div>
                {user.photoURL && (
                  <img
                    src={user.photoURL}
                    alt="Builder Avatar"
                    referrerPolicy="no-referrer"
                    className="w-8 h-8 rounded-full border border-zinc-800"
                  />
                )}
                <button
                  id="google-signout-btn"
                  onClick={handleSignOut}
                  className="bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-zinc-200 p-2 rounded-lg border border-zinc-800/80 transition-colors cursor-pointer"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                id="google-signin-btn"
                disabled={authLoading}
                onClick={handleSignIn}
                className="bg-zinc-150 hover:bg-white text-zinc-950 text-xs font-mono py-2 px-4 rounded-lg flex items-center gap-2 font-medium cursor-pointer transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                {authLoading ? "Verifying..." : "Auth Sign In"}
              </button>
            )}
          </div>

        </div>
      </header>

      {/* 2. COURSE ALERT BANNER */}
      <div className="bg-emerald-950/20 border-b border-emerald-500/10 py-2.5 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2 text-emerald-400">
            <Calendar className="w-4 h-4 shrink-0" />
            <span>
              Google & Kaggle's <b>AI Agents Intensive Course Capstone</b> runs June 15–19, 2026. Secure your submission.
            </span>
          </div>
          <button 
            onClick={() => setActiveTab("preflight")} 
            className="text-[10px] font-mono uppercase bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded cursor-pointer transition-colors"
          >
            Get Agent Scopes
          </button>
        </div>
      </div>

      {/* 3. CORE INTERACTIVE CONTROL SWITCHERS */}
      <main className="flex-1 w-full max-w-7xl mx-auto py-8 px-6 space-y-8">
        
        {/* Dynamic Nav Tabs */}
        <div className="flex overflow-x-auto gap-2 p-1 bg-zinc-900/60 rounded-xl border border-zinc-850/60 w-fit max-w-full">
          <button
            id="tab-scan"
            onClick={() => setActiveTab("scan")}
            className={`px-4 py-2.5 rounded-lg text-xs font-mono uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "scan" 
                ? "bg-zinc-950 text-emerald-400 font-semibold border border-zinc-800 shadow-sm" 
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            AI App Safety Scan
          </button>

          <button
            id="tab-chat"
            onClick={() => setActiveTab("chat")}
            className={`px-4 py-2.5 rounded-lg text-xs font-mono uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "chat" 
                ? "bg-zinc-950 text-emerald-400 font-semibold border border-zinc-800 shadow-sm" 
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            Threat Guard Chat
          </button>

          <button
            id="tab-asset"
            onClick={() => setActiveTab("asset")}
            className={`px-4 py-2.5 rounded-lg text-xs font-mono uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "asset" 
                ? "bg-zinc-950 text-emerald-400 font-semibold border border-zinc-800 shadow-sm" 
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Social Asset Engine
          </button>

          <button
            id="tab-preflight"
            onClick={() => setActiveTab("preflight")}
            className={`px-4 py-2.5 rounded-lg text-xs font-mono uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "preflight" 
                ? "bg-zinc-950 text-emerald-400 font-semibold border border-zinc-800 shadow-sm" 
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            Preflight Repository
          </button>

          <button
            id="tab-pricing"
            onClick={() => setActiveTab("pricing")}
            className={`px-4 py-2.5 rounded-lg text-xs font-mono uppercase flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === "pricing" 
                ? "bg-zinc-950 text-emerald-400 font-semibold border border-zinc-800 shadow-sm" 
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Layout className="w-3.5 h-3.5" />
            Founding Licenses
          </button>
        </div>

        {/* 4. ACTIVE PORTAL CONTENT */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
            >
              {activeTab === "scan" && <RiskScanner />}
              {activeTab === "chat" && <AgentReviewChat />}
              {activeTab === "asset" && <AssetGenerator />}
              {activeTab === "preflight" && <LaunchPreflight />}
              {activeTab === "pricing" && <PricingTiers />}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* 5. AESTHETIC FOOTER CITATION */}
      <footer className="bg-zinc-950 border-t border-zinc-900 py-6 px-6 mt-12 text-center text-xs text-zinc-650">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 ShipSafe AI. Not associated with Google LLC, Kaggle, Anthropic, or OpenAI. All assets registered under local commercial licenses.</p>
          <div className="flex gap-4 font-mono text-[10px]">
            <a href="#ship-ready-scanner" className="hover:text-zinc-400 uppercase">Interactive Scan</a>
            <span className="text-zinc-800">|</span>
            <a href="#tier-pricing-panels" className="hover:text-zinc-400 uppercase font-semibold text-emerald-400">Upgrade Edition</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default function App() {
  return (
    <FirebaseProvider>
      <DashboardContent />
    </FirebaseProvider>
  );
}
