import { FixedSizeGrid } from 'react-window';
import { useEffect, useMemo, useRef, useState, type FC } from 'react';
import type { Habit } from '../types';
import HabitCard from './HabitCard';

interface VirtualHabitGridProps {
  habits: Habit[];
  onComplete: (id: string) => boolean;
  onDelete: (id: string) => void;
}

const getColumnCount = (width: number): number => {
  if (width >= 1024) return 3;
  if (width >= 640) return 2;
  return 1;
};

const VirtualHabitGrid: FC<VirtualHabitGridProps> = ({ habits, onComplete, onDelete }) => {
  const parentRef = useRef<HTMLDivElement | null>(null);
  const [columns, setColumns] = useState(1);
  const [containerWidth, setContainerWidth] = useState(0);

  useEffect(() => {
    const element = parentRef.current;
    if (!element) return undefined;

    const updateLayout = () => {
      const width = element.getBoundingClientRect().width;
      setContainerWidth(width);
      setColumns(getColumnCount(width));
    };

    updateLayout();
    const observer = new ResizeObserver(updateLayout);
    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  const rowCount = Math.max(1, Math.ceil(habits.length / columns));

  const gap = 24;
  const padding = 16;
  const usableWidth = Math.max(0, containerWidth - padding * 2 - gap * (columns - 1));
  const columnWidth = Math.max(260, Math.floor(usableWidth / columns));
  const rowHeight = 340;
  const gridTemplateClass = useMemo(
    () => (columns === 3 ? 'lg:grid-cols-3 sm:grid-cols-2' : columns === 2 ? 'sm:grid-cols-2' : ''),
    [columns],
  );

  return (
    <div
      ref={parentRef}
      className="relative max-h-[720px] overflow-hidden rounded-2xl border border-white/40 bg-white/60 p-4 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5"
      aria-label="Virtualized habit list"
    >
      {containerWidth > 0 && (
        <FixedSizeGrid
          columnCount={columns}
          columnWidth={columnWidth + gap}
          height={720}
          rowCount={rowCount}
          rowHeight={rowHeight + gap}
          width={containerWidth}
        >
          {({ columnIndex, rowIndex, style }) => {
            const habitIndex = rowIndex * columns + columnIndex;
            const habit = habits[habitIndex];
            if (!habit) return null;

            return (
              <div style={{ ...style, paddingRight: gap, paddingBottom: gap }}>
                <div className="h-full">
                  <HabitCard habit={habit} onComplete={onComplete} onDelete={onDelete} />
                </div>
              </div>
            );
          }}
        </FixedSizeGrid>
      )}
      {containerWidth === 0 && (
        <div className={`grid grid-cols-1 gap-6 ${gridTemplateClass}`}>
          {habits.slice(0, Math.min(habits.length, columns)).map((habit) => (
            <HabitCard key={habit.id} habit={habit} onComplete={onComplete} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
};

export default VirtualHabitGrid;
