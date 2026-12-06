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
import type { Product } from "@/lib/mkt";
import s from "../marketing.module.css";

/** The products to push in an email: a name, an optional link and an optional note. Submits a hidden `products` JSON array. */
export default function ProductsField({ initial }: { initial: Product[] }) {
  const [list, setList] = useState<Product[]>(initial);
  const set = (i: number, patch: Partial<Product>) => setList(list.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  return (
    <VStack gap={2}>
      <input type="hidden" name="products" value={JSON.stringify(list)} />
      <Text size="sm" weight="medium">Products to push<Text color="secondary"> · name, link to the product, and a note if useful</Text></Text>
      {list.map((p, i) => (
        <HStack key={i} gap={1.5} wrap="nowrap" align="start">
          <div className={s.rowGrow}>
            <VStack gap={1}>
              <TextInput label="Product name" isLabelHidden placeholder="Product name, e.g. Baby Body Wash" value={p.name} onChange={(v) => set(i, { name: v })} />
              <HStack gap={1} wrap="nowrap">
                <div className={s.rowGrow}><TextInput label="Link" isLabelHidden placeholder="Link (https://loveboo.com/products/…)" type="url" value={p.url} onChange={(v) => set(i, { url: v })} /></div>
                <div style={{ flex: "0 0 40%" }}><TextInput label="Note" isLabelHidden placeholder="Note, e.g. hero, 20% off" value={p.note} onChange={(v) => set(i, { note: v })} /></div>
              </HStack>
            </VStack>
          </div>
          <IconButton label="Remove product" variant="ghost" icon={<Icon icon={Trash2} />} onClick={() => setList(list.filter((_, j) => j !== i))} />
        </HStack>
      ))}
      <div><Button label="Add product" variant="secondary" size="sm" icon={<Icon icon={Plus} size="sm" />} onClick={() => setList([...list, { name: "", url: "", note: "" }])} isDisabled={list.length >= 30} /></div>
    </VStack>
  );
}
