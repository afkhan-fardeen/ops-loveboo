"use client";
import { useState } from "react";
import { DateInput } from "@astryxdesign/core/DateInput";
import { Selector } from "@astryxdesign/core/Selector";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";

type Opt = { value: string; label: string };

/** Text field that posts under `name`, so the editors can keep using FormData. */
export function FormText({ name, label, defaultValue = "", maxLength: _max, ...rest }: { name: string; label: string; defaultValue?: string; placeholder?: string; description?: string; isRequired?: boolean; maxLength?: number; type?: "text" | "email" | "url"; hasAutoFocus?: boolean }) {
  const [v, setV] = useState(defaultValue);
  return <TextInput label={label} htmlName={name} value={v} onChange={setV} {...rest} />;
}

export function FormArea({ name, label, defaultValue = "", rows = 3, ...rest }: { name: string; label: string; defaultValue?: string; rows?: number; placeholder?: string; maxLength?: number }) {
  const [v, setV] = useState(defaultValue);
  return <TextArea label={label} htmlName={name} value={v} onChange={setV} rows={rows} {...rest} />;
}

/** Date field that posts YYYY-MM-DD (or empty) under `name`. */
export function FormDate({ name, label, defaultValue = "", isRequired, description, onValue }: { name: string; label: string; defaultValue?: string; isRequired?: boolean; description?: string; onValue?: (v: string) => void }) {
  const [v, setV] = useState(defaultValue);
  return (
    <>
      <input type="hidden" name={name} value={v} />
      <DateInput label={label} value={(v || undefined) as never} onChange={(d) => { setV(d ?? ""); onValue?.(d ?? ""); }} isRequired={isRequired} description={description} hasClear={!isRequired} format="date" />
    </>
  );
}

/** Single choice that posts its value under `name`. With `hasClear` the value may be empty. */
export function FormSelect({ name, label, options, defaultValue = "", hasClear, hasSearch, placeholder, onValue }: { name: string; label: string; options: Opt[]; defaultValue?: string | null; hasClear?: boolean; hasSearch?: boolean; placeholder?: string; onValue?: (v: string) => void }) {
  const [v, setV] = useState<string | null>(defaultValue || null);
  const change = (n: string | null) => { setV(n); onValue?.(n ?? ""); };
  return (
    <>
      <input type="hidden" name={name} value={v ?? ""} />
      {hasClear
        ? <Selector label={label} options={options} value={v} onChange={change} hasClear hasSearch={hasSearch} placeholder={placeholder} />
        : <Selector label={label} options={options} value={v ?? options[0]?.value} onChange={(n) => change(n)} hasSearch={hasSearch} placeholder={placeholder} />}
    </>
  );
}
