import { HStack } from "@astryxdesign/core/HStack";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack } from "@astryxdesign/core/VStack";
import { RowList } from "@/components/ui";

export default function Loading() {
  return (
    <VStack gap={5} role="status" aria-label="Loading system health">
      <HStack justify="between"><VStack gap={1}><Skeleton width={60} height={12} /><Skeleton width={180} height={30} /></VStack><Skeleton width={150} height={36} /></HStack>
      <Skeleton height={64} />
      <RowList>{[0, 1, 2, 3, 4].map((i) => <HStack key={i} padding={3} gap={3}><Skeleton width={34} height={34} radius="rounded" index={i} /><VStack gap={1}><Skeleton width={140} height={12} index={i} /><Skeleton width={260} height={10} index={i} /></VStack></HStack>)}</RowList>
    </VStack>
  );
}
