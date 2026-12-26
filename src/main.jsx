import React, { useEffect, useMemo, useRef } from "react";
import { createRoot } from "react-dom/client";
import { pages } from "./pageContent";
import "./index.css";

const projectLinks = {
  "gongcha-project":
    "https://www.behance.net/gallery/125676387/OrderCollectBeat-the-crowd-Redesigning-Gong-cha-app",
  "nhg-project": "nhg.html",
  "capitalview-project": "capitalview.html",
  "design-project": "nexus.html",
  "workshop-project": "workshop.html",
};

function loadScript(src) {
  const existingScript = document.querySelector(`script[src="${src}"]`);
  if (existingScript) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}

function loadStylesheet(href) {
  const existingStylesheet = document.querySelector(`link[href="${href}"]`);
  if (existingStylesheet) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.onload = resolve;
    link.onerror = reject;
    document.head.appendChild(link);
  });
}

function getPageKey() {
  const page = window.location.pathname.split("/").pop();

  if (page === "capitalview.html") return "capitalview";
  if (page === "nhg.html") return "nhg";
  if (page === "nexus.html") return "nexus";
  if (page === "workshop.html") return "workshop";

  return "home";
}

async function initPagePlugins(pageKey) {
  await loadScript("assets/scripts/aos.js");
  window.AOS?.init?.({ once: true });

  if (pageKey !== "home") {
    await loadStylesheet("assets/foonav.min.css");
    await loadScript("assets/scripts/foonav.min.js");
    document.querySelectorAll(".fon-nav").forEach((element) => element.remove());
    window.FooNav?.init?.({
      classes: "fon-full-height fon-rounded",
      items: { container: "body", exclude: ".project-title-bottom" },
      position: "fon-top-right",
      theme: "fon-light",
    });
  }
}

function ButterflyCursor() {
  const cursorRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const enabled = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const move = (event) => {
      if (!enabled.matches || event.pointerType !== "mouse") return;
      const overTextInput = event.target.closest('input, textarea, [contenteditable="true"]');
      document.documentElement.classList.toggle("butterfly-active", !overTextInput);
      cursor.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      cursor.style.visibility = overTextInput ? "hidden" : "visible";
    };
    const hide = () => {
      document.documentElement.classList.remove("butterfly-active");
      cursor.style.visibility = "hidden";
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    enabled.addEventListener("change", hide);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
      enabled.removeEventListener("change", hide);
      hide();
    };
  }, []);

  return <div ref={cursorRef} className="butterfly-cursor" aria-hidden="true">
    <svg viewBox="0 0 36 36" width="36" height="36" shapeRendering="crispEdges">
      <g className="butterfly-wing butterfly-wing-left">
        <path d="M5 6h7v3h3v3h3v9h-3v6h-3v3H6v-3H3v-6h3v-3H3v-3H1V9h4Z" fill="#583f78" />
        <path d="M5 9h6v3h3v3h3v4H8v-3H5V9Zm3 12h9v2h-3v4H7v-4h1Z" fill="#b98be0" />
        <path d="M7 11h3v3H7Zm3 12h3v2h-3Z" fill="#e9d1f6" />
      </g>
      <g className="butterfly-wing butterfly-wing-right">
        <path d="M31 6h-7v3h-3v3h-3v9h3v6h3v3h6v-3h3v-6h-3v-3h3v-3h2V9h-4Z" fill="#583f78" />
        <path d="M31 9h-6v3h-3v3h-3v4h9v-3h3V9Zm-3 12h-9v2h3v4h7v-4h-1Z" fill="#b98be0" />
        <path d="M29 11h-3v3h3Zm-3 12h-3v2h3Z" fill="#e9d1f6" />
      </g>
      <path d="M13 4h2v3h2v5h2V7h2V4h2v4h-2v4h-2v3h2v9h-2v4h-2v-4h-2v-9h2v-3h-2V8h-2Z" fill="#583f78" />
    </svg>
  </div>;
}

function App() {
  const pageKey = useMemo(getPageKey, []);
  const html = pages[pageKey] ?? pages.home;

  useEffect(() => {
    const handleClick = (event) => {
      const menuButton = event.target.closest(".navbar-toggler");
      if (menuButton) {
        const menu = document.getElementById(menuButton.getAttribute("aria-controls"));
        const isOpen = menuButton.getAttribute("aria-expanded") === "true";
        menuButton.setAttribute("aria-expanded", String(!isOpen));
        menu?.classList.toggle("show", !isOpen);
        return;
      }

      if (event.target.closest(".navbar-collapse a")) {
        document.querySelector(".navbar-collapse")?.classList.remove("show");
        document.querySelector(".navbar-toggler")?.setAttribute("aria-expanded", "false");
      }

      const anchor = event.target.closest('a[href^="#"]');
      if (anchor) {
        const target = document.querySelector(anchor.getAttribute("href"));
        if (target) {
          event.preventDefault();
          target.scrollIntoView({ behavior: "smooth" });
        }
      }

      const project = event.target.closest("[id]");
      if (project && projectLinks[project.id]) {
        if (project.id === "gongcha-project") {
          window.open(projectLinks[project.id], "_blank", "noopener,noreferrer");
        } else {
          window.location.href = projectLinks[project.id];
        }
      }
    };

    window.ondragstart = () => false;
    document.addEventListener("click", handleClick);
    initPagePlugins(pageKey).catch((error) => {
      console.error("Unable to initialize page plugins", error);
    });

    return () => {
      document.removeEventListener("click", handleClick);
      window.ondragstart = null;
    };
  }, [pageKey]);

  return <><div dangerouslySetInnerHTML={{ __html: html }} />{pageKey === "home" && <ButterflyCursor />}</>;
}

createRoot(document.getElementById("root")).render(<App />);
