export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  tier: "free" | "solo" | "commercial";
  createdAt: string;
}

export interface ScanResult {
  id: string;
  appName: string;
  score: number;
  answers: { [questionId: number]: number };
  risks: string[];
  createdAt: string;
}

export interface MarketingAsset {
  id: string;
  prompt: string;
  aspectRatio: string;
  imageUrl: string;
  createdAt: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  timestamp: string;
}

export interface ChatThread {
  id: string;
  title: string;
  messages: ChatMessage[];
  modelUsed: string;
  createdAt: string;
}

// Interactive scanner questions configuration
export interface ScannerQuestion {
  id: number;
  category: "authentication" | "database" | "secrets" | "fallback" | "state" | "recovery";
  text: string;
  options: {
    text: string;
    scoreContribution: number;
    risk?: string;
  }[];
}
