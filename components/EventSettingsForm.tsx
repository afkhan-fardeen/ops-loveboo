"use client";
import { useState } from "react";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { DateInput } from "@astryxdesign/core/DateInput";
import { HStack } from "@astryxdesign/core/HStack";
import { TextArea } from "@astryxdesign/core/TextArea";
import { VStack } from "@astryxdesign/core/VStack";
import SubmitButton from "./SubmitButton";

type EventSettings = { id: string; starts_on: string; ends_on: string; collection_text: string; email_enabled: boolean };

/** Dates, the collection text and the on/off switch for the guest email. The fields are controlled, so each also posts its value. */
export default function EventSettingsForm({ event, action }: { event: EventSettings; action: (form: FormData) => void | Promise<void> }) {
  const [starts, setStarts] = useState(event.starts_on);
  const [ends, setEnds] = useState(event.ends_on);
  const [text, setText] = useState(event.collection_text);
  const [enabled, setEnabled] = useState(event.email_enabled);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={event.id} />
      <input type="hidden" name="starts_on" value={starts} />
      <input type="hidden" name="ends_on" value={ends} />
      <VStack gap={4} maxWidth={560}>
        <HStack gap={3} wrap="wrap">
          <DateInput label="Starts" value={(starts || undefined) as never} onChange={(d) => setStarts(d ?? "")} />
          <DateInput label="Ends" value={(ends || undefined) as never} onChange={(d) => setEnds(d ?? "")} />
        </HStack>
        <TextArea label="How to collect (winner email)" htmlName="collection_text" rows={3} value={text} onChange={(v) => setText(v.slice(0, 600))}
          placeholder="Collect your gift at the Love Boo booth (Hall 3, Booth 12) any day of the expo, 10am–8pm."
          description="If empty: “Show this email at the Love Boo booth to collect your gift.”" />
        <CheckboxInput label="Email guests when they register" htmlName="email_enabled" value={enabled} onChange={setEnabled} />
        <div><SubmitButton label="Save" /></div>
      </VStack>
    </form>
  );
}
