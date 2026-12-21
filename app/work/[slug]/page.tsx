import { notFound } from "next/navigation";
import type { Metadata } from "next";
import OriginalTheme from "../../original-theme";
import "../../exhibition.css";

const projects = {
  "nordlink": {
    title: "Nordlink",
    goal: "Help people in Sweden tell a local connection issue from a wider internet disruption.",
    demo: "Search for a provider, compare recent reports and run a quick connection check. Open Lab to replay a fictional packet loss incident in Uppsala.",
    architecture: "A standalone Next.js app serves both addresses. The portfolio proxies Nordlink pages and signs requests to submit reports. A single database stores reports from both sites.",
    decision: "A burst of community reports can suggest an outage. The dashboard keeps those signals separate from source data and from the fictional traffic in Lab.",
    evidence: "In Lab, acknowledge the Uppsala incident and play through recovery. Only the simulated timeline changes. The dashboard still shows the same public reports.",
    live: "/nordlink",
    code: "https://github.com/NoelPerland/nordlink",
  },
  "abyss-signal-lost": {
    title: "ABYSS — Signal Lost",
    goal: "Photograph your own wreck before it happens.",
    demo: "Use temporal sonar to see the same spot 24 hours earlier or 12 minutes ahead.",
    architecture: "Frame the wreck and take a photo. Your dive journal saves the shot as evidence.",
    decision: "I tied the escape route to the evidence in your journal. A single photo can change the way out.",
    evidence: "Play on a computer with a keyboard, a mouse and a browser that supports WebGL 2.",
    live: "https://abyss-signal-lost.vercel.app",
  },
  "bloomdrift": {
    title: "Bloomdrift",
    goal: "Grow a reef that feeds your jellyfish while you explore six ocean habitats.",
    demo: "Drag or use the arrow keys to gather six pearls. Plant a Filter in Reef, then add a Loom for eight pearls. Follow the shoal, pulse at the vent and collect five stars to hatch Nova. Choose your first mutation at 14 genes.",
    architecture: "Canvas layers a jellyfish animated in Blender over six painted habitats. The dive chart draws depth contours with seeded simplex noise. The build packs the artwork, simulation, controls and Web Audio into one offline HTML file.",
    decision: "Stingers fire automatically. You decide when to spend a Pulse on defense and when to use it at a vent to double production.",
    evidence: "Spend guardian opals on permanent upgrades in the Tide Vault. Beat the Solar Regent to carry your reef into Higher Tide. Classic survival keeps its own score in the same browser.",
    live: "/bloomdrift.html",
    code: "https://github.com/NoelPerland/portfolio/tree/master/bloom",
  },
  "anime-compass": {
    title: "Anime Compass",
    goal: "Help someone pick a show for tonight and remember where they stopped watching.",
    demo: "Choose Short & complete, open a title and save it. In My watchlist, change its status to Watching and update the episode count.",
    architecture: "The catalog combines search, genre filters and shortcuts for common choices. The watchlist pairs each saved title with a viewing status and episode count. Sorting by episodes left helps surface shows that are close to finished.",
    decision: "Browsing and tracking answer different questions. I kept discovery controls in the catalog and progress controls in the watchlist. A viewer can save something for later without marking it as started.",
    evidence: "Saving Cowboy Bebop put it in Plan to watch at zero of 26 episodes. Watchlist data lives in the browser. Use Backup & transfer before changing devices or clearing site data.",
    live: "https://anime-compass-nov15-lenovo.noel-perland.chatgpt.site/",
  },
  "calorie-tracker": {
    title: "Calorie Tracker",
    goal: "Keep meal logging and strength training close at hand on a phone.",
    demo: "Open the guest tracker, log a meal and check the daily total. Edit the portion and compare the result.",
    architecture: "React and TypeScript provide the mobile interface, built with Vite and hosted on GitHub Pages. Guest meals and workouts stay in browser storage. Supabase Auth, Postgres and Realtime support signed-in records across devices.",
    decision: "Guest and account data remain separate. Row-level policies restrict meals, workouts and body-weight records to their owner. Photo analysis runs server-side; ChatGPT logging uses the signed-in user's access token. Nutrition and training values stay editable.",
    evidence: "A guest can keep a meal log on one device. Clearing browser storage removes that history. Photo and barcode results need a portion check, so the app lets the user correct values before saving.",
    live: "https://noelperland.github.io/calorie-tracker/",
    code: "https://github.com/NoelPerland/calorie-tracker",
  },
  "studio-booking": {
    title: "Forma Studio",
    goal: "Make appointment booking clear, while keeping the schedule consistent when customers book at the same time.",
    demo: "Pick a service, compare open times and review the booking summary before confirming.",
    architecture: "Next.js and TypeScript provide the booking flow and server API. Supabase Postgres stores appointments. Guest capability cookies restrict customers to their own records; a signed staff session unlocks schedule management.",
    decision: "Availability is checked for the chosen service duration in Stockholm time. A database exclusion constraint prevents overlapping appointments for the same staff member across browsers. Public availability exposes busy times without contact details.",
    evidence: "Tests exercise simultaneous requests, customer isolation, cancellation and staff access. This is a fictional studio demo: no emails, payments or real appointments are sent.",
    live: "https://studio-booking-gules.vercel.app/",
    code: "https://github.com/NoelPerland/studio-booking",
  },
  "gamepulse": {
    title: "GamePulse",
    goal: "Give everyone the same five daily questions and a separate place to practice.",
    demo: "Pick the earlier Steam release in Daily Duel. Open the archive and try yesterday’s game, then return to today’s puzzle.",
    architecture: "Next.js resolves the puzzle date in UTC. A seeded draw selects each round from the catalog. Daily Duel compares releases, Frame Hunt uses images and Studio Call asks who made the game.",
    decision: "A date and a game mode identify a puzzle. Saving choices under that pair keeps yesterday’s answers separate from today’s, while a separate seed lets players practice.",
    evidence: "The date parser accepts today and the previous 30 days. Invalid or future dates fall back to today. Daily progress is browser-local. Release comparisons use Steam store dates, which can differ from a game’s original launch.",
    live: "https://gamepulse-noel.vercel.app/",
    code: "https://github.com/NoelPerland/gamepulse",
  },
  "reply-desk": {
    title: "Reply Desk",
    goal: "Turn a customer request into a reviewed reply and trackable next step.",
    demo: "Try a fictional customer request about a delayed order. Check the priority, edit the reply and export the ticket without sending an email.",
    architecture: "Next.js and TypeScript handle the workspace. Server routes validate bounded input and model output. Supabase stores editable tickets under row-level access rules; an HttpOnly cookie identifies guest work.",
    decision: "The draft, priority reasoning and next steps stay editable. A provider failure leaves the request available for retry. The user decides when a ticket is reviewed or done. The app never sends the reply.",
    evidence: "Guest records expire after 30 days. A separate cookie identifies each guest workspace. The database stores a hash of the guest token. Export Markdown to keep a copy beyond the guest window.",
    live: "https://support-desk-ai-gules.vercel.app/",
    code: "https://github.com/NoelPerland/support-desk-ai",
  },
  "minute-to-action": {
    title: "Minute to Action",
    goal: "Turn rough meeting notes into decisions, actions and unresolved questions.",
    demo: "Generate the sample plan. Find the privacy review, assign a reviewer and export Markdown to check your edit.",
    architecture: "Next.js and TypeScript provide the journal and action board. Server-side model output is validated before editable records reach Supabase.",
    decision: "The meeting mentions a privacy review without naming a reviewer. I ask the model to leave that owner unassigned and let the user correct the plan before exporting it. Only explicit dates drive overdue status.",
    evidence: "In the live guest demo, Maya and Leo received their tasks and the privacy review stayed unassigned. I added a reviewer and checked the downloaded Markdown for the edit. AI output still needs human review. Guest records expire after 30 days.",
    live: "https://minute-to-action.vercel.app/workspace?demo=1",
    code: "https://github.com/NoelPerland/minute-to-action",
  },
  "game-hub": {
    title: "Noel’s Game Hub",
    goal: "Make nine independently built games easy to discover and play.",
    demo: "Open Hearthline 3D from the launcher, then return and try Cube Attack. Each opens its own game build.",
    architecture: "A Vite launcher collects metadata, thumbnails, source links and release URLs. Each game has its own repository and GitHub Pages deployment.",
    decision: "Games retain their own saves and progression. Release builds use the Pages subfolder base so assets resolve. Browser checks exercise input and outcomes.",
    evidence: "The launcher lists nine games, each with a separate release. A working preview verifies discovery only. Input, saves and completion need checks in each game, especially when switching between touch and keyboard.",
    live: "https://noelperland.github.io/noels-game-hub/",
    code: "https://github.com/NoelPerland/noels-game-hub",
  },
} as const;

type Slug = keyof typeof projects;
export function generateStaticParams() { return Object.keys(projects).map(slug => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: Object.hasOwn(projects, slug) ? `${projects[slug as Slug].title} — Noel Perland` : "Project — Noel Perland" };
}
export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(Object.hasOwn(projects, slug))) notFound();
  const project = projects[slug as Slug];
  return <><OriginalTheme /><main className="original-portfolio case-study">
    <a className="back" href="/#work">← All work</a>
    <h1>{project.title}</h1><p className="lead">{project.goal}</p>
    <p className="case-demo"><strong>Try it yourself</strong>{project.demo}</p>
    <h2>How it works</h2><p>{project.architecture}</p>
    <h2>Engineering decisions</h2><p>{project.decision}</p>
    <h2>Evidence and limits</h2><p>{project.evidence}</p>
    <p className="case-links"><a href={project.live}>Open live project</a>{"code" in project && <a href={project.code}>Read source</a>}</p>
  </main></>;
}
