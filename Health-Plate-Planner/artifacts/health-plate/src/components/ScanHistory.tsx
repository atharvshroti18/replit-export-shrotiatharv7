import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { History, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import type { ScanHistoryEntry } from "@/hooks/useScanHistory";

const RATING_CONFIG = {
  balanced: {
    label: "Balanced",
    dot: "bg-emerald-500",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  moderate: {
    label: "Moderate",
    dot: "bg-amber-500",
    badge: "bg-amber-100 text-amber-800 border-amber-200",
  },
  unbalanced: {
    label: "Unbalanced",
    dot: "bg-red-500",
    badge: "bg-red-100 text-red-800 border-red-200",
  },
};

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

interface ScanHistoryProps {
  history: ScanHistoryEntry[];
  onClear: () => void;
}

export function ScanHistory({ history, onClear }: ScanHistoryProps) {
  const [open, setOpen] = useState(false);

  if (history.length === 0) return null;

  return (
    <Card className="border border-border/50 shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setOpen((v) => !v)}
            className="flex items-center gap-2 text-left group"
          >
            <History className="h-4 w-4 text-primary" />
            <CardTitle className="text-base font-semibold">
              Scan History
            </CardTitle>
            <span className="text-xs text-muted-foreground ml-1">
              ({history.length})
            </span>
            {open ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
          {open && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-muted-foreground hover:text-destructive gap-1"
              onClick={onClear}
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>

      <AnimatePresence>
        {open && (
          <motion.div
            key="history-list"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            style={{ overflow: "hidden" }}
          >
            <CardContent className="pt-0 space-y-2 max-h-72 overflow-y-auto pr-2">
              {history.map((entry, i) => {
                const cfg = RATING_CONFIG[entry.balanceRating] ?? RATING_CONFIG.moderate;
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="flex items-start gap-3 p-2.5 rounded-lg bg-muted/40 border border-border/30"
                  >
                    <span className={`mt-1.5 h-2 w-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span className="text-xs font-medium text-foreground">
                          {entry.memberName}
                        </span>
                        <span className="text-[11px] text-muted-foreground flex-shrink-0">
                          {formatTime(entry.timestamp)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${cfg.badge}`}>
                          {cfg.label}
                        </Badge>
                        {entry.mealCount > 0 && (
                          <span className="text-[11px] text-muted-foreground">
                            {entry.mealCount} meal suggestion{entry.mealCount !== 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                      {entry.plateAnalysis && (
                        <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                          {entry.plateAnalysis}
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
