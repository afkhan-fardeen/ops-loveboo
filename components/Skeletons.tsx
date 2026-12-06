import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack } from "@astryxdesign/core/VStack";

/** The body of the daily report while its data loads: the summary card and the orders table. */
export function BodySkeleton() {
  return (
    <VStack gap={4} role="status" aria-label="Loading report">
      <Card padding={5}>
        <VStack gap={3}>
          <Skeleton width={240} height={18} />
          {[0, 1, 2, 3].map((i) => <HStack key={i} justify="between"><Skeleton width={110} height={14} index={i} /><Skeleton width={80} height={14} index={i} /></HStack>)}
        </VStack>
      </Card>
      <Card padding={4}><VStack gap={3}>{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} height={22} index={i} />)}</VStack></Card>
    </VStack>
  );
}

export function PageSkeleton() {
  return (
    <VStack gap={4}>
      <HStack justify="between"><VStack gap={1}><Skeleton width={90} height={12} /><Skeleton width={220} height={30} /></VStack><Skeleton width={260} height={34} /></HStack>
      <BodySkeleton />
    </VStack>
  );
}
