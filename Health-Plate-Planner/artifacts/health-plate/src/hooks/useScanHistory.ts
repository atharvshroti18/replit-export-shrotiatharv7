import { useState, useCallback } from "react";
import type { ScanResult } from "@workspace/api-client-react";

export interface ScanHistoryEntry {
  id: string;
  timestamp: string;
  memberId: string;
  memberName: string;
  balanceRating: "balanced" | "moderate" | "unbalanced";
  balanceSummary: string;
  plateAnalysis: string;
  mealCount: number;
}

const HISTORY_KEY = (memberId: string) => `health_plate_scan_history_${memberId}`;
const MAX_ENTRIES = 30;

export function readScanHistory(memberId: string): ScanHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY(memberId));
    return raw ? (JSON.parse(raw) as ScanHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function saveScanHistory(memberId: string, entries: ScanHistoryEntry[]) {
  localStorage.setItem(HISTORY_KEY(memberId), JSON.stringify(entries));
}

export function useScanHistory(memberId: string, memberName: string) {
  const [history, setHistory] = useState<ScanHistoryEntry[]>(() =>
    readScanHistory(memberId),
  );

  const addEntry = useCallback(
    (result: ScanResult) => {
      const entry: ScanHistoryEntry = {
        id: `scan_${Date.now()}`,
        timestamp: new Date().toISOString(),
        memberId,
        memberName,
        balanceRating: (result.balanceRating as ScanHistoryEntry["balanceRating"]) ?? "moderate",
        balanceSummary: result.balanceSummary ?? "",
        plateAnalysis: result.plateAnalysis ?? "",
        mealCount: result.meals?.length ?? 0,
      };
      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, MAX_ENTRIES);
        saveScanHistory(memberId, next);
        return next;
      });
    },
    [memberId, memberName],
  );

  const clearHistory = useCallback(() => {
    localStorage.removeItem(HISTORY_KEY(memberId));
    setHistory([]);
  }, [memberId]);

  return { history, addEntry, clearHistory };
}
