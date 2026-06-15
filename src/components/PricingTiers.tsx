import React, { useState } from "react";
import { useFirebase } from "./FirebaseProvider";
import { Shield, Sparkles, Check, Flame, Award, CreditCard, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

export const PricingTiers: React.FC = () => {
  const { user, profile, upgradeTier } = useFirebase();
  const [successMsg, setSuccessMsg] = useState("");
  const [loadingTier, setLoadingTier] = useState<string | null>(null);

  const checkoutSimulation = async (tier: "solo" | "commercial") => {
    if (!user) {
      alert("Please sign in using Google in the top-right header first to test interactive pricing changes.");
      return;
    }
    setLoadingTier(tier);
    setSuccessMsg("");
    
    try {
      // Simulate Stripe redirect delay
      await new Promise(resolve => setTimeout(resolve, 800));
      await upgradeTier(tier);
      setSuccessMsg(`Success! Your ShipSafe profile has updated to [${tier.toUpperCase()} EDITION] in Firestore.`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTier(null);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto py-8 px-4" id="tier-pricing-panels">
      
      {/* Title block */}
      <div className="text-center max-w-xl mx-auto mb-10">
        <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 border border-emerald-500/15 py-1 px-3 rounded-full font-semibold">
          No Landlords, No Middlemen
        </span>
        <h2 className="text-xl md:text-2xl font-medium tracking-tight text-zinc-100 mt-4">
          Lock in Founding Security Rights
        </h2>
        <p className="text-xs text-zinc-500 mt-1">
          One-time digital purchase. Native file bundle with LIFETIME commercial rights directly hosted on your servers. No monthly platform dependencies.
        </p>
      </div>

      {successMsg && (
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-emerald-500/10 border border-emerald-500/25 p-4 rounded-xl text-center text-xs font-mono text-emerald-400 max-w-md mx-auto mb-8"
        >
          {successMsg}
        </motion.div>
      )}

      {/* Grid wrapper */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
        
        {/* 1. SOLO EDITION CARD */}
        <div className={`rounded-2xl p-6 bg-zinc-900/50 backdrop-blur-md border transition-all flex flex-col justify-between ${
          profile?.tier === "solo" 
            ? "border-emerald-500/50 bg-emerald-500/[0.01]" 
            : "border-zinc-800"
        }`}>
          <div>
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">Solo Edition</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-500">Founders Offer</span>
            </div>
            
            <div className="mb-6">
              <span className="text-3xl font-mono font-bold text-zinc-150">$39</span>
              <span className="text-xs text-zinc-650 ml-1">/ one-time</span>
              <p className="text-xs text-zinc-500 mt-2">
                Ideal for builders, startup founders & indie hackers launching their own single-scope apps.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-zinc-850 text-xs mb-8">
              <p className="text-zinc-400 font-mono tracking-wider text-[10px] uppercase">What's Included:</p>
              
              <div className="flex gap-2 text-zinc-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>AGENTS.md & Cursor instructions</span>
              </div>
              <div className="flex gap-2 text-zinc-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>12-Point Readiness Scorecard spreadsheet</span>
              </div>
              <div className="flex gap-2 text-zinc-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Security preflight protocol guides</span>
              </div>
              <div className="flex gap-2 text-zinc-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Emergency app-crash recovery steps</span>
              </div>
              <div className="flex gap-2 text-zinc-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Personal app launch license</span>
              </div>
            </div>
          </div>

          <button
            id="buy-btn-solo"
            onClick={() => checkoutSimulation("solo")}
            disabled={loadingTier !== null}
            className={`w-full py-2.5 rounded-lg text-xs font-mono uppercase font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              profile?.tier === "solo"
                ? "bg-zinc-800 border border-emerald-500/20 text-emerald-400"
                : "bg-zinc-150 hover:bg-white text-zinc-950"
            }`}
          >
            {loadingTier === "solo" ? (
              "Securing checkout..."
            ) : profile?.tier === "solo" ? (
              "✓ Active Tier"
            ) : (
              <>
                <CreditCard className="w-3.5 h-3.5" />
                Unlock Solo Edition
              </>
            )}
          </button>
        </div>

        {/* 2. COMMERCIAL EDITION CARD */}
        <div className={`rounded-2xl p-6 bg-zinc-900/50 backdrop-blur-md border relative transition-all flex flex-col justify-between ${
          profile?.tier === "commercial" 
            ? "border-emerald-500 bg-emerald-500/[0.01]" 
            : "border-zinc-700"
        }`}>
          <div className="absolute top-0 right-6 translate-y-[-50%] bg-emerald-500 text-zinc-950 font-sans font-semibold text-[9px] uppercase px-2 py-0.5 rounded-full tracking-wider animate-pulse">
            Most Popular
          </div>
          
          <div>
            <div className="flex justify-between items-start mb-4">
              <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">Commercial Hub</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Lifetime Use</span>
            </div>
            
            <div className="mb-6">
              <span className="text-3xl font-mono font-bold text-zinc-100">$129</span>
              <span className="text-xs text-zinc-650 ml-1">/ lifetime</span>
              <p className="text-xs text-zinc-500 mt-2">
                Designed for freelancers, software agencies & consultants delivering AI agent projects.
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-zinc-850 text-xs mb-8">
              <p className="text-zinc-400 font-mono tracking-wider text-[10px] uppercase">Everything in Solo plus:</p>
              
              <div className="flex gap-2 text-zinc-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-zinc-300 font-semibold">Commercial Client Use Rights</span>
              </div>
              <div className="flex gap-2 text-zinc-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Client-ready preflight audit template files</span>
              </div>
              <div className="flex gap-2 text-zinc-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Editable .docx master manual documents</span>
              </div>
              <div className="flex gap-2 text-zinc-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Google/Kaggle course portfolio pack files</span>
              </div>
              <div className="flex gap-2 text-zinc-400">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Launch-Page builder + Product Hunt copy templates</span>
              </div>
            </div>
          </div>

          <button
            id="buy-btn-commercial"
            onClick={() => checkoutSimulation("commercial")}
            disabled={loadingTier !== null}
            className={`w-full py-2.5 rounded-lg text-xs font-mono uppercase font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
              profile?.tier === "commercial"
                ? "bg-zinc-800 border border-emerald-500 text-emerald-400"
                : "bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
            }`}
          >
            {loadingTier === "commercial" ? (
              "Securing checkout..."
            ) : profile?.tier === "commercial" ? (
              "✓ Active Commercial License"
            ) : (
              <>
                <CreditCard className="w-3.5 h-3.5" />
                Get Commercial Lifetime
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
};
