import type { LucideIcon } from "lucide-react";
import { File, FileText, Folder, Link2, Presentation, Table2, Video } from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Text } from "@astryxdesign/core/Text";
import { describeLink, type Link } from "@/lib/mkt";

const ICON: Record<string, LucideIcon> = {
  drive_folder: Folder, drive_file: File, doc: FileText, sheet: Table2, slides: Presentation, form: FileText,
  canva: Link2, figma: Link2, dropbox: Folder, video: Video, link: Link2,
};

/** Links as small buttons (Drive folder, Google Doc, Canva...). They open in a new tab; Drive's own sharing decides who can open a file. */
export default function LinkChips({ links, empty = "No links yet." }: { links: Link[]; empty?: string }) {
  if (!links.length) return <Text size="sm" color="secondary">{empty}</Text>;
  return (
    <HStack gap={1.5} wrap="wrap">
      {links.map((l, i) => {
        const info = describeLink(l.url);
        return <Button key={`${l.url}-${i}`} href={l.url} target="_blank" rel="noopener noreferrer" variant="secondary" size="sm" label={l.label || info.label} icon={<Icon icon={ICON[info.kind] ?? Link2} size="sm" />} />;
      })}
    </HStack>
  );
}
