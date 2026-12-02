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
  return null;
}
