import type { ComponentProps, ReactNode } from "react";
import { Badge } from "@astryxdesign/core/Badge";
import { Text } from "@astryxdesign/core/Text";
import s from "./marketing.module.css";

type Variant = ComponentProps<typeof Badge>["variant"];
/** Old colour names used in lib/mkt.ts mapped onto Astryx badge variants. */
const VARIANT: Record<string, Variant> = { gray: "neutral", teal: "teal", red: "red", blue: "blue", orange: "orange", cyan: "cyan", grape: "purple", green: "green" };
export const badgeVariant = (color?: string): Variant => (color && VARIANT[color]) || "neutral";

export const Dot = ({ colour }: { colour: string }) => <span className={s.dot} style={{ background: colour }} aria-hidden />;

/** Small caption above a value, e.g. OWNER. */
export const Caption = ({ children }: { children: ReactNode }) => <span className={s.label}>{children}</span>;

export const dateRange = (a: string, b: string, fmt: (d: string, withYear?: boolean) => string) => (a === b ? fmt(a, true) : `${fmt(a)} → ${fmt(b, true)}`);

export const Dim = ({ children }: { children: ReactNode }) => <Text size="sm" color="secondary">{children}</Text>;
