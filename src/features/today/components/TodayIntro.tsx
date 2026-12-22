import React from 'react';
import { Card } from '../../../components/ui/Card';
import { MemoComposer } from '../../capture/MemoComposer';
import type { LabelDTO, NoteDetailDTO } from '../../../lib/gitkeep';

interface TodayIntroProps {
  greeting: string;
  readOnly: boolean;
  labels: LabelDTO[];
  onPromotedNote: (note: NoteDetailDTO) => void;
}

export const TodayIntro: React.FC<TodayIntroProps> = ({
  greeting,
  readOnly,
  labels,
  onPromotedNote,
}) => {
  return (
    <>
      {/* Hero Editorial Greeting */}
      <div>
        <h1 className="folio-page-title font-serif-editorial text-2xl font-semibold tracking-tight text-[var(--color-text)] sm:text-[26px]">
          {greeting}
        </h1>
        <p className="mt-1.5 text-xs text-[var(--color-text-muted)]">
          一切从捕捉开始——想法先落地，整理交给以后
        </p>
      </div>

      {/* Hero Zero-Friction Capture Card */}
      <section>
        {readOnly ? (
          <Card className="text-xs leading-relaxed text-[var(--color-text-muted)]">
            示例工作区为只读导览，不会保存新的捕捉内容。切换到个人工作区后即可继续写小记与笔记。
          </Card>
        ) : (
          <MemoComposer labels={labels} onPromotedNote={onPromotedNote} />
        )}
      </section>
    </>
  );
};
