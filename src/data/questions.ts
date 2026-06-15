import { ScannerQuestion } from "../types";

export const SCANNER_QUESTIONS: ScannerQuestion[] = [
  {
    id: 1,
    category: "authentication",
    text: "How is database row-level authorization verified for ordinary reads or list queries?",
    options: [
      {
        text: "Direct rule-side checks: The database security rules (e.g., Firestore rules or Supabase RLS) explicitly parse and matches request.auth.uid against the document resource.data.ownerId.",
        scoreContribution: 25,
      },
      {
        text: "Client-side filters: We pass standard where queries to hide records, but database rules themselves are open (e.g., allow read: if isSignedIn;).",
        scoreContribution: 8,
        risk: "Vulnerable to Table Scraping: Malicious users can bypass your frontend queries and directly fetch any other user's files or settings from the client SDK.",
      },
      {
        text: "No rules in place: Rules are currently in test-mode or set to public read/write.",
        scoreContribution: 0,
        risk: "Critical Data Leak: Anyone can read, modify, or delete your entire database without authentication.",
      },
    ],
  },
  {
    id: 2,
    category: "secrets",
    text: "Where do sensitive API keys (Stripe, OpenAI, Twilio, Gemini) reside in your prototype?",
    options: [
      {
        text: "Server-side only: Keys are loaded via non-public environment variables on an Express/Next.js backend proxy. No raw keys are accessible to browser DevTools.",
        scoreContribution: 25,
      },
      {
        text: "Client-side prefix (VITE_ / NEXT_PUBLIC_): They are loaded into the browser environment using prefix configurations.",
        scoreContribution: 5,
        risk: "Exposed client credentials: Any user can inspect your compiled JavaScript bundles or Network tabs to steal your keys and call APIs on your budget.",
      },
      {
        text: "Hardcoded directly: Embedded directly in local files, frontend imports, or static variables.",
        scoreContribution: 0,
        risk: "Immediate theft threat: If you commit this file to GitHub, automated scanners will scrape and exploit your API token within seconds, leading to resource theft.",
      },
    ],
  },
  {
    id: 3,
    category: "fallback",
    text: "When an external integration or API call fails, how does your AI-generated code handle it?",
    options: [
      {
        text: "Explicit visible fail-safe: It throws standard robust exceptions, displays custom clear errors to the active UI, and rolls back critical pending states.",
        scoreContribution: 25,
      },
      {
        text: "Silent, hardcoded mock fallback: The agent added try-catch blocks that absorb errors and return empty placeholder lists or hardcoded static dictionaries to keep the display green.",
        scoreContribution: 4,
        risk: "Deceptive 'False Success': Your application will appear online to users but quietly generate fake mock outcomes or fail to save modifications without visual notice.",
      },
      {
        text: "App crashes: No exception catch matches; any network failure or rate limit instantly crashes the entire front-end view.",
        scoreContribution: 0,
        risk: "Brittle User Experience: Users will encounter immediate blank screens or freeze loops if APIs rate-limit or experience latency.",
      },
    ],
  },
  {
    id: 4,
    category: "state",
    text: "How does the AI coding agent modify files when you prompt a feature change or bug fix?",
    options: [
      {
        text: "Controlled Incremental Patches: It identifies targeted code sections, reviews current content first, and applies changes alongside run/lint verification tests.",
        scoreContribution: 25,
      },
      {
        text: "Complete Overwriting: The agent repeatedly replaces the entire file content, frequently losing unrelated variables, states, or custom animations.",
        scoreContribution: 7,
        risk: "Silent Regression: Previously resolved bugs will return, custom CSS refinements get destroyed, and file weight bloats rapidly.",
      },
      {
        text: "Blind writing: It creates new files or redundant duplicate directories without checking what already exists in the folder tree.",
        scoreContribution: 0,
        risk: "Codebase Rot: The workspace gets cluttered with zombie files, circular imports, and conflicting styles that cause compilation crash warnings.",
      },
    ],
  },
  {
    id: 5,
    category: "recovery",
    text: "If an AI coding agent breaks your application or introduces a major syntax error, what is your rollback strategy?",
    options: [
      {
        text: "Clean Git checkpoint branches + regression checkpoints: I have structured local branches and run local test validations before applying heavy prompts.",
        scoreContribution: 25,
      },
      {
        text: "Manual 'Undo': I rely on basic file history shortcuts (Cmd+Z) in my editor or try to prompt the agent to 'fix what you just broke'.",
        scoreContribution: 5,
        risk: "Endless Debugging Trap: Prompting an agent to fix its own compound breakage usually generates more complex layers of errors, making recovery impossible.",
      },
      {
        text: "No backups: No git setup, no database drafts, no backup copy files.",
        scoreContribution: 0,
        risk: "Complete Loss Threat: A single corrupt prompt can wipe out days of custom layout, state adjustments, and data definitions with no way to restore.",
      },
    ],
  },
  {
    id: 6,
    category: "authentication",
    text: "How do you test your application's user experience for normal accounts versus admin scopes?",
    options: [
      {
        text: "Multi-session audit: I regularly test user paths in clean private/incognito windows without admin session tokens active.",
        scoreContribution: 25,
      },
      {
        text: "Admin profile only: I build and review features solely with my own browser developer profiles which already contain permanent credentials.",
        scoreContribution: 10,
        risk: "Untested onboarding gaps: Gaps like missing blank-slates, wrong standard auth flow links, and incomplete user register triggers won't be caught.",
      },
      {
        text: "No testing: Deployed direct from live-code preview.",
        scoreContribution: 0,
        risk: "Launch-day failures: New users will hit immediate database crashes and registration loops when trying the app.",
      },
    ],
  }
];
