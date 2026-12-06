"use client";
import { useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { VStack } from "@astryxdesign/core/VStack";
import { Send } from "lucide-react";
import { useNotify } from "@/lib/notify";
import s from "./dialog.module.css";

type Result = { ok: boolean; message: string };

/** "Send email now" for one day: to the current recipients, or to someone who isn't one. */
export default function SendEmailDialog({ date, label, recipients, action }: {
  date: string; label: string; recipients: { name: string; email: string }[]; action: (form: FormData) => Promise<Result>;
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState("recipients");
  const [to, setTo] = useState("");
  const [sending, setSending] = useState(false);
  const notify = useNotify();

  const send = async () => {
    setSending(true);
    const fd = new FormData();
    fd.set("date", date); fd.set("mode", mode); fd.set("to", to);
    const r = await action(fd).catch(() => ({ ok: false, message: "Couldn’t reach the server." }));
    setSending(false);
    notify.result(r);
    if (r.ok) { setOpen(false); setTo(""); }
  };

  return (
    <>
      <Button label="Send email now" icon={<Icon icon={Send} size="sm" />} onClick={() => setOpen(true)} />
      <Dialog isOpen={open} onOpenChange={(o) => !sending && setOpen(o)} width={480} padding={0} purpose="form">
        <DialogHeader title={`Send the report for ${label}`} onOpenChange={(o) => !sending && setOpen(o)} />
        <div className={s.body}>
          <VStack gap={4}>
            <SegmentedControl label="Who to send to" value={mode} onChange={setMode} layout="fill">
              <SegmentedControlItem value="recipients" label="Current recipients" />
              <SegmentedControlItem value="custom" label="Someone else" />
            </SegmentedControl>

            {mode === "recipients" ? (
              recipients.length === 0 ? (
                <Banner status="warning" title="No active recipients" description="Add some in Email settings, or choose “Someone else”." collapsible={false} />
              ) : (
                <VStack gap={1}>
                  {recipients.map((r) => (
                    <Text key={r.email} size="sm">{r.name ? <Text weight="semibold">{r.name} · </Text> : null}<Text color="secondary">{r.email}</Text></Text>
                  ))}
                </VStack>
              )
            ) : (
              <TextArea label="Send to" placeholder="name@example.com" rows={2} value={to} onChange={setTo} hasAutoFocus
                description="One or more email addresses, separated by commas. The report goes only to them." />
            )}
          </VStack>
        </div>
        <div className={s.footer}>
          <HStack gap={2} justify="end">
            <Button label="Cancel" variant="secondary" onClick={() => setOpen(false)} isDisabled={sending} />
            <Button label="Send" icon={<Icon icon={Send} size="sm" />} isLoading={sending} onClick={send} isDisabled={mode === "recipients" && recipients.length === 0} />
          </HStack>
        </div>
      </Dialog>
    </>
  );
}
