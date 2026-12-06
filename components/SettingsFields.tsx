"use client";
import { useState } from "react";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { TimeInput } from "@astryxdesign/core/TimeInput";
import { VStack } from "@astryxdesign/core/VStack";
import RecipientsManager, { type Recipient } from "./RecipientsManager";

/** The daily-email settings fields. They are controlled, so each one also posts its value with the form. */
export default function SettingsFields({ recipients, candidates, sendTime, emailEnabled, attachExcel }: {
  recipients: Recipient[]; candidates: { name: string | null; email: string }[]; sendTime: string; emailEnabled: boolean; attachExcel: boolean;
}) {
  const [time, setTime] = useState(sendTime);
  const [enabled, setEnabled] = useState(emailEnabled);
  const [excel, setExcel] = useState(attachExcel);
  return (
    <VStack gap={5}>
      <RecipientsManager initial={recipients} candidates={candidates} />
      <input type="hidden" name="sendTime" value={time} />
      <TimeInput label="Send time" isRequired value={time as never} onChange={(v) => v && setTime(v)} width={200}
        description="Bahrain time (GMT+3). Yesterday’s report appears in the portal as soon as the day ends; the email goes out at the first scheduler check after this time. Without the 15-minute GitHub scheduler, checks happen once a day around 08:00–09:00, so a later time won’t send (see README)." />
      <VStack gap={2}>
        <CheckboxInput label="Send the daily email" htmlName="emailEnabled" value={enabled} onChange={setEnabled} />
        <CheckboxInput label="Attach the Excel file" htmlName="attachExcel" value={excel} onChange={setExcel} />
      </VStack>
    </VStack>
  );
}
