import { Center } from "@astryxdesign/core/Center";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { LinkButton } from "@/components/Links";

export default function NotFound() {
  return (
    <Center minHeight="100dvh" padding={4}>
      <VStack gap={3} hAlign="center" maxWidth={420}>
        <Text type="display-1" color="accent">404</Text>
        <Heading level={2}>We can’t find that page</Heading>
        <Text color="secondary" justify="center" display="block">The link may be old or mistyped. Head back and pick up where you left off.</Text>
        <LinkButton href="/" label="Back to home" />
      </VStack>
    </Center>
  );
}
