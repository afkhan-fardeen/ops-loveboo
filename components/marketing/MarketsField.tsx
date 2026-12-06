"use client";
import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { MARKET_SUGGESTIONS } from "@/lib/mkt";

/** Markets as removable tags: pick a suggestion or type any country or region and press Enter. Submits a hidden `markets` JSON array. */
export default function MarketsField({ initial }: { initial: string[] }) {
  const [value, setValue] = useState(initial);
  const [draft, setDraft] = useState("");
  const add = (raw: string) => {
    const m = raw.trim();
    if (m && value.length < 60 && !value.some((x) => x.toLowerCase() === m.toLowerCase())) setValue([...value, m]);
    setDraft("");
  };
  const left = MARKET_SUGGESTIONS.filter((m) => !value.includes(m));
  return (
    <VStack gap={2}>
      <input type="hidden" name="markets" value={JSON.stringify(value)} />
      <TextInput label="Markets" description="Where it runs. Type any country or region and press Enter." placeholder="e.g. UAE" value={draft} onChange={setDraft}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(draft); } }} onBlur={() => add(draft)} />
      {value.length > 0 && (
        <HStack gap={1} wrap="wrap">
          {value.map((m) => <Button key={m} label={m} variant="secondary" size="sm" endContent={<Icon icon={X} size="sm" />} onClick={() => setValue(value.filter((x) => x !== m))} />)}
        </HStack>
      )}
      {left.length > 0 && (
        <HStack gap={1} wrap="wrap">
          <Text size="xsm" color="secondary">Suggestions:</Text>
          {left.slice(0, 12).map((m) => <Button key={m} label={m} variant="ghost" size="sm" onClick={() => add(m)} />)}
        </HStack>
      )}
    </VStack>
  );
}
