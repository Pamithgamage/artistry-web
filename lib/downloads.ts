export type DownloadCategory = "packaging" | "document" | "image" | "video";

export interface DownloadRecord {
  id: string;
  fileName: string;
  format: string; // e.g. "PDF", "PNG", "SVG", "MP4", "JSON", "EPS"
  category: DownloadCategory;
  source: string; // e.g. "My Assets", "Packaging Designer", "Logo Studio"
  sizeLabel: string; // e.g. "2.4 MB"
  sizeBytes?: number;
  downloadedAt: string; // ISO string
  /** Optional direct URL to re-download */
  downloadUrl?: string;
  /** Optional JSON/text payload to recreate the file on re-download */
  payloadText?: string;
  previewColor?: string;
  notes?: string;
}

export const DOWNLOADS_STORAGE_KEY = "artystry_my_downloads";
export const DOWNLOADS_SEED_KEY = "artystry_my_downloads_seeded_v1";

export function readDownloads(): DownloadRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(DOWNLOADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeDownloads(items: DownloadRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DOWNLOADS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Call this anywhere in your app whenever a user downloads a file
 * so it automatically appears inside /my-downloads.
 */
export function recordDownload(
  entry: Omit<DownloadRecord, "id" | "downloadedAt"> & {
    id?: string;
    downloadedAt?: string;
  }
): DownloadRecord {
  const newItem: DownloadRecord = {
    id: entry.id || `dl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    downloadedAt: entry.downloadedAt || new Date().toISOString(),
    ...entry,
  };

  const existing = readDownloads();
  writeDownloads([newItem, ...existing]);
  if (typeof window !== "undefined") {
    localStorage.setItem(DOWNLOADS_SEED_KEY, "true");
  }
  return newItem;
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}