import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { NoteListItemDTO } from '../../lib/gitkeep';
import { cn } from '../../lib/utils';

interface NoteViewCalendarProps {
  notes: NoteListItemDTO[];
  onOpenNote: (noteId: string) => void;
}

function monthKey(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function dateKey(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`;
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

export const NoteViewCalendar: React.FC<NoteViewCalendarProps> = ({
  notes,
  onOpenNote,
}) => {
  const initialMonth =
    notes
      .map((note) => monthKey(note.updatedAt))
      .filter(Boolean)
      .sort()
      .at(-1) ?? monthKey(new Date().toISOString());
  const [month, setMonth] = useState(initialMonth);

  const { year, monthIndex, cells, byDate } = useMemo(() => {
    const [yearText, monthText] = month.split('-');
    const y = Number(yearText) || new Date().getFullYear();
    const m = (Number(monthText) || 1) - 1;
    const days = new Date(y, m + 1, 0).getDate();
    const leading = (new Date(y, m, 1).getDay() + 6) % 7;
    const cellList: (number | null)[] = [
      ...Array.from({ length: leading }, () => null),
      ...Array.from({ length: days }, (_, index) => index + 1),
    ];
    while (cellList.length % 7 !== 0) cellList.push(null);

    const grouped = new Map<string, NoteListItemDTO[]>();
    for (const note of notes) {
      const key = dateKey(note.updatedAt);
      if (!key.startsWith(month)) continue;
      const bucket = grouped.get(key) ?? [];
      bucket.push(note);
      grouped.set(key, bucket);
    }
    return { year: y, monthIndex: m, cells: cellList, byDate: grouped };
  }, [month, notes]);

  const shiftMonth = (delta: number) => {
    const next = new Date(year, monthIndex + delta, 1);
    setMonth(
      `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}`,
    );
  };

  return (
    <div
      data-view-calendar={month}
      className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="text-sm font-semibold text-[var(--color-text)]">
          {year} 年 {monthIndex + 1} 月
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="上个月"
            className="rounded-md p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="下个月"
            className="rounded-md p-1.5 text-[var(--color-text-muted)] hover:bg-[var(--color-surface-subtle)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="pb-1 text-center text-2xs font-medium text-[var(--color-text-faint)]"
          >
            {day}
          </div>
        ))}
        {cells.map((day, index) => {
          const key =
            day !== null
              ? `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
              : '';
          const dayNotes = key ? (byDate.get(key) ?? []) : [];
          return (
            <div
              key={`${index}-${day ?? 'blank'}`}
              className={cn(
                'min-h-[72px] rounded-lg border p-1',
                day === null
                  ? 'border-transparent'
                  : dayNotes.length > 0
                    ? 'border-[var(--color-border)] bg-[var(--color-bg)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-bg)]/50',
              )}
            >
              {day !== null ? (
                <>
                  <div className="mb-1 text-2xs tabular-nums text-[var(--color-text-faint)]">
                    {day}
                  </div>
                  <div className="space-y-0.5">
                    {dayNotes.slice(0, 2).map((note) => (
                      <button
                        key={note.id}
                        type="button"
                        onClick={() => onOpenNote(note.id)}
                        title={note.displayTitle}
                        className="block w-full truncate rounded bg-[var(--color-accent-soft)] px-1 py-0.5 text-left text-2xs font-medium text-[var(--color-accent-strong)] hover:bg-[color-mix(in_srgb,var(--color-accent)_16%,transparent)]"
                      >
                        {note.displayTitle}
                      </button>
                    ))}
                    {dayNotes.length > 2 ? (
                      <div className="text-2xs text-[var(--color-text-faint)]">
                        +{dayNotes.length - 2}
                      </div>
                    ) : null}
                  </div>
                </>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};
