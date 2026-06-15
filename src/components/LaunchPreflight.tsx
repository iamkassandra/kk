import React, { useState } from "react";
import { Check, Clipboard, ShieldX, Terminal, FileText, Settings, HeartPulse, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";

export const LaunchPreflight: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"agents" | "claude" | "dontbreak" | "recovery">("agents");
  const [copied, setCopied] = useState(false);

  const templates = {
    agents: {
      title: "AGENTS.md Guardrail Instruction",
      desc: "Paste these rules into your AGENTS.md at the workspace root to define precise physical boundaries for code changes.",
      code: `## AGENTS.md — System Scope Constraints

# STRICT USER DIRECTIVE: CODE INTEGRITY PRESERVATION
You are an AI Coding Agent acting inside a sandboxed workspace.
You MUST strictly adhere to the safety boundaries defined below.

## 1. Physical Scope Limits
- NEVER alter database schemas, RLS rules, or system routing keys without explicit, multi-turn authorization commands.
- NEVER delete existing files or empty directory trees. If a code patch is possible, favor targeted line modifications over complete module rewrites.
- NEVER inject mock placeholder variables, mock databases, or static arrays to replace failing code APIs.

## 2. Regression Testing Obligations
- Runs lint checks before and after applying code state modifications.
- If a lint error is produced, stop immediately. Do NOT make more changes to fix the error in a recursive loop. Report the stack trace to the user and prompt for instruction.

## 3. Checkpoints & State
- Create a rollback checkpoint (e.g., git branch -b backup-state) before updating authentication logic, third-party payment rails, or system environments.`
    },
    claude: {
      title: "CLAUDE.md & GEMINI.md Guidelines",
      desc: "Specific rules mapped to individual engines to prevent them from modifying production-only environmental settings.",
      code: `## CLAUDE_AND_GEMINI_GUARDRAILS

# Platform-Specific Engine Rules
When running inside this workspace, you must follow:

1. Environment Secret Protection
- NEVER inspect or write environment variables in the browser UI.
- All secrets MUST refer to server-side loaded process.env blocks. No public exports.
- Do NOT add 'VITE_' prefix to credentials unless they represent harmless non-sensitive endpoints (e.g. Google Maps UI).

2. NPM Package Boundaries
- Do NOT install or run dev dependency packages without verifying conflicts inside package.json.
- Maintain native ES6 typescript modules structure.

3. Testing Code Integrity
- All component states must maintain primitive dependencies checks inside React useEffect states to avoid infinite loop renders.`
    },
    dontbreak: {
      title: "The 'Do Not Break My App' Protocol",
      desc: "A ready-to-paste text chunk you can load onto your ChatGPT custom instructions, Gemini Advanced prompt, or Cursor parameters panel.",
      code: `===== "DO NOT BREAK MY APP" PROTOCOL =====
1. Do not touch previously completed layout blocks or styling rules unless they are the direct target of my instruction.
2. If you are about to modify a file, read its exact lines first using view_file or similar tools. Do NOT assume its structure.
3. Keep all custom CSS, fluid margins, and responsive layouts fully functional across resolutions.
4. If a piece of logic fails, fail fast and clear. Do NOT silently swallow errors or replace live database APIs with mock local data.
5. Provide a summary highlighting changed files, core modifications, and security verification tests after every cycle.
=========================================`
    },
    recovery: {
      title: "Emergency App-Crash Recovery Steps",
      desc: "What to do in case an AI has corrupted your project files and the local console prints a lockscreen of errors.",
      code: `### SHIPSAFE SYSTEM EMERGENCY RESTORATION WORKFLOW

1. STOP ALL FURTHER PROMPTS IMMEDIATELY
Do NOT attempt to tell the agent to "fix what you just broke". 
Applying more prompts usually layers further broken code, complicating restoration.

2. PRESERVE THE CURRENT SHELL CORRUPTION
Run: 'git status' and 'git diff' to isolate the physical file edits.
Export a manual zip or folder copy of current logs.

3. REVERT TO THE LAST WORKING COMMIT
Identify the hash via: 'git log --oneline'
Clean edit files with: 'git reset --hard HEAD' or checkout files with 'git checkout [working-commit-hash]'

4. SELECTIVELY RESTORE CUSTOM CONTENT
Manually paste in layout segments from your git diff backup.

5. EXECUTE HEALTH TESTS
Run 'npm run build' or 'tsc --noEmit' to verify compilation.`
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4" id="preflight-code-panels">
      <div className="bg-zinc-900/40 backdrop-blur-md rounded-2xl border border-zinc-850 p-6 md:p-8">
        
        {/* Module Title */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center border border-emerald-500/15">
            <Terminal className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-lg font-sans font-medium text-zinc-100">ShipSafe Universal Guardrail Repository</h3>
            <p className="text-xs text-zinc-500">
              Browse professional prompt templates designed to lock boundaries on Cursor, Claude Code, and Gemini.
            </p>
          </div>
        </div>

        {/* Tabs wrapper */}
        <div className="flex flex-wrap gap-2 border-b border-zinc-850 pb-4 mb-6">
          <button
            id="tab-btn-agents"
            onClick={() => setActiveTab("agents")}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase transition-colors cursor-pointer ${
              activeTab === "agents" ? "bg-emerald-500/10 text-emerald-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            AGENTS.md
          </button>
          
          <button
            id="tab-btn-claude"
            onClick={() => setActiveTab("claude")}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase transition-colors cursor-pointer ${
              activeTab === "claude" ? "bg-emerald-500/10 text-emerald-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            CLAUDE / GEMINI.md
          </button>

          <button
            id="tab-btn-dontbreak"
            onClick={() => setActiveTab("dontbreak")}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase transition-colors cursor-pointer ${
              activeTab === "dontbreak" ? "bg-emerald-500/10 text-emerald-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            "Do Not Break" Protocol
          </button>

          <button
            id="tab-btn-recovery"
            onClick={() => setActiveTab("recovery")}
            className={`px-4 py-2 rounded-lg text-xs font-mono uppercase transition-colors cursor-pointer ${
              activeTab === "recovery" ? "bg-emerald-500/10 text-emerald-400 font-semibold" : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            Emergency Recovery
          </button>
        </div>

        {/* Tab display pane */}
        <div className="space-y-4">
          <div className="flex justify-between items-start gap-4">
            <div>
              <h4 className="text-sm font-sans font-medium text-zinc-200">
                {templates[activeTab].title}
              </h4>
              <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                {templates[activeTab].desc}
              </p>
            </div>

            <button
              id="copy-to-clipboard-btn"
              onClick={() => copyToClipboard(templates[activeTab].code)}
              className="text-xs font-mono flex items-center gap-1.5 py-1.5 px-3 rounded bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Clipboard className="w-3.5 h-3.5" />}
              {copied ? "Copied!" : "Copy Raw"}
            </button>
          </div>

          {/* Terminal / Code Window */}
          <div className="bg-zinc-950 border border-zinc-850/60 rounded-xl overflow-x-auto p-4 max-h-[350px]">
            <pre className="text-xs font-mono text-zinc-400 leading-relaxed whitespace-pre-wrap">
              {templates[activeTab].code}
            </pre>
          </div>
        </div>

      </div>
    </div>
  );
};
