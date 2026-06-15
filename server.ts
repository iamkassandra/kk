import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "50mb" }));

const PORT = 3000;

// Initialize Gemini SDK with telemetry header
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in the server environment.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// 1. API: Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. API: Low-latency and Deep-Thinking Chat / Diagnosis API
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages, model, systemInstruction } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "messages array is required" });
    }

    const ai = getGeminiClient();
    
    // Choose model based on request parameter:
    // User requested "gemini-3.1-pro-preview" for complex deep thinking,
    // "gemini-3.5-flash" for general tasks,
    // "gemini-3.1-flash-lite" for fast low-latency.
    let selectedModel = model || "gemini-3.1-flash-lite";
    
    // Configure thinking state and properties based on model selected
    const config: any = {
      systemInstruction: systemInstruction || "You are ShipSafe AI, an elite production deployment guardrail consultant.",
    };

    if (selectedModel === "gemini-3.1-pro-preview") {
      // Set ThinkingLevel.HIGH for complex queries (Enable high thinking Mode)
      config.thinkingConfig = {
        thinkingLevel: ThinkingLevel.HIGH,
      };
      // Do not set maxOutputTokens for high thinking mode
    }

    // Format messages for the genai SDK format
    // GenAI contents argument accepts strings or objects depending on prompt.
    // Let's pass the discussion history or convert it into a structured prompts list.
    const contents = messages.map(msg => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.text }]
    }));

    const response = await ai.models.generateContent({
      model: selectedModel,
      contents,
      config,
    });

    const responseText = response.text || "No response text was generated.";
    res.json({ text: responseText, model: selectedModel });
  } catch (error: any) {
    console.error("Gemini Chat Error:", error);
    res.status(500).json({ error: error.message || "An error occurred with Gemini API." });
  }
});

// 3. API: Image Generation with Aspect Ratio controls API
app.post("/api/gemini/generate-image", async (req, res) => {
  try {
    const { prompt, aspectRatio, model } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: "prompt is required" });
    }

    const ai = getGeminiClient();

    // Map user requested ratios to nearest supported Imagen / Nano Banana ratios
    // Supported standard ratios: "1:1", "3:4", "4:3", "9:16", and "16:9".
    // 3.1-flash-image also supports "1:4", "1:8", "4:1", "8:1".
    let mappedRatio = "1:1";
    if (aspectRatio) {
      if (aspectRatio === "2:3") mappedRatio = "3:4";
      else if (aspectRatio === "3:2") mappedRatio = "4:3";
      else if (aspectRatio === "21:9") mappedRatio = "16:9"; // fall back safely
      else mappedRatio = aspectRatio; // "1:1", "3:4", "4:3", "9:16", "16:9", etc.
    }

    // Models: gemini-3.1-flash-image-preview for general, gemini-3-pro-image-preview for studio-quality
    // Fall back to standard latest non-preview format safely if needed, but we will pass the requested model or "gemini-3.1-flash-image"
    const selectedModel = model || "gemini-3.1-flash-image";

    console.log(`Generating Image using model ${selectedModel} with aspect ratio ${mappedRatio}...`);
    
    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: prompt,
      config: {
        imageConfig: {
          aspectRatio: mappedRatio,
          imageSize: "1K"
        }
      }
    });

    // Capture the base64 output
    let base64Image = "";
    if (response.candidates && response.candidates[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          base64Image = `data:image/png;base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    if (!base64Image) {
      // Fallback response with beautiful image mock if API fails/empty
      base64Image = `https://picsum.photos/seed/${encodeURIComponent(prompt)}/800/600`;
    }

    res.json({
      imageUrl: base64Image,
      aspectRatio,
      mappedRatio,
      modelName: selectedModel,
    });
  } catch (error: any) {
    console.error("Gemini Image Gen Error:", error);
    // Return mock as fallback instead of failing completely, helping continuous usage
    const seedPrompt = req.body.prompt || "ship";
    const fallbackUrl = `https://picsum.photos/seed/${encodeURIComponent(seedPrompt)}/800/600`;
    res.json({
      imageUrl: fallbackUrl,
      aspectRatio: req.body.aspectRatio || "1:1",
      isFallback: true,
      error: error.message || "An image generation API exception occurred. Using visual seed placeholder.",
    });
  }
});

// Mount Vite middleware for development or Static server for Production
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA Fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ShipSafe AI full-stack server running on http://0.0.0.0:${PORT}`);
  });
};

startServer();
