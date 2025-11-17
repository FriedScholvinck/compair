"use client";

import { useState, useMemo } from "react";
import ReactMarkdown from "react-markdown";
import { ComparisonData, LLMResponse } from "@/lib/types";
import responsesData from "@/data/responses.json";

const data = responsesData as ComparisonData;

const modelDisplayNames: Record<string, string> = {
  "google/gemini-2.5-pro": "Gemini 2.5 Pro",
  "openai/gpt-5.1": "GPT-5.1",
  "anthropic/claude-sonnet-4.5": "Claude Sonnet 4.5",
};

const providerDisplayNames: Record<string, string> = {
  google: "Google",
  openai: "OpenAI",
  anthropic: "Anthropic",
};

export default function Home() {
  const [selectedProviders, setSelectedProviders] = useState<Set<string>>(new Set());
  const [selectedModels, setSelectedModels] = useState<Set<string>>(new Set());
  const [selectedLanguages, setSelectedLanguages] = useState<Set<string>>(new Set());
  const [selectedSearch, setSelectedSearch] = useState<Set<boolean>>(new Set());

  const uniqueProviders = useMemo(() => {
    return Array.from(new Set(data.responses.map((r) => r.model.split("/")[0])));
  }, []);

  const uniqueModels = useMemo(() => {
    return Array.from(new Set(data.responses.map((r) => r.model)));
  }, []);

  const filteredResponses = useMemo(() => {
    return data.responses.filter((response) => {
      const provider = response.model.split("/")[0];
      if (selectedProviders.size > 0 && !selectedProviders.has(provider)) return false;
      if (selectedModels.size > 0 && !selectedModels.has(response.model)) return false;
      if (selectedLanguages.size > 0 && !selectedLanguages.has(response.language)) return false;
      if (selectedSearch.size > 0 && !selectedSearch.has(response.searchEnabled)) return false;
      return true;
    });
  }, [selectedProviders, selectedModels, selectedLanguages, selectedSearch]);

  const currentPrompt = useMemo(() => {
    if (filteredResponses.length > 0) {
      return filteredResponses[0].prompt;
    }
    return "";
  }, [filteredResponses]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-5 md:px-6 lg:px-8 py-6 sm:py-8 md:py-10 lg:py-12">
        <header className="mb-6 sm:mb-8 md:mb-10">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-light text-gray-900 mb-2 sm:mb-3 tracking-tight">
            LLM Comparison Tool
          </h1>
          <p className="text-gray-500 text-sm sm:text-base leading-relaxed">
            Compare outputs from different language models across languages and search settings
          </p>
        </header>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 md:p-8 mb-6 sm:mb-8">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 sm:mb-4">
            Prompt
          </h2>
          <p className="text-gray-900 text-base sm:text-lg leading-relaxed font-light">
            {currentPrompt || "No prompt available"}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-5 md:p-6 mb-6 sm:mb-8">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4 sm:mb-5">
            Filters
          </h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                Providers
              </label>
              <div className="flex flex-wrap gap-2">
                {uniqueProviders.map((provider) => {
                  const isSelected = selectedProviders.has(provider);
                  return (
                    <button
                      key={provider}
                      onClick={() => {
                        const newSet = new Set(selectedProviders);
                        if (isSelected) {
                          newSet.delete(provider);
                        } else {
                          newSet.add(provider);
                        }
                        setSelectedProviders(newSet);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        isSelected
                          ? "bg-gray-900 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {providerDisplayNames[provider] || provider}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                Models
              </label>
              <div className="flex flex-wrap gap-2">
                {uniqueModels.map((model) => {
                  const isSelected = selectedModels.has(model);
                  return (
                    <button
                      key={model}
                      onClick={() => {
                        const newSet = new Set(selectedModels);
                        if (isSelected) {
                          newSet.delete(model);
                        } else {
                          newSet.add(model);
                        }
                        setSelectedModels(newSet);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        isSelected
                          ? "bg-gray-900 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {modelDisplayNames[model] || model}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                Languages
              </label>
              <div className="flex flex-wrap gap-2">
                {(["dutch", "english"] as const).map((language) => {
                  const isSelected = selectedLanguages.has(language);
                  return (
                    <button
                      key={language}
                      onClick={() => {
                        const newSet = new Set(selectedLanguages);
                        if (isSelected) {
                          newSet.delete(language);
                        } else {
                          newSet.add(language);
                        }
                        setSelectedLanguages(newSet);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        isSelected
                          ? "bg-gray-900 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {language.charAt(0).toUpperCase() + language.slice(1)}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
                Web Search
              </label>
              <div className="flex flex-wrap gap-2">
                {([true, false] as const).map((searchEnabled) => {
                  const isSelected = selectedSearch.has(searchEnabled);
                  return (
                    <button
                      key={searchEnabled.toString()}
                      onClick={() => {
                        const newSet = new Set(selectedSearch);
                        if (isSelected) {
                          newSet.delete(searchEnabled);
                        } else {
                          newSet.add(searchEnabled);
                        }
                        setSelectedSearch(newSet);
                      }}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        isSelected
                          ? "bg-gray-900 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {searchEnabled ? "Enabled" : "Disabled"}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4 sm:mb-6 text-sm text-gray-500 font-medium">
          Showing {filteredResponses.length} response{filteredResponses.length !== 1 ? "s" : ""}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5 md:gap-6">
          {filteredResponses.map((response, index) => (
            <ResponseCard key={index} response={response} />
          ))}
        </div>

        {filteredResponses.length === 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 sm:p-10 md:p-12 text-center">
            <p className="text-gray-500 text-sm sm:text-base">No responses match the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ResponseCard({ response }: { response: LLMResponse }) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-5 md:p-6 lg:p-7 hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between mb-4 sm:mb-5">
        <div className="flex-1 min-w-0">
          <h3 className="text-lg sm:text-xl font-light text-gray-900 mb-2 sm:mb-2 tracking-tight break-words">
            {modelDisplayNames[response.model] || response.model}
          </h3>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full text-xs font-medium bg-gray-50 text-gray-600 border border-gray-200">
              {response.language === "dutch" ? "Dutch" : "English"}
            </span>
            <span
              className={`inline-flex items-center px-2.5 sm:px-3 py-1 rounded-full text-xs font-medium border ${
                response.searchEnabled
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-gray-50 text-gray-600 border-gray-200"
              }`}
            >
              {response.searchEnabled ? "Web Search" : "No Search"}
            </span>
          </div>
        </div>
      </div>
      <div className="prose prose-sm max-w-none prose-gray text-gray-700 leading-relaxed sm:leading-relaxed text-sm sm:text-[15px] font-light">
        <ReactMarkdown
          components={{
            p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
            h1: ({ children }) => <h1 className="text-xl font-semibold mb-3 mt-4 first:mt-0 text-gray-900">{children}</h1>,
            h2: ({ children }) => <h2 className="text-lg font-semibold mb-2 mt-4 first:mt-0 text-gray-900">{children}</h2>,
            h3: ({ children }) => <h3 className="text-base font-semibold mb-2 mt-3 first:mt-0 text-gray-900">{children}</h3>,
            ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-1">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-1">{children}</ol>,
            li: ({ children }) => <li className="ml-4">{children}</li>,
            strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
            em: ({ children }) => <em className="italic">{children}</em>,
            code: ({ children }) => <code className="bg-gray-100 px-1 py-0.5 rounded text-xs font-mono">{children}</code>,
            blockquote: ({ children }) => <blockquote className="border-l-4 border-gray-300 pl-4 italic my-4">{children}</blockquote>,
            hr: () => <hr className="my-4 border-gray-200" />,
            table: ({ children }) => <table className="w-full border-collapse mb-4">{children}</table>,
            th: ({ children }) => <th className="border border-gray-300 px-3 py-2 bg-gray-50 font-semibold text-left">{children}</th>,
            td: ({ children }) => <td className="border border-gray-300 px-3 py-2">{children}</td>,
          }}
        >
          {response.response}
        </ReactMarkdown>
      </div>
      <div className="mt-4 sm:mt-5 md:mt-6 pt-4 sm:pt-5 border-t border-gray-100">
        <p className="text-xs text-gray-400 font-light">
          {new Date(response.timestamp).toLocaleString()}
        </p>
      </div>
    </div>
  );
}

