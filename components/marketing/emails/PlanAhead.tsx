"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Drawer, DrawerHeader } from "@astryxdesign/core/Drawer";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import dlg from "@/components/dialog.module.css";
import { useNotify } from "@/lib/notify";
import { FormDate } from "../fields";
import s from "../marketing.module.css";
import { planEmails } from "@/app/(app)/marketing/actions";
import { addDays } from "@/lib/format";
import { WEEKDAYS, weekdayDates } from "@/lib/mkt";

/** Creates the empty email slots on the days you send (default: every Sunday and Thursday) for the weeks ahead. */
export default function PlanAhead({ today, existingDates }: { today: string; existingDates: string[] }) {
  const [open, setOpen] = useState(false);
  const [days, setDays] = useState<string[]>(["0", "4"]);
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(addDays(today, 56));
  const [pending, start] = useTransition();
  const router = useRouter();
  const notify = useNotify();
  const have = useMemo(() => new Set(existingDates), [existingDates]);
  const dates = useMemo(() => (from && to && to >= from && days.length ? weekdayDates(from, to, days.map(Number)) : []), [from, to, days]);
  const fresh = dates.filter((d) => !have.has(d));

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => {
      const r = await planEmails(form);
      notify.result(r);
      if (r.ok) { setOpen(false); router.refresh(); }
    });
  };
  return (
    <>
      <Button label="Plan ahead" variant="secondary" icon={<Icon icon={CalendarPlus} size="sm" />} onClick={() => setOpen(true)} />
      <Drawer isOpen={open} onOpenChange={setOpen} label="Plan the emails ahead" width={440} padding={0} purpose="form">
        <DrawerHeader title="Plan the emails ahead" onOpenChange={setOpen} />
        <div className={dlg.drawerBody}>
          {open && (
            <form onSubmit={submit}>
              <VStack gap={4}>
                <Text size="sm" color="secondary">Creates an empty email on each day you send, so the whole schedule is plotted. Then you or the team fill in the theme, products and copy. Days that already have an email are left alone.</Text>
                <VStack gap={2}>
                  <Text size="sm" weight="medium">Send on</Text>
                  {days.map((d) => <input key={d} type="hidden" name="days" value={d} />)}
                  <HStack gap={4} wrap="wrap">
                    {WEEKDAYS.map((d) => (
                      <CheckboxInput key={d.value} label={d.short} value={days.includes(String(d.value))}
                        onChange={(on) => setDays(on ? [...days, String(d.value)] : days.filter((x) => x !== String(d.value)))} />
                    ))}
                  </HStack>
                </VStack>
                <div className={s.grid2}>
                  <FormDate name="from" label="From" isRequired defaultValue={from} onValue={setFrom} />
                  <FormDate name="to" label="Until" isRequired defaultValue={to} onValue={setTo} />
                </div>
                <Text size="sm" weight="medium">{fresh.length === 0 ? "Nothing new to add for these days." : `This will add ${fresh.length} email${fresh.length === 1 ? "" : "s"}${dates.length > fresh.length ? ` (${dates.length - fresh.length} already planned)` : ""}.`}</Text>
                <HStack justify="end" gap={2}>
                  <Button label="Cancel" variant="ghost" onClick={() => setOpen(false)} />
                  <Button label="Add emails" type="submit" isLoading={pending} isDisabled={fresh.length === 0} />
                </HStack>
              </VStack>
            </form>
          )}
        </div>
      </Drawer>
    </>
  );
}
