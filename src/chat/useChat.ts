import { useCallback } from 'react';
import { useSurveyData } from '../hooks/useSurveyData';
import { useFilteredData } from '../hooks/useFilteredData';
import { useChatStore } from './chatStore';
import { queryOllama } from './ollamaService';
import { SYSTEM_PROMPT } from './systemPrompt';
import { executeChartSpec } from './executeSpec';
import type { ChartSpec } from './types';

let msgCounter = 0;
function nextId() {
  return `msg-${++msgCounter}-${Date.now()}`;
}

/** Try to extract a JSON object from a string that may contain markdown fences or extra text */
function extractJson(raw: string): string {
  // Try raw first
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) return trimmed;

  // Try extracting from markdown code fence
  const fenceMatch = trimmed.match(/```(?:json)?\s*\n?([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();

  // Try finding first { ... last }
  const first = trimmed.indexOf('{');
  const last = trimmed.lastIndexOf('}');
  if (first !== -1 && last > first) return trimmed.slice(first, last + 1);

  return trimmed;
}

function validateSpec(obj: unknown): ChartSpec {
  if (!obj || typeof obj !== 'object') throw new Error('Response is not an object');
  const spec = obj as Record<string, unknown>;
  if (typeof spec.type !== 'string') throw new Error('Missing "type" field');
  const validTypes = ['count', 'avgByGroup', 'percent', 'multiRating', 'crossTab', 'text'];
  if (!validTypes.includes(spec.type)) throw new Error(`Unknown type "${spec.type}"`);
  if (typeof spec.title !== 'string') throw new Error('Missing "title" field');
  return spec as unknown as ChartSpec;
}

export function useChat() {
  const allData = useSurveyData();
  const filteredData = useFilteredData();
  const { messages, isOpen, isLoading, useFilters, addMessage, updateMessage } = useChatStore();

  const sendMessage = useCallback(async (question: string) => {
    const userMsg = {
      id: nextId(),
      role: 'user' as const,
      text: question,
      useFilters,
    };
    addMessage(userMsg);

    const assistantId = nextId();
    addMessage({
      id: assistantId,
      role: 'assistant',
      loading: true,
      useFilters,
    });
    useChatStore.setState({ isLoading: true });

    try {
      const data = useFilters ? filteredData : allData;
      const raw = await queryOllama(question, SYSTEM_PROMPT);
      const jsonStr = extractJson(raw);
      const parsed = JSON.parse(jsonStr);
      const spec = validateSpec(parsed);
      const chart = executeChartSpec(spec, data);

      if (chart.component === 'text') {
        updateMessage(assistantId, { loading: false, text: chart.text, chart: undefined });
      } else {
        updateMessage(assistantId, { loading: false, chart, text: undefined });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      let errorText: string;
      if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
        errorText = 'Cannot connect to Ollama. Make sure it\'s running on localhost:11434.';
      } else if (message.includes('timed out')) {
        errorText = message;
      } else {
        errorText = 'Sorry, I couldn\'t generate a chart for that question. Try rephrasing or asking something simpler.';
      }
      updateMessage(assistantId, { loading: false, error: errorText });
    } finally {
      useChatStore.setState({ isLoading: false });
    }
  }, [allData, filteredData, useFilters, addMessage, updateMessage]);

  return { messages, isOpen, isLoading, useFilters, sendMessage };
}
