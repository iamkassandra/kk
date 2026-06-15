import React, { useState } from "react";
import { doc, collection, addDoc } from "firebase/firestore";
import { SCANNER_QUESTIONS } from "../data/questions";
import { useFirebase } from "./FirebaseProvider";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { ShieldCheck, AlertTriangle, Activity, ArrowRight, RefreshCcw, Save, CheckCircle } from "lucide-react";
import { motion } from "motion/react";

export const RiskScanner: React.FC = () => {
  const { user, profile } = useFirebase();
  const [appName, setAppName] = useState("");
  const [isStarted, setIsStarted] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [questionId: number]: number }>({});
  const [isCompleted, setIsCompleted] = useState(false);
  const [calculatedScore, setCalculatedScore] = useState(0);
  const [activeRisks, setActiveRisks] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const startScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim()) return;
    setIsStarted(true);
  };

  const selectOption = (questionId: number, optionIdx: number) => {
    setSelectedAnswers({ ...selectedAnswers, [questionId]: optionIdx });
  };

  const nextQuestion = () => {
    if (currentQuestionIdx < SCANNER_QUESTIONS.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      finishScan();
    }
  };

  const prevQuestion = () => {
    if (currentQuestionIdx > 0) {
      setCurrentQuestionIdx(currentQuestionIdx - 1);
    }
  };

  const finishScan = () => {
    // Score out of 100
    // Each question can contribute max 25 points, we divide sum of actual scores by total max * 100
    let earnedPoints = 0;
    let maxPossiblePoints = 0;
    const detectedRisks: string[] = [];

    SCANNER_QUESTIONS.forEach((q) => {
      const selectedOptionIdx = selectedAnswers[q.id];
      const option = q.options[selectedOptionIdx !== undefined ? selectedOptionIdx : 2]; // default to worst option if unresolved
      earnedPoints += option.scoreContribution;
      maxPossiblePoints += 25; // max point weight for any question is 25

      if (option.risk) {
        detectedRisks.push(`${q.text} -> ${option.risk}`);
      }
    });

    const finalScore = Math.round((earnedPoints / maxPossiblePoints) * 100);
    setCalculatedScore(finalScore);
    setActiveRisks(detectedRisks);
    setIsCompleted(true);
  };

  const saveScanToFirebase = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      const scanPayload = {
        appName,
        score: calculatedScore,
        answers: selectedAnswers,
        risks: activeRisks,
        createdAt: new Date().toISOString(),
      };
      
      const scansRef = collection(db, "users", user.uid, "scans");
      await addDoc(scansRef, scanPayload);
      setSaveSuccess(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `users/${user.uid}/scans`);
    } finally {
      setIsSaving(false);
    }
  };

  const resetScanner = () => {
    setAppName("");
    setIsStarted(false);
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setIsCompleted(false);
    setCalculatedScore(0);
    setActiveRisks([]);
    setSaveSuccess(false);
  };

  // Score styling selectors
  const getScoreColor = (score: number) => {
    if (score >= 80) return { text: "text-emerald-400", border: "border-emerald-500/30", bg: "bg-emerald-500/10", label: "Minimal Risk" };
    if (score >= 50) return { text: "text-amber-400", border: "border-amber-500/30", bg: "bg-amber-500/10", label: "Moderate Risk" };
    return { text: "text-rose-400", border: "border-rose-500/30", bg: "bg-rose-500/10", label: "Critical Launch Threat" };
  };

  const scoreDetails = getScoreColor(calculatedScore);

  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4" id="ship-ready-scanner">
      {/* 1. INITIAL APP SELECTION */}
      {!isStarted && !isCompleted && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/50 backdrop-blur-md rounded-2xl p-8 border border-zinc-800 text-center"
        >
          <div className="mx-auto w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20">
            <Activity className="w-8 h-8 text-emerald-400" />
          </div>
          <h2 className="text-2xl md:text-3xl font-sans font-medium text-zinc-100 tracking-tight">
            Is Your AI-Built App Safe to Ship?
          </h2>
          <p className="text-zinc-400 mt-3 text-sm md:text-base max-w-lg mx-auto">
            Take a 3-minute technical safety alignment scan to expose the blind spots, key secrets leaks, and silent fallbacks your coding agent may have left behind.
          </p>

          <form onSubmit={startScan} className="mt-8 max-w-md mx-auto space-y-4">
            <div>
              <label htmlFor="app-name-input" className="block text-left text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
                What is the name of your application?
              </label>
              <input
                id="app-name-input"
                type="text"
                placeholder="e.g. My SaaS Prototype, CustomerCRM"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 text-zinc-200 placeholder-zinc-600 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                required
              />
            </div>
            <button
              id="start-scanner-btn"
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-zinc-950 font-medium py-3 px-6 rounded-lg text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors transition-transform duration-100 hover:scale-[1.01]"
            >
              Start Diagnostic Audit
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </motion.div>
      )}

      {/* 2. STEP BY STEP ACTIVE QUESTIONNAIRE */}
      {isStarted && !isCompleted && (() => {
        const currentQuestion = SCANNER_QUESTIONS[currentQuestionIdx];
        const progressPercent = Math.round(((currentQuestionIdx) / SCANNER_QUESTIONS.length) * 100);
        const currentSelection = selectedAnswers[currentQuestion.id];

        return (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-zinc-900/50 backdrop-blur-md rounded-2xl border border-zinc-805/40 p-6 md:p-8"
          >
            {/* Header progress info */}
            <div className="flex justify-between items-center text-xs font-mono tracking-wider text-zinc-500 mb-4 uppercase">
              <span>Section: {currentQuestion.category}</span>
              <span>Question {currentQuestionIdx + 1} of {SCANNER_QUESTIONS.length}</span>
            </div>

            {/* Simulated terminal progress bar */}
            <div className="w-full bg-zinc-950 rounded-full h-1.5 overflow-hidden mb-8 border border-zinc-800/50">
              <div 
                className="bg-emerald-500 h-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Question description */}
            <h3 className="text-lg md:text-xl font-medium font-sans text-zinc-100 mb-6 leading-snug">
              {currentQuestion.text}
            </h3>

            {/* Radio options stack */}
            <div className="space-y-4">
              {currentQuestion.options.map((opt, oIdx) => {
                const isSelected = currentSelection === oIdx;
                return (
                  <button
                    id={`q-${currentQuestion.id}-opt-${oIdx}`}
                    key={oIdx}
                    onClick={() => selectOption(currentQuestion.id, oIdx)}
                    className={`w-full text-left p-4 rounded-xl border text-sm flex items-start gap-3 transition-colors cursor-pointer ${
                      isSelected 
                        ? "bg-emerald-500/10 border-emerald-500/55 text-zinc-200"
                        : "bg-zinc-950/60 border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-300"
                    }`}
                  >
                    <div className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                      isSelected ? "border-emerald-400" : "border-zinc-700"
                    }`}>
                      {isSelected && <div className="w-2 h-2 rounded-full bg-emerald-400" />}
                    </div>
                    <span>{opt.text}</span>
                  </button>
                );
              })}
            </div>

            {/* Back/Next triggers */}
            <div className="mt-8 pt-6 border-t border-zinc-800/60 flex justify-between items-center">
              <button
                id="scanner-prev-btn"
                disabled={currentQuestionIdx === 0}
                onClick={prevQuestion}
                className={`text-xs font-mono uppercase px-4 py-2 rounded border transition-colors ${
                  currentQuestionIdx === 0 
                    ? "text-zinc-650 border-zinc-900 cursor-not-allowed opacity-30" 
                    : "text-zinc-450 border-zinc-800 hover:bg-zinc-950 hover:text-zinc-200 cursor-pointer"
                }`}
              >
                Back
              </button>

              <button
                id="scanner-next-btn"
                disabled={currentSelection === undefined}
                onClick={nextQuestion}
                className={`text-xs font-mono uppercase py-2.5 px-6 rounded font-medium transition-all ${
                  currentSelection === undefined
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                    : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 cursor-pointer"
                }`}
              >
                {currentQuestionIdx === SCANNER_QUESTIONS.length - 1 ? "Calculate Readiness" : "Next Question"}
              </button>
            </div>
          </motion.div>
        );
      })()}

      {/* 3. DIAGNOSTIC RESULTS SUMMARY */}
      {isCompleted && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          {/* Main big scoreboard card */}
          <div className="bg-zinc-900/50 backdrop-blur-md rounded-2xl border border-zinc-800 p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Left Column: Radial Score indicator */}
              <div className="md:col-span-5 text-center flex flex-col items-center">
                <span className="text-xs font-mono uppercase text-zinc-500 tracking-wider">Launch Readiness Score</span>
                <div className={`my-4 w-36 h-36 rounded-full border-4 ${scoreDetails.border} flex flex-col items-center justify-center bg-zinc-950/80`}>
                  <span className={`text-5xl font-mono font-bold ${scoreDetails.text}`}>{calculatedScore}%</span>
                  <span className="text-[10px] font-mono uppercase text-zinc-500 mt-1">Readiness</span>
                </div>
                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono ${scoreDetails.bg} ${scoreDetails.text} border ${scoreDetails.border}`}>
                  {calculatedScore < 50 ? <AlertTriangle className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                  {scoreDetails.label}
                </div>
              </div>

              {/* Right Column: Key description on failures */}
              <div className="md:col-span-7 space-y-4">
                <h3 className="text-xl font-medium font-sans text-zinc-100 tracking-tight">
                  Diagnostic Scan for <span className="text-emerald-400 font-mono">"{appName}"</span>
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Your vibe-coded prototype has been audited against production standards. A score below <span className="text-zinc-200 font-medium">85%</span> indicates critical vulnerabilities that could result in user security breaches, credit leakage, or broken core logic.
                </p>

                {/* Firestore Sync Area */}
                <div className="pt-2 flex flex-wrap gap-3">
                  {user ? (
                    <button
                      id="save-scan-results-btn"
                      disabled={isSaving || saveSuccess}
                      onClick={saveScanToFirebase}
                      className={`text-xs font-mono flex items-center gap-2 py-2.5 px-4 rounded transition-colors cursor-pointer ${
                        saveSuccess 
                          ? "bg-zinc-900 border border-emerald-500/30 text-emerald-400"
                          : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-medium"
                      }`}
                    >
                      {saveSuccess ? <CheckCircle className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                      {saveSuccess ? "Scan Saved to Profile!" : isSaving ? "Saving..." : "Save Scan History"}
                    </button>
                  ) : (
                    <div className="text-xs text-zinc-500 italic bg-zinc-950/40 p-2.5 rounded border border-zinc-900 w-full">
                      🔑 Sign in with Google to persist and track your application's safety statistics!
                    </div>
                  )}

                  <button
                    id="reset-scanner-btn"
                    onClick={resetScanner}
                    className="text-xs font-mono border border-zinc-800 text-zinc-400 hover:text-zinc-200 px-4 py-2.5 rounded hover:bg-zinc-90 w-fit flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCcw className="w-3.5 h-3.5" />
                    Restart Scan
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* List of Detected vulnerabilities */}
          <div className="bg-zinc-905 border border-zinc-800 rounded-2xl p-6 space-y-4">
            <h4 className="text-xs font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              {activeRisks.length} Launch Hazards Identified
            </h4>

            {activeRisks.length > 0 ? (
              <div className="divide-y divide-zinc-900">
                {activeRisks.map((risk, idx) => {
                  const [question, riskDesc] = risk.split(" -> ");
                  return (
                    <div key={idx} className="py-3 text-sm flex gap-3 items-start">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-2 shrink-0 animate-pulse" />
                      <div>
                        <p className="text-zinc-300 font-sans">{question}</p>
                        <p className="text-zinc-500 text-xs font-mono mt-1 leading-relaxed">{riskDesc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 text-emerald-400 text-sm">
                🎉 Incredible! No major code hazards detected. Your alignment parameters seem pristine. Check out the preflight configs to lock this in.
              </div>
            )}
          </div>

          {/* Recommendations and matching solutions links */}
          <div className="bg-zinc-900/40 backdrop-blur-md rounded-2xl border border-zinc-850 p-6">
            <h4 className="text-sm font-medium font-sans text-zinc-200 mb-4">
              🛡️ The ShipSafe Remedy System
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-zinc-950/80 rounded-xl border border-zinc-800/80 space-y-2">
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider font-semibold">1. Control Boundaries</span>
                <h5 className="text-xs font-sans font-medium text-zinc-300">Universal Coding Instructions</h5>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Use our AGENTS.md, CLAUDE.md and CurserRules sheets to restrict the operations your coding model can issue automatically.
                </p>
                <a href="#safe-rules-kit" className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline pt-1">
                  Browse safe rules docs <ArrowRight className="w-3 h-3" />
                </a>
              </div>

              <div className="p-4 bg-zinc-950/80 rounded-xl border border-zinc-800/80 space-y-2">
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider font-semibold">2. Preflight Review</span>
                <h5 className="text-xs font-sans font-medium text-zinc-300">Automated App Audit</h5>
                <p className="text-xs text-zinc-500 leading-relaxed">
                  Implement secure database validation rules and use server-side routes to mask credentials securely.
                </p>
                <a href="#audit-preflights" className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline pt-1">
                  View preflight checks <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
