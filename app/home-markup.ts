const projects = [
  { name: "Nordlink", image: "/nordlink.png", width: 1440, height: 900, alt: "Nordlink dashboard with outage reports, Swedish network statistics and a map of Sweden", summary: "Check internet disruptions in Sweden, test your connection and replay a fiber incident in Lab.", live: "/nordlink", source: "https://github.com/NoelPerland/nordlink", notes: "/work/nordlink" },
  { name: "ABYSS — Signal Lost", image: "/abyss.png", width: 1600, height: 900, alt: "A whale swims above a yellow submarine on the ABYSS title screen", summary: "Photograph your own wreck before it happens.", live: "https://abyss-signal-lost.vercel.app", notes: "/work/abyss-signal-lost" },
  { name: "Bloomdrift", image: "/bloomdrift.png", width: 1440, height: 900, alt: "A glowing pink jellyfish swims through shafts of light above a reef", summary: "Build a living reef, evolve your jellyfish and break the shields of three ocean guardians.", live: "/bloomdrift.html", source: "https://github.com/NoelPerland/portfolio/tree/master/bloom", notes: "/work/bloomdrift" },
  { name: "Anime Compass", image: "/anime-compass.png", width: 1440, height: 900, alt: "Anime Compass discovery homepage with a row of anime posters", summary: "Find anime by mood, keep a watchlist, and pick up at the next episode.", live: "https://anime-compass-nov15-lenovo.noel-perland.chatgpt.site/", notes: "/work/anime-compass" },
  { name: "GamePulse", image: "/gamepulse.png", width: 1440, height: 900, alt: "GamePulse daily duel showing two games side by side", summary: "Play three daily gaming quizzes, revisit missed rounds, and keep a streak.", live: "https://gamepulse-noel.vercel.app/", source: "https://github.com/NoelPerland/gamepulse", notes: "/work/gamepulse" },
  { name: "Minute to Action", image: "/minute-to-action.png", width: 1440, height: 900, alt: "Minute to Action homepage showing meeting notes beside an editable-output example", summary: "Try a one-minute demo: turn sample notes into a plan, edit an action and export the handoff.", live: "https://minute-to-action.vercel.app/workspace?demo=1", source: "https://github.com/NoelPerland/minute-to-action", notes: "/work/minute-to-action" },
  { name: "Reply Desk", image: "/reply-desk.png", width: 1440, height: 900, alt: "Reply Desk landing page showing support triage and reply preview", summary: "Triage support requests, reuse your saved replies, and track what needs review.", live: "https://support-desk-ai-gules.vercel.app/", source: "https://github.com/NoelPerland/support-desk-ai", notes: "/work/reply-desk" },
  { name: "GameHub", image: "/game-hub.png", width: 1440, height: 900, alt: "Noel's Game Hub arcade landing page", summary: "Play original browser games, from quick arcade runs to strategy and survival.", live: "https://noelperland.github.io/noels-game-hub/", source: "https://github.com/NoelPerland/noels-game-hub", notes: "/work/game-hub" },
  { name: "Calorie Tracker", image: "/calorie-tracker.png", width: 1440, height: 900, alt: "Calorie Tracker nutrition and workout screens framed in two phones", summary: "Review barcode nutrition before logging a meal, reuse past meals, and track workouts.", live: "https://noelperland.github.io/calorie-tracker/", source: "https://github.com/NoelPerland/calorie-tracker", notes: "/work/calorie-tracker" },
] as const;


const icon = (path: string, className = "") =>
  `<svg class="${className}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;

const external = icon("M7 17 17 7M7 7h10v10");
const rocket = icon("M9 15 5 11l5-3 3-4c2-2 5-2 8-2 0 3 0 6-2 8l-4 3-3 5-3-3Zm0 0-3 3m1-4-3 2m4 2-2 3m10-15h.01M20 15v4m-2-2h4M4 3v4M2 5h4");
const mail = icon("M3 5h18v14H3zM3 6l9 7 9-7");
const contacts = `<div class="about-actions"><a href="mailto:noel.perland@gmail.com" aria-label="Email Noel" title="Email Noel">${mail}</a><a href="https://www.linkedin.com/in/noel-perland/" aria-label="LinkedIn" title="LinkedIn" target="_blank" rel="noreferrer"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-linkedin" viewBox="0 0 16 16">
  <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z"/>
</svg></a><a href="https://github.com/NoelPerland" aria-label="GitHub" title="GitHub" target="_blank" rel="noreferrer"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-github" viewBox="0 0 16 16">
  <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"/>
</svg></a></div>`;

export const homeMarkup = `<a class="skip-link" href="#main-content">Skip to content</a>
<nav class="site-nav" aria-label="Main navigation"><div class="bar">
  <div class="nav-links"><a href="#work">Work</a><a href="#about">About</a><a href="#skills">Skills</a><a href="#contact">Contact</a></div>
  <div class="nav-actions"><button class="theme-toggle" type="button" aria-label="Switch to dark mode" title="Switch theme"><svg class="sun-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><svg class="moon-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M20 15.3A8 8 0 0 1 8.7 4a7 7 0 1 0 11.3 11.3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button><button class="orbit-toggle" type="button" aria-label="Launch into space" title="Launch into space" hidden>${rocket}</button></div>
</div></nav>
<main id="main-content" tabindex="-1">
<header class="hero" id="top"><div class="wrap"><div class="hero-grid"><div class="hero-main"><h1><span>Noel</span><span>Perland</span></h1><p class="hero-position">IT Consultant &amp; Full-Stack Developer</p></div><div class="hero-aside"><p class="hero-role">What I excel at</p><p>I break down technical problems into steps people can follow. When the internet goes down, the first thing you want to know is whether it’s just you. I built Nordlink so you can test your connection and compare it with outage reports in your area.</p><div class="hero-actions"><a href="#work">Explore the work</a></div></div></div></div></header>
<section id="work" class="work-section" aria-labelledby="work-title"><div class="wrap"><div class="section-heading work-heading">
  <h2 id="work-title">Selected work.</h2>
</div>
  <div class="carousel-controls" role="group" aria-label="Browse projects" hidden>
    <button type="button" data-previous aria-label="Previous project" aria-controls="featured-work">${icon("M19 12H5m7-7-7 7 7 7")}</button>
    <button type="button" data-next aria-label="Next project" aria-controls="featured-work">${icon("M5 12h14m-7-7 7 7-7 7")}</button>
  </div>
<p class="screen-reader-only" role="status" id="project-status"></p>
<div class="works" id="featured-work">
${projects.map((project, index) => {
  const fullImage = project.image.replace(".png", ".webp");
  const smallImage = project.image.replace(".png", "-640.webp");
  return `<article class="work" aria-labelledby="project-${index}">
    <div class="project-info">
      <div><h3 id="project-${index}">${project.name}</h3><p class="project-summary">${project.summary}</p></div>
      <div class="project-links">
        <a class="project-live" href="${project.live}" target="_blank" rel="noreferrer">Live site</a>
        ${"source" in project ? `<a href="${project.source}" target="_blank" rel="noreferrer">GitHub</a>` : ""}
        <a href="${project.notes}">Build notes</a>
      </div>
    </div>
    <div class="project-stage">
      <a class="project-preview-link" href="${project.live}" target="_blank" rel="noreferrer" aria-label="Open ${project.name} website">
        <img src="${fullImage}" srcset="${smallImage} 640w, ${fullImage} ${project.width}w" sizes="(max-width: 700px) calc(100vw - 48px), (max-width: 1080px) 90vw, 960px" width="${project.width}" height="${project.height}" alt="${project.alt}" decoding="async" loading="${index ? "lazy" : "eager"}">
      </a>
    </div>
  </article>`;
}).join("\n")}
</div>
<div class="slideshow-footer">
  <select class="project-picker" aria-label="Choose a project" aria-controls="featured-work">${projects.map(project => `<option>${project.name}</option>`).join("")}</select>
<div class="slide-indicators" role="group" aria-label="Choose a project" hidden>
  ${projects.map((project, index) => `<button type="button" aria-label="Show ${project.name}" title="${project.name}" aria-controls="featured-work"${index === 0 ? ' aria-current="true"' : ""}><span>${project.name}</span></button>`).join("")}
</div>
    <button type="button" data-rotation hidden aria-label="Pause slideshow" title="Pause slideshow" aria-controls="featured-work">${icon("M9 5v14m6-14v14", "pause-icon")}${icon("m8 5 12 7-12 7Z", "play-icon")}</button>
</div>
</div></section>
<section id="about" class="portfolio-about" aria-labelledby="about-title"><div class="wrap about"><div class="about-copy"><h2 id="about-title">What I like to work on</h2><p>I love building apps from scratch and figuring out how all the pieces fit together. I’m a quick learner, and I have the most fun trying a new framework or getting hands-on with AI and agents. That curiosity extends to hardware, IT operations and cybersecurity. I like learning how systems are kept reliable and secure.</p>${contacts}</div><div class="about-photo"><img src="/noel-portrait.webp" srcset="/noel-portrait-400.webp 400w, /noel-portrait.webp 800w" sizes="(max-width: 800px) 360px, 440px" width="800" height="800" decoding="async" alt="Noel Perland portrait in an autumn park" loading="lazy"></div></div></section>
<section id="xp" class="experience-section" aria-labelledby="experience-title"><div class="wrap"><div class="section-heading"><h2 id="experience-title">Experience & education</h2></div><div class="experience-list"><div class="experience-row"><span>2025–2026</span><h3>Full-stack / AI Architect Intern</h3><p>Eyevinn Technology</p></div><div class="experience-row"><span>2023–2024</span><h3>Frontend Developer Intern</h3><p>Red Capes</p></div><div class="experience-row"><span>2019–present</span><h3>IT Consultant</h3><p>Randstad</p></div><div class="experience-row"><span>2022–2026</span><h3>Full-stack studies</h3><p>Chas Academy / Nackademin</p></div></div></div></section>
<section id="skills" class="skills-section" aria-labelledby="skills-title"><div class="wrap"><div class="section-heading"><h2 id="skills-title">Skills</h2></div><div class="skill-list">
<article class="skill-row"><h3>Frontend</h3><div><ul class="skill-tools" role="list"><li>React</li><li>Next.js</li><li>TypeScript</li><li>Tailwind CSS</li><li>accessibility</li></ul><p>I built the meal log in Calorie Tracker for both touch and keyboard use.</p><a class="skill-proof" href="/work/calorie-tracker">Calorie Tracker ${external}</a></div></article>
<article class="skill-row"><h3>Backend</h3><div><ul class="skill-tools" role="list"><li>Node.js</li><li>PostgreSQL</li><li>MongoDB</li><li>Supabase</li><li>Docker</li><li>Kubernetes</li></ul><p>In GamePulse, I built the API behind the daily quizzes.</p><a class="skill-proof" href="/work/gamepulse">GamePulse ${external}</a></div></article>
<article class="skill-row"><h3>IT operations</h3><div><ul class="skill-tools" role="list"><li>Active Directory</li><li>Google Enterprise</li><li>Microsoft Azure</li><li>Microsoft 365</li><li>IT infrastructure</li></ul><p>I configured PC BIOS settings and enrolled Macs and Windows PCs during company rollouts.</p><a class="skill-proof" href="/nordlink">Explore Nordlink</a></div></article>
<article class="skill-row"><h3>AI tools</h3><div><ul class="skill-tools" role="list"><li>Codex</li><li>AI QA</li><li>MCP</li><li>RAG</li><li>structured output</li><li>validation</li></ul><p>In Minute to Action, people can review and edit AI-generated tasks before sharing them.</p><a class="skill-proof" href="/work/minute-to-action">Minute to Action ${external}</a></div></article>
</div></div></section>
</main>
<footer id="contact"><div class="wrap"><div class="contact"><h2>Get in touch</h2>
  <a href="mailto:noel.perland@gmail.com">noel.perland@gmail.com</a>
  <div class="contact-profiles">
    <a href="https://www.linkedin.com/in/noel-perland/" target="_blank" rel="noreferrer">LinkedIn ${external}</a>
    <a href="https://github.com/NoelPerland" target="_blank" rel="noreferrer">GitHub ${external}</a>
  </div></div><div class="footer-bottom"><span>© 2026 Noel Perland</span></div></div></footer>`;
