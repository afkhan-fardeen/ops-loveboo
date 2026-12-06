"use client";
import type { ComponentProps } from "react";
import { Icon } from "@astryxdesign/core/Icon";
import { ArrowLeft, ArrowRight, CalendarDays, ChartColumn, CircleAlert, CircleCheck, CircleX, File, FileText, Folder, HeartPulse, Inbox, Link2, MailPlus, Megaphone, Presentation, Send, Settings, ShieldCheck, Table2, UserX, Users, Video } from "lucide-react";

const ICONS = { ArrowLeft, ArrowRight, CalendarDays, ChartColumn, CircleAlert, CircleCheck, CircleX, File, FileText, Folder, HeartPulse, Inbox, Link2, MailPlus, Megaphone, Presentation, Send, Settings, ShieldCheck, Table2, UserX, Users, Video };
export type IconName = keyof typeof ICONS;

/** Icon by name. Server pages can't hand a component to a client component, so they pass the name as a string. */
export function NIcon({ name, ...rest }: { name: IconName } & Omit<ComponentProps<typeof Icon>, "icon">) {
  return <Icon icon={ICONS[name]} {...rest} />;
}
