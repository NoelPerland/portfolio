"use client";

import { useEffect } from "react";

export default function OriginalTheme() {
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
    const rotation = controls?.querySelector<HTMLButtonElement>("[data-rotation]");
    const projects = [...(gallery?.querySelectorAll<HTMLElement>(".work") ?? [])];
    const status = document.getElementById("project-status");
    if (!work || !gallery || !controls || !previous || !next || !rotation || !status || projects.length < 2) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const hover = window.matchMedia("(any-hover: hover)");
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let current = 0;
    let paused = false;
    let inView = false;
    let timer: number | undefined;
    let active = true;
    let animation: Animation | undefined;
    let touch: Touch | undefined;
    projects.slice(1).forEach(project => { project.hidden = true; });
    controls.hidden = false;

    const move = (direction: number, announce = false) => {
      animation?.cancel();
      projects[current].hidden = true;
      current = (current + direction + projects.length) % projects.length;
      const project = projects[current];
      project.hidden = false;
      if (!motion.matches) {
        animation = project.animate(
          [{ opacity: 0.25, transform: `translateX(${direction * 36}px)` }, { opacity: 1, transform: "none" }],
          { duration: 460, easing: "cubic-bezier(.22, 1, .36, 1)" },
        );
      }
      if (announce) status.textContent = project.querySelector("h3")?.textContent ?? "";
    };

    const schedule = () => {
      window.clearTimeout(timer);
      if (!active || paused || motion.matches || !inView || document.hidden || touch) return;
      if (hover.matches && work.matches(":hover")) return;
      if (work.contains(document.activeElement) && document.activeElement !== rotation) return;
      timer = window.setTimeout(() => {
        move(1);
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
      if (motion.matches) animation?.cancel();
      schedule();
    };
    const step = (direction: number) => {
      move(direction, true);
      schedule();
    };
    previous.addEventListener("click", () => step(-1), options);
    next.addEventListener("click", () => step(1), options);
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
          move(dx < 0 ? 1 : -1, true);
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
      animation?.cancel();
      projects.forEach(project => { project.hidden = false; });
      controls.hidden = true;
      status.textContent = "";
    };
  }, []);
  return null;
}
