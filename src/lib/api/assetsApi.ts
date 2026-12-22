import { invoke } from '@tauri-apps/api/core';
import { ApiError } from '../errors';
import type {
  AssetCleanupDTO,
  AssetListPageDTO,
  AssetOverviewDTO,
  AssetReferenceReplacementDTO,
  ImportedAssetDTO,
} from '../gitkeep';
import { isTauriRuntime } from '../runtimeEngine';

export const assetsApi = {
  async importAsset(kind: 'image' | 'audio' | 'video'): Promise<ImportedAssetDTO | null> {
    if (!isTauriRuntime()) {
      throw new ApiError('本地文件上传请使用桌面版；Web 演示可填写资源 URL。', {
        status: 400,
      });
    }
    const result = await invoke<ImportedAssetDTO & { canceled?: boolean }>(
      'desktop_import_asset',
      { kind }
    );
    if (result.canceled || !result.relativePath) return null;
    return result;
  },

  /** Select and import multiple images for a gallery/grid block. */
  async importImages(): Promise<ImportedAssetDTO[]> {
    if (!isTauriRuntime()) {
      throw new ApiError('本地文件上传请使用桌面版；Web 演示可填写资源 URL。', {
        status: 400,
      });
    }
    return invoke<ImportedAssetDTO[]>('desktop_import_assets');
  },

  /** Import a file path supplied by a native drag/drop event (no dialog). */
  async importAssetPath(path: string): Promise<ImportedAssetDTO> {
    if (!isTauriRuntime()) {
      throw new ApiError('本地文件上传请使用桌面版；Web 演示可填写资源 URL。', {
        status: 400,
      });
    }
    return invoke<ImportedAssetDTO>('desktop_import_asset_path', { path });
  },

  /** Import clipboard bytes through Tauri's raw IPC body (no base64/JSON array). */
  async importAssetBytes(blob: Blob, fileName: string): Promise<ImportedAssetDTO> {
    if (!isTauriRuntime()) {
      throw new ApiError('本地文件上传请使用桌面版；Web 演示可填写资源 URL。', {
        status: 400,
      });
    }
    const bytes = new Uint8Array(await blob.arrayBuffer());
    return invoke<ImportedAssetDTO>('desktop_import_asset_bytes', bytes, {
      headers: { 'x-file-name': fileName },
    });
  },

  /** List a page of workspace media for the desktop media library. */
  async listAssets(
    params: {
      query?: string;
      kind?: 'all' | 'image' | 'audio' | 'video';
      offset?: number;
      limit?: number;
    } = {}
  ): Promise<AssetListPageDTO> {
    if (!isTauriRuntime()) {
      throw new ApiError('媒体库仅适用于桌面版本地工作区。', { status: 400 });
    }
    return invoke<AssetListPageDTO>('desktop_list_assets', {
      query: params.query || null,
      kind: params.kind || null,
      offset: params.offset ?? 0,
      limit: params.limit ?? 80,
    });
  },

  /** Replace every current note reference to one workspace asset. */
  async replaceAssetReferences(
    from: string,
    to: string
  ): Promise<AssetReferenceReplacementDTO> {
    if (!isTauriRuntime()) {
      throw new ApiError('替换资源引用仅适用于桌面版本地工作区。', {
        status: 400,
      });
    }
    return invoke<AssetReferenceReplacementDTO>(
      'desktop_replace_asset_references',
      { from, to }
    );
  },

  /** Delete one unreferenced workspace asset. */
  async deleteAsset(relativePath: string): Promise<{ deleted: boolean }> {
    if (!isTauriRuntime()) {
      throw new ApiError('删除资源仅适用于桌面版本地工作区。', {
        status: 400,
      });
    }
    return invoke<{ deleted: boolean }>('desktop_delete_asset', {
      relativePath,
    });
  },

  /** Asset storage statistics for the active desktop workspace. */
  async assetOverview(): Promise<AssetOverviewDTO> {
    if (!isTauriRuntime()) {
      throw new ApiError('资源扫描仅适用于桌面版本地工作区。', { status: 400 });
    }
    return invoke<AssetOverviewDTO>('desktop_assets_overview');
  },

  /** Delete assets that no current note or commit snapshot references. */
  async cleanupAssets(): Promise<AssetCleanupDTO> {
    if (!isTauriRuntime()) {
      throw new ApiError('资源清理仅适用于桌面版本地工作区。', { status: 400 });
    }
    return invoke<AssetCleanupDTO>('desktop_cleanup_assets');
  },
};
