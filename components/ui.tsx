import type { ReactNode } from "react";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Icon } from "@astryxdesign/core/Icon";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Inbox } from "lucide-react";
import s from "./ui.module.css";

/** Page title with an optional line above it and actions on the right. */
export function PageHeader({ eyebrow, title, children }: { eyebrow?: string; title: string; children?: ReactNode }) {
  return (
    <div className={s.header}>
      <div className={s.headerText}>
        {eyebrow && <Text color="secondary" size="sm" display="block">{eyebrow}</Text>}
        <Heading level={1}>{title}</Heading>
      </div>
      {children && <HStack gap={2} wrap="wrap">{children}</HStack>}
    </div>
  );
}

/** A plain title + sentence for pages that don't need actions. */
export function PageIntro({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <VStack gap={1}>
      <Heading level={1}>{title}</Heading>
      {children && <Text color="secondary">{children}</Text>}
    </VStack>
  );
}

/** Responsive grid of cards: as many columns as fit, each at least `min` px wide. */
export function CardGrid({ children, min = 260 }: { children: ReactNode; min?: number }) {
  return <div className={s.cardGrid} style={{ ["--min" as string]: `${min}px` }}>{children}</div>;
}

/** A row of headline numbers. */
export function KpiGrid({ children, cols = 4, colsSmall = 2 }: { children: ReactNode; cols?: number; colsSmall?: number }) {
  return <div className={s.kpis} style={{ ["--cols" as string]: cols, ["--cols-sm" as string]: colsSmall }}>{children}</div>;
}

export function Kpi({ label, value, note, icon }: { label: string; value: string; note?: string; icon?: ReactNode }) {
  return (
    <Card padding={4}>
      <VStack gap={1}>
        <HStack justify="between" gap={2}>
          <Text type="label" color="secondary">{label}</Text>
          {icon}
        </HStack>
        <Text size="2xl" weight="semibold" hasTabularNumbers>{value}</Text>
        {note && <Text size="sm" color="secondary">{note}</Text>}
      </VStack>
    </Card>
  );
}

type Col<T> = { label: string; align?: "right"; hideBelow?: "sm" | "md"; render: (r: T) => ReactNode };

/** Table from rows and column renderers. Built from plain elements so server pages can use it. */
export function DataTable<T>({ cols, rows, rowKey }: { cols: Col<T>[]; rows: T[]; rowKey: (r: T) => string; minWidth?: number }) {
  const wrap = (c: Col<T>, node: ReactNode) => (c.align === "right" ? <div className={s.right}>{node}</div> : node);
  return (
    <Table hasHover>
      <TableHeader>
        <TableRow>
          {cols.map((c, i) => <TableHeaderCell key={i}>{wrap(c, c.label)}</TableHeaderCell>)}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r) => (
          <TableRow key={rowKey(r)}>
            {cols.map((c, i) => <TableCell key={i}>{wrap(c, c.render(r))}</TableCell>)}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

/** A titled card. `flush` removes the inner padding so a table can run edge to edge. */
export function Section({ title, subtitle, children, flush }: { title: string; subtitle?: string; children: ReactNode; flush?: boolean }) {
  return (
    <Card padding={0}>
      <div className={s.sectionHead}>
        <VStack gap={0.5}>
          <Heading level={3}>{title}</Heading>
          {subtitle && <Text size="sm" color="secondary">{subtitle}</Text>}
        </VStack>
      </div>
      <div className={flush ? s.tableWrap : s.sectionBody}>{children}</div>
    </Card>
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <Card padding={0}>
      <div className={s.empty}>
        <Icon icon={Inbox} size="lg" color="secondary" />
        <Heading level={3}>{title}</Heading>
        {children && <div className={s.emptyText}><Text color="secondary">{children}</Text></div>}
      </div>
    </Card>
  );
}

/** Bordered list of rows (people, checks, recent runs). */
export function RowList({ children }: { children: ReactNode }) {
  return <Card padding={0}><div className={s.rowList}>{children}</div></Card>;
}
