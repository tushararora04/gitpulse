"use client";

import { useState, useCallback } from "react";
import { CompareResult } from "@/lib/github/types";

interface UseCompareResult {
  result: CompareResult | null;
  loading: boolean;
  error: string | null;
  compare: (username: string) => Promise<void>;
}

export function useCompare(): UseCompareResult {
  const [result, setResult] = useState<CompareResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const compare = useCallback(async (username: string) => {
    const trimmed = username.trim();
    if (!trimmed) {
      setError("Enter a GitHub username to compare.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/github/compare?username=${encodeURIComponent(trimmed)}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Something went wrong while comparing profiles.");
        setResult(null);
        return;
      }

      setResult(data);
    } catch {
      setError("Network error. Please try again.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, compare };
}
