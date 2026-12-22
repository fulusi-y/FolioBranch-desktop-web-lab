import React from 'react';
import { GripVertical } from 'lucide-react';
import DragHandle from '@tiptap/extension-drag-handle-react';
import type { Editor } from '@tiptap/react';
import { BlockActionsMenu, type BlockActionsTarget } from '../BlockActionsMenu';
import { EditorContextMenu } from '../EditorContextMenu';
import { MediaLibraryDialog } from '../../../../features/media/MediaLibraryDialog';
import type { MediaLibraryRequest } from '../../../../features/media/mediaLibrary';

interface RichEditorBlockLayerProps {
  editable: boolean;
  editor: Editor | null;
  surfaceColor: string;
  blockActionsTargetRef: React.MutableRefObject<{
    pos: number;
    node: BlockActionsTarget['node'];
  } | null>;
  blockHandleDraggingRef: React.MutableRefObject<boolean>;
  setBlockActions: React.Dispatch<React.SetStateAction<BlockActionsTarget | null>>;
  blockActions: BlockActionsTarget | null;
  closeBlockActions: () => void;
  contextMenu: { x: number; y: number } | null;
  setContextMenu: React.Dispatch<React.SetStateAction<{ x: number; y: number } | null>>;
  mediaLibraryRequest: MediaLibraryRequest | null;
  setMediaLibraryRequest: React.Dispatch<React.SetStateAction<MediaLibraryRequest | null>>;
}

export const RichEditorBlockLayer: React.FC<RichEditorBlockLayerProps> = ({
  editable,
  editor,
  surfaceColor,
  blockActionsTargetRef,
  blockHandleDraggingRef,
  setBlockActions,
  blockActions,
  closeBlockActions,
  contextMenu,
  setContextMenu,
  mediaLibraryRequest,
  setMediaLibraryRequest,
}) => (
  <>
  {editable && editor ? (
    <DragHandle
      editor={editor}
      onNodeChange={({ node, pos }) => {
        blockActionsTargetRef.current = node ? { pos, node } : null;
      }}
      onElementDragStart={() => {
        blockHandleDraggingRef.current = true;
      }}
      onElementDragEnd={() => {
        window.setTimeout(() => {
          blockHandleDraggingRef.current = false;
        }, 50);
      }}
      className="folio-block-drag-handle z-30 flex h-6 w-6 -translate-x-2 cursor-grab select-none items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-faint)] shadow-sm transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)] focus-within:border-[var(--color-border-strong)] focus-within:text-[var(--color-text)] data-[dragging=true]:cursor-grabbing"
    >
      <button
        type="button"
        aria-label="块操作"
        title="块操作（点击打开，拖动排序）"
        onClick={(event) => {
          if (blockHandleDraggingRef.current) return;
          const target = blockActionsTargetRef.current;
          if (!target) return;
          const rect = event.currentTarget.getBoundingClientRect();
          setBlockActions({
            pos: target.pos,
            node: target.node,
            anchor: {
              top: rect.top,
              left: rect.left,
              right: rect.right,
              bottom: rect.bottom,
            },
          });
        }}
        className="flex h-full w-full cursor-grab items-center justify-center rounded-[inherit] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--color-accent)]"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>
    </DragHandle>
  ) : null}

  {editable && editor && blockActions ? (
    <BlockActionsMenu
      editor={editor}
      target={blockActions}
      surfaceColor={surfaceColor}
      onClose={closeBlockActions}
    />
  ) : null}

  {editor && contextMenu ? (
    <EditorContextMenu
      editor={editor}
      x={contextMenu.x}
      y={contextMenu.y}
      surfaceColor={surfaceColor}
      onClose={() => setContextMenu(null)}
    />
  ) : null}

  {mediaLibraryRequest ? (
    <MediaLibraryDialog
      mode={mediaLibraryRequest.mode}
      multiple={mediaLibraryRequest.multiple}
      onPick={(asset, options) => {
        mediaLibraryRequest.onPick(asset, options);
        setMediaLibraryRequest(null);
      }}
      onPickMany={(assets) => {
        mediaLibraryRequest.onPickMany?.(assets);
        setMediaLibraryRequest(null);
      }}
      onClose={() => setMediaLibraryRequest(null)}
    />
  ) : null}
  </>
);
