export interface ImportedAssetDTO {
  relativePath: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  size: number;
}

export interface AssetListItemDTO extends ImportedAssetDTO {
  modifiedAt: string;
  referenced: boolean;
  /** Occurrences in current note bodies (including the recycle bin). */
  referenceCount: number;
  /** Occurrences in immutable commit snapshots. */
  historyReferenceCount: number;
}

export interface AssetListPageDTO {
  items: AssetListItemDTO[];
  total: number;
  offset: number;
  limit: number;
}

export interface AssetReferenceReplacementDTO {
  updatedNotes: number;
  updatedReferences: number;
  historyReferences: number;
  updatedNoteIds: string[];
}

export interface AssetOverviewDTO {
  totalCount: number;
  totalBytes: number;
  referencedCount: number;
  referencedBytes: number;
  unusedCount: number;
  unusedBytes: number;
}

export interface AssetCleanupDTO {
  deletedCount: number;
  deletedBytes: number;
  failedCount: number;
}
