import React, { useState, useEffect } from "react";
import { collection, addDoc, getDocs } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { useFirebase } from "./FirebaseProvider";
import { Image, Sparkles, AspectRatio, Download, Layers, Loader2 } from "lucide-react";
import { motion } from "motion/react";

export const AssetGenerator: React.FC = () => {
  const { user, profile } = useFirebase();
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [selectedModel, setSelectedModel] = useState("gemini-3.1-flash-image-preview");
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  const ratioOptions = [
    { label: "Square (1:1)", value: "1:1" },
    { label: "Book (2:3)", value: "2:3" },
    { label: "Photo (3:2)", value: "3:2" },
    { label: "Vertical (3:4)", value: "3:4" },
    { label: "Standard (4:3)", value: "4:3" },
    { label: "Social (9:16)", value: "9:16" },
    { label: "Widescreen (16:9)", value: "16:9" },
    { label: "UltraWide (21:9)", value: "21:9" },
  ];

  // Fetch previous image assets history on load
  const fetchHistory = async () => {
    if (!user) return;
    try {
      const querySnapshot = await getDocs(collection(db, "users", user.uid, "images"));
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setHistory(items.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch (error) {
      console.warn("Failed fetching history, rules or network limitations:", error);
    }
  };

  useEffect(() => {
    if (user) {
      fetchHistory();
    }
  }, [user]);

  const generateMarketingImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setLoading(true);

    try {
      const response = await fetch("/api/gemini/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          aspectRatio,
          model: selectedModel,
        }),
      });
      const data = await response.json();
      
      const newUrl = data.imageUrl;
      setImageUrl(newUrl);

      // Save to Firestore if user is logged in
      if (user) {
        try {
          const payload = {
            prompt,
            aspectRatio,
            imageUrl: newUrl,
            modelSymbol: selectedModel,
            createdAt: new Date().toISOString(),
          };
          await addDoc(collection(db, "users", user.uid, "images"), payload);
          // refresh list
          fetchHistory();
        } catch (dbErr) {
          handleFirestoreError(dbErr, OperationType.WRITE, `users/${user.uid}/images`);
        }
      }
    } catch (error) {
      console.error("Asset generation error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Maps ratio for perfect HTML dimensions container mockup
  const getContainerRatioStyle = (ratio: string) => {
    switch (ratio) {
      case "1:1": return "aspect-square";
      case "2:3": return "aspect-[2/3]";
      case "3:2": return "aspect-[3/2]";
      case "3:4": return "aspect-[3/4]";
      case "4:3": return "aspect-[4/3]";
      case "9:16": return "aspect-[9/16]";
      case "16:9": return "aspect-[16/9]";
      case "21:9": return "aspect-[21/9]";
      default: return "aspect-video";
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4" id="asset-creator-pack">
      <div className="bg-zinc-900/40 backdrop-blur-md rounded-2xl border border-zinc-850 p-6 md:p-8">
        
        {/* Title / Description */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center border border-emerald-500/10">
            <Layers className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-lg font-sans font-medium text-zinc-100">Launch Asset Creator</h3>
            <p className="text-xs text-zinc-500">Generate studio banners, product hunt headers, and social posts with responsive constraints.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT: Generator Controls Form */}
          <form onSubmit={generateMarketingImage} className="lg:col-span-5 space-y-5">
            
            {/* Model Selector */}
            <div>
              <label htmlFor="model-select" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">Model Engine</label>
              <select
                id="model-select"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-300 rounded-lg px-3 py-2.5 text-xs focus:outline-none focus:border-emerald-500/40 transition-colors"
              >
                <option value="gemini-3.1-flash-image-preview">⚡ Gemini 3.1 Flash Image (Efficient)</option>
                <option value="gemini-3-pro-image-preview">💎 Gemini 3 Pro Image (Studio Quality)</option>
              </select>
            </div>

            {/* Aspect Ratio choice chips */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
                Aspect Ratio Fit
              </label>
              <div className="grid grid-cols-2 gap-2">
                {ratioOptions.map((opt) => (
                  <button
                    id={`asset-ratio-${opt.value.replace(':', '-')}`}
                    type="button"
                    key={opt.value}
                    onClick={() => setAspectRatio(opt.value)}
                    className={`text-[11px] font-mono py-2 px-3 rounded-lg border text-center transition-colors cursor-pointer ${
                      aspectRatio === opt.value
                        ? "bg-emerald-500/10 border-emerald-500/45 text-emerald-400 font-semibold"
                        : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Text prompt */}
            <div>
              <label htmlFor="image-prompt-textarea" className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
                Conceptual Composition Prompt
              </label>
              <textarea
                id="image-prompt-textarea"
                rows={3}
                placeholder="e.g. Minimalist sleek landing card illustration showing a glowing shield guarding a tech repository database, modern isometric, dark slate aesthetic."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-805 text-zinc-350 rounded-lg p-3 text-xs focus:outline-none focus:border-emerald-500/40 placeholder-zinc-700 transition-colors resize-none"
                required
              />
            </div>

            {/* Submit button */}
            <button
              id="generate-images-btn"
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-zinc-950 font-medium text-xs font-mono py-3 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Asset...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate High Resolution Fit
                </>
              )}
            </button>
          </form>

          {/* RIGHT: Visual Canvas Output */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            <div>
              <span className="block text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">Interactive Canvas Stage</span>
              <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl overflow-hidden p-3 flex items-center justify-center min-h-[280px]">
                {imageUrl ? (
                  <div className={`w-full ${getContainerRatioStyle(aspectRatio)} relative group overflow-hidden rounded-lg`}>
                    <img
                      src={imageUrl}
                      alt="Generated ShipSafe Marketing Asset"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    {/* Exposes Download overlay */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 transition-opacity duration-150">
                      <a
                        id="download-asset-btn"
                        href={imageUrl}
                        download={`shipsafe_${aspectRatio}.png`}
                        className="bg-emerald-500 text-zinc-950 p-2 rounded-lg hover:bg-emerald-400 transition-colors shadow-lg"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="text-center p-8">
                    <Image className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
                    <p className="text-xs text-zinc-600 max-w-sm">
                      Choose an aspect ratio fits, write a descriptive design prompt, and hit generate to visualize your app's marketing graphics.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Status alerts */}
            {!user && (
              <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-3 text-[11px] text-amber-500/90 leading-relaxed">
                📢 Custom images will not be logged in scan galleries because you are signed in anonymously. Register with Google to create and persist a custom launch asset portfolio.
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM: Historical gallery */}
        {user && history.length > 0 && (
          <div className="mt-10 pt-8 border-t border-zinc-800">
            <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-400 mb-4">
              Your App's Social Media Gallery ({history.length})
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {history.map((item) => (
                <div key={item.id} className="bg-zinc-950 rounded-lg overflow-hidden border border-zinc-900 group relative">
                  <div className="aspect-video relative overflow-hidden">
                    <img 
                      src={item.imageUrl} 
                      alt={item.prompt} 
                      referrerPolicy="no-referrer" 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-2 text-[10px] space-y-1 bg-zinc-900/50">
                    <p className="text-zinc-400 truncate font-sans">{item.prompt}</p>
                    <p className="text-zinc-650 font-mono">Ratio: {item.aspectRatio}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
