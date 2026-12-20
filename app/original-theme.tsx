"use client";

import { useEffect } from "react";

export default function OriginalTheme() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        entry.target.classList.add("soft-reveal");
      }
    });
    const sections = document.querySelectorAll(
      ".original-portfolio :is(.section-heading,.experience-row,.skill-row,.about-copy,.about-photo,.works,.contact)"
    );
    for (const section of sections) {
      if (section.getBoundingClientRect().top >= window.innerHeight) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const toggle = document.querySelector<HTMLButtonElement>(
      ".original-portfolio .theme-toggle",
    );
    const setTheme = (theme: "light" | "dark") => {
      document.documentElement.dataset.theme = theme;
      const label = `Switch to ${theme === "dark" ? "light" : "dark"} mode`;
      toggle?.setAttribute("aria-label", label);
      toggle?.setAttribute("title", label);
    };
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("portfolio2-theme") ?? localStorage.getItem("np-theme");
    } catch {
      // Fall back to the system preference when storage is unavailable.
    }
    let followsSystem = saved !== "dark" && saved !== "light";
    setTheme(saved === "dark" || saved === "light" ? saved : systemTheme.matches ? "dark" : "light");
    const onSystemTheme = () => {
      if (followsSystem) setTheme(systemTheme.matches ? "dark" : "light");
    };
    const changeTheme = () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      followsSystem = false;
      setTheme(next);
      try {
        localStorage.setItem("portfolio2-theme", next);
      } catch {
        // The explicit choice still works in this page without storage.
      }
    };
    systemTheme.addEventListener("change", onSystemTheme);
    toggle?.addEventListener("click", changeTheme);
    return () => {
      systemTheme.removeEventListener("change", onSystemTheme);
      toggle?.removeEventListener("click", changeTheme);
    };
  }, []);
  useEffect(() => {
    const work = document.getElementById("work");
    const gallery = document.getElementById("featured-work");
    const controls = work?.querySelector<HTMLElement>(".carousel-controls");
    const previous = controls?.querySelector("[data-previous]");
    const next = controls?.querySelector("[data-next]");
    const rotation = work?.querySelector<HTMLButtonElement>("[data-rotation]");
    const indicators = work?.querySelector<HTMLElement>(".slide-indicators");
    const picker = work?.querySelector<HTMLSelectElement>(".project-picker");
    const dots = [...(indicators?.querySelectorAll("button") ?? [])];
    const projects = [...(gallery?.querySelectorAll<HTMLElement>(".work") ?? [])];
    const status = document.getElementById("project-status");
    if (!work || !gallery || !controls || !previous || !next || !rotation || !indicators || !picker || !status || projects.length < 2) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia("(any-hover: hover)");
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let current = 0;
    let paused = false;
    let inView = false;
    let timer: number | undefined;
    let active = true;
    let settleSlide: (() => void) | undefined;
    let touch: Touch | undefined;
    projects.slice(1).forEach(project => { project.hidden = true; });
    picker.selectedIndex = current;
    controls.hidden = false;
    indicators.hidden = false;

    const move = (target: number, direction: number, announce = false) => {
      if (target === current) return;
      settleSlide?.();
      const outgoing = projects[current];
      const incoming = projects[target];
      dots[current]?.removeAttribute("aria-current");
      current = target;
      picker.selectedIndex = current;
      dots[current]?.setAttribute("aria-current", "true");
      incoming.hidden = false;

      if (motion.matches) {
        outgoing.hidden = true;
      } else {
        outgoing.inert = true;
        const timing = { duration: 430, easing: "cubic-bezier(.33, .85, .3, 1)" };
        const exit = outgoing.animate(
          [{ opacity: 1 }, { opacity: 0, transform: `translateX(${-direction * 12}px)` }],
          timing,
        );
        const enter = incoming.animate(
          [{ opacity: 0, transform: `translateX(${direction * 16}px)` }, { opacity: 1, transform: "translateX(0)" }],
          timing,
        );
        settleSlide = () => {
          outgoing.hidden = true;
          outgoing.inert = false;
          exit.cancel();
          enter.cancel();
          settleSlide = undefined;
        };
        enter.onfinish = settleSlide;
      }

      if (announce) status.textContent = incoming.querySelector("h3")?.textContent ?? "";
    };

    const advance = (direction: number, announce = false) => {
      move((current + direction + projects.length) % projects.length, direction, announce);
    };

    const schedule = () => {
      window.clearTimeout(timer);
      if (!active || paused || motion.matches || !inView || document.hidden || touch) return;
      if (hover.matches && work.matches(":hover")) return;
      if (work.contains(document.activeElement) && document.activeElement !== rotation) return;
      timer = window.setTimeout(() => {
        if (!document.documentElement.classList.contains("orbit-active")) advance(1);
        schedule();
      }, 7000);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      schedule();
    });
    observer.observe(gallery);

    const syncRotation = () => {
      const label = paused ? "Play slideshow" : "Pause slideshow";
      rotation.setAttribute("aria-label", label);
      rotation.title = label;
      rotation.toggleAttribute("data-paused", paused);
      rotation.hidden = motion.matches;
      if (motion.matches) settleSlide?.();
      schedule();
    };
    const step = (direction: number) => {
      advance(direction, true);
      schedule();
    };
    previous.addEventListener("click", () => step(-1), options);
    next.addEventListener("click", () => step(1), options);
    picker.addEventListener("change", () => {
      move(picker.selectedIndex, picker.selectedIndex > current ? 1 : -1, true);
      schedule();
    }, options);
    indicators.addEventListener("keydown", event => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
      dots[current].focus({ preventScroll: true });
    }, options);
    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        move(index, index > current ? 1 : -1, true);
        schedule();
      }, options);
    });
    rotation.addEventListener("click", () => {
      paused = !paused;
      syncRotation();
    }, options);
    work.addEventListener("pointerenter", schedule, options);
    work.addEventListener("pointerleave", schedule, options);
    work.addEventListener("focusin", schedule, options);
    work.addEventListener("focusout", () => queueMicrotask(schedule), options);
    document.addEventListener("visibilitychange", schedule, options);
    motion.addEventListener("change", syncRotation, options);

    gallery.addEventListener("touchstart", event => {
      touch = event.touches.length === 1 ? event.touches[0] : undefined;
      schedule();
    }, { ...options, passive: true });
    gallery.addEventListener("touchend", event => {
      const end = event.changedTouches[0];
      if (touch && end) {
        const dx = end.clientX - touch.clientX;
        const dy = end.clientY - touch.clientY;
        if (Math.abs(dx) >= 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (event.cancelable) event.preventDefault();
          advance(dx < 0 ? 1 : -1, true);
        }
      }
      touch = undefined;
      schedule();
    }, { ...options, passive: false });
    gallery.addEventListener("touchcancel", () => {
      touch = undefined;
      schedule();
    }, options);
    syncRotation();

    return () => {
      active = false;
      listeners.abort();
      observer.disconnect();
      window.clearTimeout(timer);
      settleSlide?.();
      projects.forEach(project => { project.hidden = false; });
      dots[current]?.removeAttribute("aria-current");
      dots[0]?.setAttribute("aria-current", "true");
      controls.hidden = true;
      indicators.hidden = true;
      rotation.hidden = true;
      status.textContent = "";
    };
  }, []);
  useEffect(() => {
    const page = document.querySelector<HTMLElement>(".original-portfolio");
    const launch = page?.querySelector<HTMLButtonElement>(".orbit-toggle");
    const scene = document.getElementById("orbit-scene");
    const status = document.getElementById("orbit-status");
    if (!page || !launch || !scene || !status) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let launchScroll: number | undefined;
    const finish = () => {
      window.clearTimeout(timer);
      timer = undefined;
      page.classList.remove("in-orbit");
      page.style.removeProperty("--orbit-origin");
      if (launchScroll !== undefined) window.scrollTo({ top: launchScroll, behavior: "instant" });
      launchScroll = undefined;
      document.documentElement.classList.remove("orbit-active");
      scene.hidden = true;
      status.textContent = "";
      launch.removeAttribute("aria-disabled");
    };
    const fly = () => {
      if (timer !== undefined) return;
      status.textContent = "";
      if (motion.matches) {
        status.textContent = "Back on Earth.";
        timer = window.setTimeout(finish, 1000);
        return;
      }
      launchScroll = window.scrollY;
      page.style.setProperty("--orbit-origin", `${window.innerHeight / 2 - page.getBoundingClientRect().top}px`);
      document.documentElement.classList.add("orbit-active");
      page.classList.add("in-orbit");
      scene.hidden = false;
      launch.setAttribute("aria-disabled", "true");
      timer = window.setTimeout(finish, 3200);
    };

    launch.hidden = false;
    launch.addEventListener("click", fly);
    motion.addEventListener("change", finish);
    return () => {
      launch.removeEventListener("click", fly);
      motion.removeEventListener("change", finish);
      finish();
      launch.hidden = true;
      status.textContent = "";
    };
  }, []);
  return null;
}
