import type { ReactNode } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Badge } from "@astryxdesign/core/Badge";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { NIcon } from "./NIcon";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

export function LinkButton({ href, label, variant = "primary" }: { href: string; label: string; variant?: "primary" | "secondary" | "ghost" }) {
  return <Button href={href} label={label} variant={variant} />;
}

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href}>{children}</Link>;
}

const ICONS = { marketing: "Megaphone", events: "CalendarDays", reports: "ChartColumn", users: "Users", health: "HeartPulse" } as const;

export function ModuleCard({ href, title, text, icon, badge }: { href: string; title: string; text: string; icon: keyof typeof ICONS; badge?: string }) {
  return (
    <ClickableCard href={href} label={title} padding={5} elevation="low">
      <VStack gap={3}>
        <HStack justify="between">
          <NIcon name={ICONS[icon]} size="lg" color="accent" />
          {badge && <Badge label={badge} />}
        </HStack>
        <VStack gap={1}>
          <Heading level={3}>{title}</Heading>
          <Text color="secondary" size="sm">{text}</Text>
        </VStack>
        <HStack gap={1}>
          <Text size="sm" weight="medium" color="accent">Open</Text>
          <NIcon name="ArrowRight" size="sm" color="accent" />
        </HStack>
      </VStack>
    </ClickableCard>
  );
}

export function SettingsLink({ href }: { href: string }) {
  return <IconButton href={href} label="Email settings" tooltip="Email settings" icon={<NIcon name="Settings" />} />;
}
