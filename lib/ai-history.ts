export type AiGenerationKind =
  | "logo"
  | "brand-identity"
  | "vector"
  | "image"
  | "social"
  | "video";

export interface AiGenerationRecord {
  id: string;
  title: string;
  kind: AiGenerationKind;
  tool: string; // e.g. "Logo Designer", "Packaging Designer", "Brand Identity Designer"
  prompt: string;
  createdAt: string; // ISO string
  format: string; // e.g. "PNG", "SVG", "PDF", "MP4"
  sizeLabel?: string;
  dimensions?: string;
  previewColor?: string;
  previewGradientEnd?: string;
  colors?: string[];
  imageUrl?: string;
  svgMarkup?: string;
  downloadUrl?: string;
  payloadText?: string;
  isFavorite?: boolean;
  tags?: string[];
}

export const AI_HISTORY_STORAGE_KEY = "artystry_ai_history";
export const AI_HISTORY_SEED_KEY = "artystry_ai_history_seeded_v1";

export function readAiHistory(): AiGenerationRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(AI_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeAiHistory(items: AiGenerationRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(AI_HISTORY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Call this from any AI workspace after a generation finishes
 * so it automatically shows up in /ai-generation-history.
 */
export function recordAiGeneration(
  entry: Omit<AiGenerationRecord, "id" | "createdAt"> & {
    id?: string;
    createdAt?: string;
  }
): AiGenerationRecord {
  const newItem: AiGenerationRecord = {
    id: entry.id || `gen-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: entry.createdAt || new Date().toISOString(),
    isFavorite: false,
    ...entry,
  };

  const existing = readAiHistory();
  writeAiHistory([newItem, ...existing]);
  if (typeof window !== "undefined") {
    localStorage.setItem(AI_HISTORY_SEED_KEY, "true");
  }
  return newItem;
}