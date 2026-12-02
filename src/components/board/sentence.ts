const KEEP = new Set(["AI", "SKU", "SKUS", "SQL", "POS", "MVP", "A/B", "LLM", "EHR", "CI/CD", "NFL", "DFW", "YC", "US", "AT&T", "KPI", "KPIS", "RAG", "GCP", "QA", "UI", "ID", "AVF", "F&B", "PA", "PB", "PC", "CBC", "A1C", "DOE"]);

/** "IN PHYSICIAN TESTING" -> "In physician testing". Leaves mixed-case strings alone and keeps known acronyms. */
export function sentence(text: string): string {
  if (!text || text !== text.toUpperCase() || !/[A-Z]/.test(text)) return text;
  let first = true;
  return text
    .split(/(\s+|·)/)
    .map((word) => {
      if (!word.trim() || word === "·") return word;
      const bare = word.replace(/[^A-Z0-9&/]/g, "");
      if (KEEP.has(bare)) {
        first = false;
        return word;
      }
      const lower = word.toLowerCase();
      if (first) {
        first = false;
        return lower.charAt(0).toUpperCase() + lower.slice(1);
      }
      return lower;
    })
    .join("");
}
