"use client";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { VStack } from "@astryxdesign/core/VStack";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <VStack gap={3} hAlign="start">
      <Banner status="error" title="We couldn’t load this page" description="Something went wrong reading the data. Try again." collapsible={false} />
      <Button label="Try again" onClick={reset} />
    </VStack>
  );
}
