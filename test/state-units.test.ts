import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { reconstructStateFromJsonl } from "../extensions/openclaw-autoresearch/src/state.js";

describe("secondary metric units inferred from names", () => {
  it("only treats _ms/ms-style tokens as milliseconds, not words that merely contain 'ms'", () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), "autoresearch-units-"));
    try {
      writeFileSync(
        path.join(dir, "autoresearch.jsonl"),
        [
          JSON.stringify({ type: "config", name: "x", metricName: "total_ms", metricUnit: "ms", bestDirection: "lower" }),
          JSON.stringify({ run: 1, commit: "abc1234", metric: 10, metrics: { compile_ms: 9, num_params: 3, rms_error: 0.5 }, status: "keep", description: "base", timestamp: 1, segment: 0 }),
        ].join("\n") + "\n",
      );
      const state = reconstructStateFromJsonl(dir);
      const units = Object.fromEntries(state.secondaryMetrics.map((m) => [m.name, m.unit]));

      expect(units).toEqual({ compile_ms: "ms", num_params: "", rms_error: "" });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
