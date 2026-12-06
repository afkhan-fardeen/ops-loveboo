import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack } from "@astryxdesign/core/VStack";
import { KpiGrid } from "@/components/ui";
import { RowList } from "@/components/ui";

export default function Loading() {
  return (
    <VStack gap={5} role="status" aria-label="Loading users">
      <VStack gap={1}><Skeleton width={220} height={12} /><Skeleton width={110} height={30} /></VStack>
      <KpiGrid cols={3} colsSmall={3}>
        {[0, 1, 2].map((i) => <Card key={i} padding={4}><VStack gap={2}><Skeleton width={60} height={10} index={i} /><Skeleton width={40} height={26} index={i} /></VStack></Card>)}
      </KpiGrid>
      <HStack justify="between"><Skeleton width={260} height={36} /><Skeleton width={110} height={36} /></HStack>
      <RowList>
        {[0, 1, 2, 3].map((i) => (
          <HStack key={i} padding={3} gap={3}>
            <Skeleton width={36} height={36} radius="rounded" index={i} /><VStack gap={1}><Skeleton width={140} height={12} index={i} /><Skeleton width={190} height={10} index={i} /></VStack>
          </HStack>
        ))}
      </RowList>
    </VStack>
  );
}
