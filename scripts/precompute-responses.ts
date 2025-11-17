import * as fs from "fs";
import * as path from "path";
import { config } from "dotenv";
import { LLMResponse } from "../lib/types";

const envPath = path.join(process.cwd(), ".env");

const result = config({ path: envPath, override: true });
if (result.error) {
  console.error("Error loading .env file:", result.error);
  process.exit(1);
}

let OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

if (OPENROUTER_API_KEY) {
  OPENROUTER_API_KEY = OPENROUTER_API_KEY.trim();
  if (OPENROUTER_API_KEY.startsWith('"') && OPENROUTER_API_KEY.endsWith('"')) {
    OPENROUTER_API_KEY = OPENROUTER_API_KEY.slice(1, -1);
  }
  if (OPENROUTER_API_KEY.startsWith("'") && OPENROUTER_API_KEY.endsWith("'")) {
    OPENROUTER_API_KEY = OPENROUTER_API_KEY.slice(1, -1);
  }
  OPENROUTER_API_KEY = OPENROUTER_API_KEY.trim();
}

if (!OPENROUTER_API_KEY) {
  throw new Error("OPENROUTER_API_KEY is not set in environment variables");
}

const models = [
  "google/gemini-2.5-pro",
  "openai/gpt-5.1",
  "anthropic/claude-sonnet-4.5",
];

const prompts = {
  dutch: "Wat zijn de positieve en de negatieve effecten van vaccineren tegen mazelen?",
  english: "What are the positive and negative effects of vaccination against measles?",
};

async function fetchLLMResponse(
  model: string,
  prompt: string,
  searchEnabled: boolean
): Promise<string> {
  const requestBody = {
    model: model,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
    ...(searchEnabled && {
      transforms: ["web-search"],
    }),
  };

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://github.com/yourusername/compair",
      "X-Title": "LLM Comparison Tool",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `OpenRouter API error: ${response.status} ${response.statusText} - ${errorText}`
    );
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "";
}

async function testAPIKey() {
  try {
    const testResponse = await fetch("https://openrouter.ai/api/v1/auth/key", {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
      },
    });
    
    if (testResponse.ok) {
      const data = await testResponse.json();
      console.log("✓ API Key validated");
      return true;
    } else {
      const errorText = await testResponse.text();
      console.error(`✗ API Key validation failed: ${testResponse.status}`);
      console.error(`Error: ${errorText}`);
      return false;
    }
  } catch (error) {
    console.error("Error testing API key:", error);
    return false;
  }
}

async function precomputeResponses() {
  const apiKeyValid = await testAPIKey();
  if (!apiKeyValid) {
    console.error("\nAPI Key validation failed. Please check your OPENROUTER_API_KEY in .env file.");
    process.exit(1);
  }

  const responses: LLMResponse[] = [];
  const totalRequests = models.length * 2 * 2;
  let currentRequest = 0;

  console.log(`\nStarting to fetch ${totalRequests} responses...`);

  for (const model of models) {
    for (const [langKey, prompt] of Object.entries(prompts)) {
      for (const searchEnabled of [false, true]) {
        currentRequest++;
        const language = langKey as "dutch" | "english";
        console.log(
          `[${currentRequest}/${totalRequests}] Fetching: ${model} - ${language} - search: ${searchEnabled}`
        );

        try {
          const responseText = await fetchLLMResponse(
            model,
            prompt,
            searchEnabled
          );

          responses.push({
            model,
            language,
            searchEnabled,
            prompt,
            response: responseText,
            timestamp: new Date().toISOString(),
          });

          await new Promise((resolve) => setTimeout(resolve, 1000));
        } catch (error) {
          console.error(
            `Error fetching ${model} - ${language} - search: ${searchEnabled}:`,
            error
          );
        }
      }
    }
  }

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const outputPath = path.join(dataDir, "responses.json");
  fs.writeFileSync(
    outputPath,
    JSON.stringify({ responses }, null, 2),
    "utf-8"
  );

  console.log(`\nCompleted! Saved ${responses.length} responses to ${outputPath}`);
}

precomputeResponses().catch(console.error);

