const DO_HEADING = "**What did you do?**";
const IMPACT_HEADING = "**What is the impact?**";

const IMPACT_LABELS: Record<number, string> = {
  1: "Minimal",
  2: "Small",
  3: "Moderate",
  4: "Large",
  5: "Major",
};

export type Impact = {
  score: number;
  label: string;
  display: string; // for example "5 of 5 · Major"
};

export type ParsedDescription = {
  text: string; // the text under "What did you do?"
  impact: Impact | null; // null when there is no valid number from 1 to 5
};

export function parseDescription(description: string | null): ParsedDescription | null {
  if (!description) return null;

  const doIndex = description.indexOf(DO_HEADING);
  const impactIndex = description.indexOf(IMPACT_HEADING);
  if (doIndex === -1 || impactIndex === -1 || impactIndex < doIndex) return null;

  const text = description.slice(doIndex + DO_HEADING.length, impactIndex).trim();
  const impactText = description.slice(impactIndex + IMPACT_HEADING.length).trim();

  return { text, impact: parseImpact(impactText) };
}

// The impact must start with a single digit from 1 to 5
function parseImpact(impactText: string): Impact | null {
  const match = impactText.match(/^([1-5])(?!\d)/);
  if (!match) return null;

  const score = Number(match[1]);
  const label = IMPACT_LABELS[score];
  return { score, label, display: `${score} of 5 · ${label}` };
}
