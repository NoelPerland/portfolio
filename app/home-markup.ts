const projects = [
  { name: "Anime Compass", image: "/anime-compass.png", width: 1440, height: 900, alt: "Anime Compass discovery homepage with a row of anime posters", summary: "Find anime by mood, keep a watchlist, and pick up at the next episode.", live: "https://anime-compass-nov15-lenovo.noel-perland.chatgpt.site/" },
  { name: "GamePulse", image: "/gamepulse.png", width: 1440, height: 900, alt: "GamePulse daily duel showing two games side by side", summary: "Play three daily gaming quizzes, revisit missed rounds, and keep a streak.", live: "https://gamepulse-noel.vercel.app/", source: "https://github.com/NoelPerland/gamepulse", notes: "/work/gamepulse" },
  { name: "Minute to Action", image: "/minute-to-action.png", width: 1440, height: 900, alt: "Minute to Action homepage showing meeting notes beside an editable-output example", summary: "Turn meeting notes into actions and share a follow-up agenda for open work.", live: "https://minute-to-action.vercel.app/", source: "https://github.com/NoelPerland/minute-to-action", notes: "/work/minute-to-action" },
  { name: "Reply Desk", image: "/reply-desk.png", width: 1440, height: 900, alt: "Reply Desk landing page showing support triage and reply preview", summary: "Triage support requests, reuse your saved replies, and track what needs review.", live: "https://support-desk-ai-gules.vercel.app/", source: "https://github.com/NoelPerland/support-desk-ai", notes: "/work/reply-desk" },
  { name: "GameHub", image: "/game-hub.png", width: 1440, height: 900, alt: "Noel's Game Hub arcade landing page", summary: "Play original browser games, from quick arcade runs to strategy and survival.", live: "https://noelperland.github.io/noels-game-hub/", source: "https://github.com/NoelPerland/noels-game-hub", notes: "/work/game-hub" },
  { name: "Calorie Tracker", image: "/calorie-tracker.png", width: 1440, height: 900, alt: "Calorie Tracker nutrition and workout screens framed in two phones", summary: "Review barcode nutrition before logging a meal, reuse past meals, and track workouts.", live: "https://noelperland.github.io/calorie-tracker/", source: "https://github.com/NoelPerland/calorie-tracker", notes: "/work/calorie-tracker" },
] as const;

const icon = (path: string, className = "") =>
  `<svg class="${className}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;

const external = icon("M7 17 17 7M7 7h10v10");
const rocket = icon("M9 15 5 11l5-3 3-4c2-2 5-2 8-2 0 3 0 6-2 8l-4 3-3 5-3-3Zm0 0-3 3m1-4-3 2m4 2-2 3m10-15h.01M20 15v4m-2-2h4M4 3v4M2 5h4");
const mail = icon("M3 5h18v14H3zM3 6l9 7 9-7");
const code = icon("m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18");
const data = icon("M3 6c0-4 18-4 18 0s-18 4-18 0Zm0 0v12c0 4 18 4 18 0V6M3 12c0 4 18 4 18 0");
const spark = icon("M12 2c0 6 4 10 10 10-6 0-10 4-10 10 0-6-4-10-10-10 6 0 10-4 10-10Z");
const notebook = icon("M5 3h12l3 3v15H5zM8 9h8m-8 4h8m-8 4h5");

export const homeMarkup = `<a class="skip-link" href="#main-content">Skip to content</a>
<nav class="site-nav" aria-label="Main navigation"><div class="bar">
  <a class="brand" href="#top" aria-label="Noel Perland, back to top"><span class="brand-mark">NP</span><span>Noel Perland</span></a>
  <div class="nav-links"><a href="#work">Work</a><a href="#about">About</a><a href="#skills">Skills</a><a href="#contact">Contact</a></div>
  <div class="nav-actions"><button class="theme-toggle" type="button" aria-label="Switch to dark mode" title="Switch theme"><svg class="sun-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><svg class="moon-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true"><path d="M20 15.3A8 8 0 0 1 8.7 4a7 7 0 1 0 11.3 11.3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button><button class="orbit-toggle" type="button" aria-label="Launch into space" title="Launch into space" hidden>${rocket}</button></div>
</div></nav>
<main id="main-content" tabindex="-1">
<header class="hero" id="top"><div class="wrap"><div class="hero-grid"><div class="hero-main"><h1><span>Noel</span><span>Perland</span></h1><p class="hero-position">IT Consultant &amp; Full-Stack Developer</p></div><div class="hero-aside"><p class="hero-role">IT support experience. Software development skills.</p><p>My background spans enterprise IT support, web development and automation. I’m interested in IT operations, systems engineering and cybersecurity, alongside software development.</p><div class="hero-actions"><a href="#work">Explore the work ${icon("M5 5 19 19M9 19h10V9")}</a></div></div></div></div></header>
<section id="work" class="work-section" aria-labelledby="work-title"><div class="wrap"><div class="section-heading work-heading">
  <h2 id="work-title">Selected work.</h2>
</div>
  <div class="carousel-controls" role="group" aria-label="Browse projects" hidden>
    <button type="button" data-rotation aria-label="Pause slideshow" title="Pause slideshow" aria-controls="featured-work">${icon("M9 5v14m6-14v14", "pause-icon")}${icon("m8 5 12 7-12 7Z", "play-icon")}</button>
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
        <a class="project-live" href="${project.live}" target="_blank" rel="noreferrer">Live site ${external}</a>
        ${"source" in project ? `<a href="${project.source}" target="_blank" rel="noreferrer">GitHub ${external}</a>` : ""}
        ${"notes" in project ? `<a href="${project.notes}">Build notes ${notebook}</a>` : ""}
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
<div class="slide-indicators" role="group" aria-label="Choose a project" hidden>
  ${projects.map((project, index) => `<button type="button" aria-label="Show ${project.name}" title="${project.name}" aria-controls="featured-work"${index === 0 ? ' aria-current="true"' : ""}></button>`).join("")}
</div>
</div></section>
<section id="about" class="portfolio-about" aria-labelledby="about-title"><div class="wrap about"><div class="about-copy"><h2 id="about-title">What I like to work on</h2><p>I love building apps from scratch and figuring out how all the pieces fit together. I’m a quick learner, and I have the most fun trying a new framework or getting hands-on with AI and agents. That curiosity extends to hardware, IT operations and cybersecurity. I like learning how systems are kept reliable and secure.</p><div class="about-actions"><a href="mailto:noel.perland@gmail.com">Get in touch ${mail}</a><a href="https://www.linkedin.com/in/noel-perland/" target="_blank" rel="noreferrer">LinkedIn ${external}</a></div></div><div class="about-photo"><img src="/noel-portrait.webp" srcset="/noel-portrait-400.webp 400w, /noel-portrait.webp 800w" sizes="(max-width: 800px) 360px, 440px" width="800" height="800" decoding="async" alt="Noel Perland portrait in an autumn park" loading="lazy"></div></div></section>
<section id="xp" class="experience-section" aria-labelledby="experience-title"><div class="wrap"><div class="section-heading"><h2 id="experience-title">Experience & education</h2></div><div class="experience-list"><div class="experience-row"><span>2025–2026</span><h3>Full-stack / AI Architect Intern</h3><p>Eyevinn Technology</p></div><div class="experience-row"><span>2023–2024</span><h3>Frontend Developer Intern</h3><p>Red Capes</p></div><div class="experience-row"><span>2019–present</span><h3>IT Consultant</h3><p>Randstad</p></div><div class="experience-row"><span>2022–2026</span><h3>Full-stack studies</h3><p>Chas Academy / Nackademin</p></div></div></div></section>
<section id="skills" class="skills-section" aria-labelledby="skills-title"><div class="wrap"><div class="section-heading"><h2 id="skills-title">Skills</h2></div><div class="skill-list">
<article class="skill-row"><h3>${code} Frontend</h3><div><p class="skill-tools">React · Next.js · TypeScript · Tailwind CSS · accessibility</p><p>I build responsive booking, analytics, and mobile logging flows for keyboard and touch.</p><a class="skill-proof" href="/work/calorie-tracker">Inside Calorie Tracker ${external}</a></div></article>
<article class="skill-row"><h3>${data} Backend</h3><div><p class="skill-tools">Node.js · PostgreSQL · MongoDB · Supabase · Docker · Kubernetes</p><p>I build dependable data and APIs for booking, private records, and game analytics.</p><a class="skill-proof" href="/work/gamepulse">Inside GamePulse ${external}</a></div></article>
<article class="skill-row"><h3>${data} IT Operations</h3><div><p class="skill-tools">Enterprise IT support · Troubleshooting · User support</p><p>As an IT consultant at Randstad, I’ve supported users in enterprise environments and helped troubleshoot day-to-day IT issues so people could get back to work.</p></div></article>
<article class="skill-row"><h3>${spark} AI</h3><div><p class="skill-tools">Codex · AI QA · MCP · structured output · validation</p><p>I build AI features with clear outputs, reviewable results, and practical quality checks.</p><a class="skill-proof" href="/work/minute-to-action">Inside Minute to Action ${external}</a></div></article>
</div></div></section>
</main>
<footer id="contact"><div class="wrap"><div class="contact"><h2>Let's make<br>something work.</h2><a href="mailto:noel.perland@gmail.com">Get in touch ${mail}</a></div><div class="footer-bottom"><span>© 2026 Noel Perland</span><div><a href="https://github.com/NoelPerland" target="_blank" rel="noreferrer">GitHub ${external}</a><a href="https://www.linkedin.com/in/noel-perland/" target="_blank" rel="noreferrer">LinkedIn ${external}</a><a href="#top">Back to top ${icon("M12 19V5m-6 6 6-6 6 6")}</a></div></div></div></footer>`;
