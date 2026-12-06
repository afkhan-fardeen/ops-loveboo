"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@astryxdesign/core/Button";
import { DateInput } from "@astryxdesign/core/DateInput";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { startProgress } from "@/lib/progress";

const shift = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** Jump between report days: arrows, calendar, "Latest", and ←/→ keys. State lives in the URL (?date=). */
export default function DateSwitcher({ value: current, min, max }: { value: string; min: string; max: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [value, setValue] = useState(current);
  useEffect(() => setValue(current), [current]);
  const prev = shift(value, -1), next = shift(value, 1);
  const canPrev = prev >= min, canNext = next <= max;

  const go = (d: string) => { startProgress(); setValue(d); start(() => router.push(d === max ? "/reports/daily-sales" : `/reports/daily-sales?date=${d}`)); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.closest("input, textarea, select, [contenteditable], [role=dialog]") || e.metaKey || e.ctrlKey || e.altKey)) return;
      if (e.key === "ArrowLeft" && canPrev) go(prev);
      if (e.key === "ArrowRight" && canNext) go(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <HStack gap={1}>
      <IconButton label="Previous day" icon={<Icon icon={ChevronLeft} />} isDisabled={!canPrev} onClick={() => go(prev)} />
      <DateInput label="Report date" isLabelHidden value={value as never} min={min as never} max={max as never} isLoading={pending} width={190}
        onChange={(d) => d && go(d)} />
      <IconButton label="Next day" icon={<Icon icon={ChevronRight} />} isDisabled={!canNext} onClick={() => go(next)} />
      {value !== max && <Button label="Latest" variant="secondary" onClick={() => go(max)} />}
    </HStack>
  );
}
