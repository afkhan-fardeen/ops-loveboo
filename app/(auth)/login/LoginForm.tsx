"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";

function SignInButton() {
  const { pending } = useFormStatus();
  return <Button type="submit" label="Sign in" variant="primary" size="lg" width="100%" isLoading={pending} />;
}

/** The server action does the sign-in; this only holds the field values (Astryx fields are controlled). */
export default function LoginForm({ action, next }: { action: (form: FormData) => void | Promise<void>; next: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  return (
    <form action={action}>
      <input type="hidden" name="next" value={next} />
      <VStack gap={3}>
        <TextInput label="Email" type="email" htmlName="email" value={email} onChange={setEmail} isRequired autoComplete="username" hasAutoFocus size="lg" />
        <TextInput label="Password" type="password" htmlName="password" value={password} onChange={setPassword} isRequired autoComplete="current-password" size="lg" />
        <SignInButton />
      </VStack>
    </form>
  );
}
