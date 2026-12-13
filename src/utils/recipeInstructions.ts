/**
 * Splits raw recipe instructions into clean, readable step-by-step strings.
 * Handles newline-separated steps, numbered prefixes (e.g. "STEP 1", "1."),
 * and single-paragraph recipes by splitting on sentence boundaries when needed.
 */
export function parseInstructionSteps(raw?: string | null): string[] {
  if (!raw || !raw.trim()) {
    return [];
  }

  const lines = raw
    .split(/\r?\n/)
    .map((line) =>
      line
        .trim()
        .replace(/^(?:step\s*\d+[:.\-\s]*|\d+[.)]\s+)/i, '')
        .trim()
    )
    .filter((line) => line.length > 0 && !/^step\s*\d+$/i.test(line));

  if (lines.length > 1) {
    return lines;
  }

  // Fallback for single-paragraph instructions: split into logical 1-2 sentence steps
  const single = lines[0] ?? '';
  const sentences = single
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length <= 2) {
    return sentences;
  }

  const grouped: string[] = [];
  for (let i = 0; i < sentences.length; i += 2) {
    const chunk = sentences.slice(i, i + 2).join(' ');
    if (chunk) {
      grouped.push(chunk);
    }
  }
  return grouped;
}
