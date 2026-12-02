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
    const controls = document.querySelector<HTMLElement>(".carousel-controls");
    const previous = controls?.querySelector("button:first-child");
    const next = controls?.querySelector("button:last-child");
    const projects = [...document.querySelectorAll<HTMLElement>("#featured-work .work")];
    const status = document.getElementById("project-status");
    if (!controls || !previous || !next || !status || projects.length < 2) return;

    let current = 0;
    projects.slice(1).forEach(project => { project.hidden = true; });
    controls.hidden = false;

    const move = (direction: number) => {
      projects[current].hidden = true;
      current = (current + direction + projects.length) % projects.length;
      projects[current].hidden = false;
      status.textContent = projects[current].querySelector("h3")?.textContent ?? "";
    };
    const goBack = () => move(-1);
    const goForward = () => move(1);
    previous.addEventListener("click", goBack);
    next.addEventListener("click", goForward);
    return () => {
      previous.removeEventListener("click", goBack);
      next.removeEventListener("click", goForward);
      projects.forEach(project => { project.hidden = false; });
      controls.hidden = true;
      status.textContent = "";
    };
  }, []);
  return null;
}
