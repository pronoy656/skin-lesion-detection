"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

/**
 * Fades and lifts page content into view as it scrolls in.
 * Every section after the first (the hero has its own entrance) is tagged
 * automatically: its top-level blocks, then the cards of its lists in a stagger.
 * Content stays visible if JavaScript is off or the user prefers reduced motion.
 */
const BLOCKS = ".page-wrap > *:not([aria-hidden='true'])";
const ITEMS = "ol > li, ul.grid > li, dl > div, .reveal-group > *";

export function ScrollReveal() {
  const pathname = usePathname();

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const main = document.getElementById("main");
    if (!main) return;

    const sections = Array.from(main.querySelectorAll("section")).slice(1);
    const targets: HTMLElement[] = [];
    for (const section of sections) {
      section.querySelectorAll<HTMLElement>(BLOCKS).forEach((el) => {
        el.dataset.reveal = "";
        targets.push(el);
      });
      section.querySelectorAll<HTMLElement>(ITEMS).forEach((el) => {
        const siblings = el.parentElement ? Array.from(el.parentElement.children) : [];
        el.dataset.reveal = "item";
        el.style.setProperty("--reveal-delay", `${Math.min(siblings.indexOf(el), 6) * 70}ms`);
        targets.push(el);
      });
    }

    document.documentElement.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    targets.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      document.documentElement.classList.remove("reveal-ready");
      targets.forEach((el) => {
        delete el.dataset.reveal;
        el.classList.remove("is-in");
      });
    };
  }, [pathname]);

  return null;
}
