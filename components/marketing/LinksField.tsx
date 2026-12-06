"use client";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import type { Link } from "@/lib/mkt";
import s from "./marketing.module.css";

/** A repeating label + URL field. Submits as one hidden input, `links`, holding a JSON array. */
export default function LinksField({ initial, description }: { initial: Link[]; description?: string }) {
  const [list, setList] = useState<Link[]>(initial);
  const set = (i: number, patch: Partial<Link>) => setList(list.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  return (
    <VStack gap={2}>
      <input type="hidden" name="links" value={JSON.stringify(list)} />
      <Text size="sm" weight="medium">Links{description && <Text color="secondary"> · {description}</Text>}</Text>
      {list.map((l, i) => (
        <HStack key={i} gap={1.5} wrap="nowrap" align="start">
          <div style={{ flex: "0 0 38%" }}><TextInput label="Label" isLabelHidden placeholder="Label, e.g. Banners folder" value={l.label} onChange={(v) => set(i, { label: v })} /></div>
          <div className={s.rowGrow}><TextInput label="URL" isLabelHidden placeholder="https://drive.google.com/…" type="url" value={l.url} onChange={(v) => set(i, { url: v })} /></div>
          <IconButton label="Remove link" variant="ghost" icon={<Icon icon={Trash2} />} onClick={() => setList(list.filter((_, j) => j !== i))} />
        </HStack>
      ))}
      <div><Button label="Add link" variant="secondary" size="sm" icon={<Icon icon={Plus} size="sm" />} onClick={() => setList([...list, { label: "", url: "" }])} isDisabled={list.length >= 20} /></div>
    </VStack>
  );
}
