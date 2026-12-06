import { Card } from "@astryxdesign/core/Card";
import { HStack } from "@astryxdesign/core/HStack";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { VStack } from "@astryxdesign/core/VStack";

export default function Loading() {
  return (
    <VStack gap={5} maxWidth={720} role="status" aria-label="Loading settings">
      <VStack gap={1}><Skeleton width={140} height={30} /><Skeleton width={320} height={14} /></VStack>
      <Card padding={5}>
        <VStack gap={4}>
          <HStack justify="between"><Skeleton width={110} height={18} /><Skeleton width={130} height={30} /></HStack>
          {[0, 1].map((i) => <HStack key={i} gap={3}><Skeleton width={36} height={36} radius="rounded" index={i} /><VStack gap={1}><Skeleton width={120} height={12} index={i} /><Skeleton width={190} height={10} index={i} /></VStack></HStack>)}
          <Skeleton width={180} height={36} />
          <Skeleton width={200} height={20} /><Skeleton width={180} height={20} />
        </VStack>
      </Card>
    </VStack>
  );
}
