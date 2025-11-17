export interface LLMResponse {
  model: string;
  language: "dutch" | "english";
  searchEnabled: boolean;
  prompt: string;
  response: string;
  timestamp: string;
}

export interface ComparisonData {
  responses: LLMResponse[];
}

