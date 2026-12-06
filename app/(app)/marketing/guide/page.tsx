import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { Table, TableBody, TableCell, TableRow } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { Caption } from "@/components/marketing/ui";
import { CardGrid, PageIntro } from "@/components/ui";
import { requireModule } from "@/lib/auth";
import g from "./guide.module.css";

export const metadata = { title: "Marketing · Guide" };

// Server page: Astryx parts are imported by their own names (TableRow, TableCell…), never as dotted members.

const START: { title: string; who: string; steps: string[] }[] = [
  { title: "I want to see what’s on", who: "Everyone", steps: ["Open What’s on for campaigns running now and coming up, and what is due this week.", "Open Calendar and click anything for the details, the owner and the Drive links.", "Use the filters (campaign, type, status, owner, market) to see only what matters to you."] },
  { title: "I plan and update the work", who: "People who can edit", steps: ["Press New campaign, then add a New deliverable for each banner, post or email.", "Change a status in one click as the work moves (click the status badge).", "On the Calendar, click a day to add something, or drag things to reschedule."] },
  { title: "I look after the team", who: "Admins", steps: ["Open the Team tab and press Add member: name, email, a generated password.", "Choose what each person can do in Marketing: no access, can view, or can view and edit.", "Share the sign-in details privately. Use Users to disable someone or give Reports or Events access."] },
];
const VIEWS: [string, string][] = [
  ["Month", "The big picture of a month: campaign bands with deliverable chips."],
  ["Week", "One busy week with room to read everything."],
  ["Agenda", "A plain list by date. Good on a phone."],
  ["Timeline", "Campaigns as bars across 3 or 12 months, with deliverables as markers. Best for seeing overlaps."],
  ["Board", "Cards in columns by status: who is at what stage."],
  ["Year", "The whole year at a glance: where campaigns cluster."],
];
const ACTIONS: [string, string][] = [
  ["Click an empty day", "Add a deliverable (due or going live that day) or a campaign starting that day."],
  ["Drag across several days", "Create a campaign for those dates."],
  ["Drag a campaign or deliverable", "Reschedule it to another day."],
  ["Drag a campaign’s edge", "Change when it ends."],
  ["Drag a Board card", "Change its status."],
  ["Click a status badge", "Change the status from a menu, anywhere you see it."],
];
const STATUSES: [string, string][] = [
  ["To do", "Not started."], ["In progress", "Being made."], ["In review", "Made, waiting for feedback or approval."],
  ["Ready", "Approved, waiting for its go-live date."], ["Live", "Published."], ["Done", "Finished and wrapped up."],
];
const SCREENS: [string, string][] = [
  ["What’s on", "Campaigns happening now and coming up with countdowns, and work that is overdue, due this week or going live this week."],
  ["Calendar", "The planning workspace in six views, with filters, search and colour options."],
  ["Emails", "The email plan: every send on its date (for example each Sunday and Thursday) with its theme, the products to push and the copy."],
  ["My tasks", "Your open deliverables, soonest first. Switch to everyone’s, or include finished ones."],
  ["Campaign page", "The brief, dates, markets, offer, links, progress, and all deliverables grouped by type."],
  ["Team (admins)", "Add people and choose what each can do in Marketing."],
];
const FAQ: [string, string][] = [
  ["I can’t see Marketing in the menu.", "An admin needs to give you access. Ask them to open Marketing → Team and set you to “Can view” or “Can view and edit”."],
  ["I can see Marketing but can’t add or change anything.", "You have view access. Ask an admin for “Can view and edit”."],
  ["A Drive link asks me to request access.", "Google Drive decides who can open a file, not the portal. Ask the file’s owner to share it with “Anyone at Love Boo with the link”, or with you."],
  ["I dragged something to the wrong day.", "Drag it back, or open it and change the date. Nothing is lost."],
  ["It won’t let me move a deliverable.", "A deliverable can’t go live before it is due. Change its due date first, or move the go-live day later."],
  ["I deleted a campaign by mistake.", "There is no undo, and deleting a campaign also deletes its deliverables. To drop a campaign but keep the record, set its status to Cancelled instead: it stays on the calendar, struck through."],
  ["Why is something marked overdue?", "Its due date has passed and it is still To do, In progress or In review. Move it to Ready, Live or Done and the red goes away."],
  ["The date looks a day off.", "Dates are plain calendar dates, with no time of day. “Today”, overdue and countdowns follow Bahrain time."],
  ["The page says it couldn’t load.", "Refresh once. If it keeps happening, tell an admin what you were opening."],
];

const H = ({ id, children }: { id: string; children: React.ReactNode }) => <div id={id} className={g.anchor}><Heading level={2}>{children}</Heading></div>;
const Grid = ({ rows, w = 190 }: { rows: [string, string][]; w?: number }) => (
  <Card padding={0}>
    <Table>
      <TableBody>{rows.map(([a, b]) => <TableRow key={a}><TableCell><div style={{ width: w }}><Text size="sm" weight="semibold">{a}</Text></div></TableCell><TableCell><Text size="sm">{b}</Text></TableCell></TableRow>)}</TableBody>
    </Table>
  </Card>
);

export default async function Guide() {
  await requireModule("marketing");
  return (
    <div className={g.wrap}>
      <PageIntro title="Marketing guide">One place to see what is happening when, who owns it, when it is due, and where the files are.</PageIntro>
      <HStack gap={4} wrap="wrap">
        {[["start", "Start here"], ["portal", "The portal"], ["idea", "The idea"], ["calendar", "Calendar"], ["emails", "Emails"], ["statuses", "Statuses"], ["drive", "Drive links"], ["access", "Who can do what"], ["faq", "Questions"]].map(([id, l]) => <Link key={id} href={`#${id}`} size="sm">{l}</Link>)}
      </HStack>

      <H id="start">Start here</H>
      <CardGrid min={260}>
        {START.map((s) => (
          <Card key={s.title} padding={4}>
            <VStack gap={2}>
              <Caption>{s.who}</Caption>
              <Text weight="semibold">{s.title}</Text>
              <ul className={g.list}>{s.steps.map((t) => <li key={t}><Text size="sm">{t}</Text></li>)}</ul>
            </VStack>
          </Card>
        ))}
      </CardGrid>

      <H id="portal">The portal at a glance</H>
      <ul className={g.list}>
        <li><b>Sign in</b> at ops.loveboo.com with the email and password an admin gave you. The menu on the left (the tabs at the bottom on a phone) shows only the areas you can open.</li>
        <li><b>On your phone:</b> open ops.loveboo.com, then use your browser’s “Add to Home Screen” (Safari: Share → Add to Home Screen; Chrome: menu → Install app) to keep it like an app.</li>
        <li><b>Forgot your password?</b> Ask an admin to set a new one for you in Users.</li>
      </ul>

      <H id="idea">The idea in 30 seconds</H>
      <ul className={g.list}>
        <li>A <b>campaign or event</b> is the big thing with dates, for example <i>Black Friday, 24–30 Nov</i>. It shows on the calendar as a coloured band.</li>
        <li><b>Deliverables</b> are the jobs inside it: a banner, a social post, an email, an ad. Each has a <b>Due</b> date (when the work is needed), a <b>Goes live</b> date (when it is published), an owner, a status and its Drive links.</li>
        <li>Everyone sees the same plan, so nobody has to ask “what’s happening this week?”.</li>
      </ul>

      <H id="getting-started">Getting started (people who can edit)</H>
      <ol className={g.list}>
        <li>Press <b>New campaign</b> (top right). Give it a name, type, start and end dates, a colour, an owner, the markets, the offer or code, a short brief and the Drive folder link. Save.</li>
        <li>On the campaign page, press <b>New deliverable</b> for each banner, post or email. Set <i>Due</i> and <i>Goes live</i>, pick the owner, and add the Drive link to the file or folder.</li>
        <li><b>Update the status</b> as the work moves. Click the status badge anywhere to change it in one step.</li>
        <li>Check <b>What’s on</b> each morning: overdue work (red), due in the next 7 days, going live in the next 7 days.</li>
      </ol>

      <H id="screens">The screens</H>
      <Grid rows={SCREENS} />

      <H id="calendar">The calendar: six views</H>
      <Text size="sm" display="block">Switch with the buttons at the top right (a dropdown on a phone). It remembers your last view. <b>Colour by</b> lets you colour deliverables by campaign, type, status or owner.</Text>
      <Grid rows={VIEWS} w={120} />
      <Heading level={3}>Quick actions (people who can edit)</Heading>
      <Grid rows={ACTIONS} w={230} />

      <H id="emails">The email plan</H>
      <Text size="sm" display="block">Every promotional email on its send date, so we can plan ahead and everyone knows what is going out and which products to push.</Text>
      <ol className={g.list}>
        <li><b>Plan ahead</b> (people who can edit): choose the days you send (Sunday and Thursday are pre-ticked) and how far ahead, then press Add emails. Each send appears as an empty slot on its date.</li>
        <li>Press <b>Edit</b> on an email. Give it a <b>theme</b> (for example <i>Mums &amp; Babies</i>), then add the <b>products to push</b> (name, a link to the product, and a note if useful), the <b>copy</b> or a link to the doc, the owner and the status.</li>
        <li>Everyone can see the plan. The <b>Products</b> tab shows each product and the dates it is planned, and flags a product planned twice within a week.</li>
      </ol>
      <Text size="sm" display="block">Email statuses: <b>To do</b> nothing ready yet, <b>In progress</b> copy or design being made, <b>In review</b>, <b>Ready</b> scheduled in Klaviyo, <b>Live</b> sending today, <b>Done</b> sent. Emails also show on the Calendar (and can be dragged to another send day). Anyone who should add products or copy needs <b>Can view and edit</b>.</Text>

      <H id="statuses">Statuses</H>
      <Grid rows={STATUSES} w={150} />
      <Text size="sm" color="secondary" display="block">A deliverable is <b>overdue</b> when its due date has passed and it is still To do, In progress or In review. Ready, Live and Done are never overdue.</Text>

      <H id="drive">Drive links</H>
      <ul className={g.list}>
        <li>Paste the link to the file or folder and give it a clear label, for example <i>Banners, final</i> or <i>Reel brief</i>. It shows as a chip (Drive folder, Google Doc, Sheet, Slides, Canva, Figma…).</li>
        <li>The portal only stores the link. <b>Google Drive decides who can open it</b>, so set the folder to “Anyone at Love Boo with the link”, or teammates will see Google’s request-access page.</li>
        <li>Tip: keep one Drive folder per campaign and put that folder on the campaign itself.</li>
      </ul>

      <H id="markets">Markets</H>
      <Text size="sm" display="block">Add the countries or regions a campaign runs in as tags. Pick from the suggestions or type any country and press Enter. Use the <i>Market</i> filter on the calendar to see one market at a time.</Text>

      <H id="access">Who can do what</H>
      <ul className={g.list}>
        <li><b>Can view:</b> sees everything in Marketing.</li>
        <li><b>Can view and edit:</b> can also add and change campaigns and deliverables.</li>
        <li><b>Admins</b> always can edit. An admin chooses each person’s access in the <b>Team</b> tab (or in Users).</li>
      </ul>

      <H id="tips">Tips</H>
      <ul className={g.list}>
        <li>Add one-day moments (Singles Day, Mother’s Day in a market) as the type <b>Key date</b>.</li>
        <li>Keep deliverable titles specific, for example “Homepage banner, desktop + mobile”, so they are easy to find with the search box.</li>
        <li>Set the <b>owner</b> on everything: it is what makes <b>My tasks</b> useful.</li>
      </ul>

      <H id="faq">Questions people ask</H>
      <VStack gap={2}>
        {FAQ.map(([q, a]) => (
          <Card key={q} padding={3}>
            <Text size="sm" weight="semibold" display="block">{q}</Text>
            <Text size="sm" color="secondary" display="block">{a}</Text>
          </Card>
        ))}
      </VStack>

      <H id="later">Coming later</H>
      <Text size="sm" display="block">Reminders by email (a Monday summary, and a nudge the day before something is due), comments, and a campaign recap.</Text>
    </div>
  );
}
