import Image from "next/image";
import { redirect } from "next/navigation";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { IconChartBar, IconFileSpreadsheet, IconMail } from "@tabler/icons-react";
import { getUser } from "@/lib/auth";
import { serverClient } from "@/lib/supabase";
import LoginForm from "./LoginForm";
import s from "./login.module.css";

const safe = (n?: string) => (n && n.startsWith("/") && !n.startsWith("//") && !n.includes("\\") ? n : "/");

async function signIn(form: FormData) {
  "use server";
  const { error } = await (await serverClient()).auth.signInWithPassword({
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  });
  const next = String(form.get("next") ?? "");
  redirect(error ? `/login?err=${encodeURIComponent("Incorrect email or password.")}${next ? `&next=${encodeURIComponent(next)}` : ""}` : safe(next));
}

const POINTS = [
  { icon: IconChartBar, title: "Yesterday at a glance", text: "Net sales, orders and locations, ready every morning." },
  { icon: IconMail, title: "Daily email", text: "The same numbers in your inbox, with the Excel attached." },
  { icon: IconFileSpreadsheet, title: "Every day on record", text: "Jump to any date and export it in one click." },
];

export const metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getUser()) redirect(safe(next));
  return (
    <div className={s.page}>
      <aside className={s.hero}>
        <span aria-hidden className={s.heroDot1} />
        <span aria-hidden className={s.heroDot2} />
        <Image src="/logo.png" alt="Love Boo" width={118} height={37} priority className={s.logoWhite} />
        <div className={s.heroInner}>
          <div>
            <h1 className={s.heroTitle}>Love Boo operations,<br />in one place.</h1>
            <p className={s.heroLead}>Sign in to see how the store is doing and manage the team’s access.</p>
          </div>
          <div className={s.points}>
            {POINTS.map(({ icon: Icon, title, text }) => (
              <div key={title} className={s.point}>
                <span className={s.pointIcon}><Icon size={18} /></span>
                <div><div className={s.pointTitle}>{title}</div><div className={s.pointText}>{text}</div></div>
              </div>
            ))}
          </div>
        </div>
        <span className={s.copy}>© Love Boo</span>
      </aside>

      <main className={s.formSide}>
        <div className={`${s.formWrap} page-in`}>
          <div className={s.mobileLogo}><Image src="/logo.png" alt="Love Boo" width={112} height={35} priority /></div>
          <Card padding={6} elevation="low">
            <VStack gap={5}>
              <VStack gap={1}>
                <Heading level={2}>Welcome back</Heading>
                <Text color="secondary" size="sm">Sign in to the ops portal.</Text>
              </VStack>
              <LoginForm action={signIn} next={next ?? ""} />
            </VStack>
          </Card>
          <Text color="secondary" size="xsm" justify="center" display="block">Trouble signing in? Ask an admin to reset your password.</Text>
        </div>
      </main>
    </div>
  );
}
