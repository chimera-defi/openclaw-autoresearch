import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { syncAutoresearchSessionDoc } from "../extensions/openclaw-autoresearch/src/session-doc.js";
import type { AutoresearchCheckpoint } from "../extensions/openclaw-autoresearch/src/checkpoint.js";

const checkpoint: AutoresearchCheckpoint = {
  version: 1,
  updatedAt: Date.UTC(2026, 11, 24, 12, 0, 0),
  sessionStartCommit: "abc1234",
  canonicalBranch: "main",
  carryForwardContext: null,
  session: {
    name: "Parser optimization",
    metricName: "total_ms",
    metricUnit: "ms",
    bestDirection: "lower",
    currentSegment: 0,
    currentRunCount: 2,
    totalRunCount: 2,
    currentBaselineMetric: 120,
    currentBestMetric: 110,
    confidence: null,
  },
  lastLoggedRun: null,
  recentLoggedRuns: [],
  pendingRun: null,
};

describe("syncAutoresearchSessionDoc", () => {
  it("re-syncing an unchanged checkpoint leaves the session doc byte-identical", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "autoresearch-doc-"));
    try {
      syncAutoresearchSessionDoc(dir, checkpoint);
      const docPath = path.join(dir, "autoresearch.md");
      const first = readFileSync(docPath, "utf8");
      syncAutoresearchSessionDoc(dir, checkpoint);
      const second = readFileSync(docPath, "utf8");

      expect(second).toBe(first);
      expect(second.split("## Plugin Checkpoint").length - 1).toBe(1);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
