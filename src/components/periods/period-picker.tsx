import { useCallback, useEffect, useRef } from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import type { Period } from '@/types';
import type { LayoutChangeEvent, ScrollViewInstance } from 'react-native';

interface PeriodPickerProps {
  periods: Period[];
  activeId: string | null;
  onSelect: (periodId: string) => void;
}

interface ChipLayout {
  x: number;
  width: number;
}

export const PeriodPicker = ({ periods, activeId, onSelect }: PeriodPickerProps) => {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const layoutsRef = useRef<Record<string, ChipLayout>>({});
  const viewportWidthRef = useRef(0);
  const contentWidthRef = useRef(0);

  const scrollToPeriod = useCallback((periodId: string | null, animated: boolean) => {
    if (!periodId) return;
    const layout = layoutsRef.current[periodId];
    const scrollView = scrollRef.current;
    if (!layout || !scrollView || viewportWidthRef.current === 0) return;
    const maxX = Math.max(contentWidthRef.current - viewportWidthRef.current, 0);
    const centered = layout.x + layout.width / 2 - viewportWidthRef.current / 2;
    scrollView.scrollTo({ x: Math.min(Math.max(centered, 0), maxX), animated });
  }, []);

  useEffect(() => {
    scrollToPeriod(activeId, true);
  }, [activeId, scrollToPeriod]);

  const handleViewportLayout = (event: LayoutChangeEvent) => {
    viewportWidthRef.current = event.nativeEvent.layout.width;
  };

  const handleContentSizeChange = (width: number) => {
    contentWidthRef.current = width;
    scrollToPeriod(activeId, false);
  };

  const handleChipLayout = (periodId: string, event: LayoutChangeEvent) => {
    layoutsRef.current[periodId] = {
      x: event.nativeEvent.layout.x,
      width: event.nativeEvent.layout.width,
    };
    if (periodId === activeId) {
      scrollToPeriod(periodId, false);
    }
  };

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      className="flex-grow-0"
      contentContainerClassName="items-center gap-2 px-5"
      onLayout={handleViewportLayout}
      onContentSizeChange={handleContentSizeChange}
    >
      {periods.map((period) => {
        const isActive = period.id === activeId;
        return (
          <Pressable
            key={period.id}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
            onPress={() => onSelect(period.id)}
            onLayout={(event) => handleChipLayout(period.id, event)}
            className={`rounded-2xl border px-4 py-2 ${
              isActive
                ? 'border-brand-500 bg-brand-500 dark:border-accent dark:bg-accent'
                : 'border-transparent bg-brand-50 dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <Text
              className={`text-sm ${
                isActive
                  ? 'font-bold text-white dark:text-brand-900'
                  : 'font-semibold text-brand-500/75 dark:text-slate-300'
              }`}
            >
              {period.name}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};
