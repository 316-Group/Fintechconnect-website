"use client";

import { useEffect, useRef, useState } from "react";

/** How far below the top of the window a section counts as "being read" (clears the sticky navbar). */
const READ_LINE = 120;

type NavItem = { id: string; label: string };

/**
 * A legal page's section menu: a sticky list on large screens, a "Jump to section" select on
 * small ones. Clicking an item scrolls the page to that section; the item for the section being
 * read is highlighted as the page scrolls.
 */
export default function LegalNav({ items, label }: { items: NavItem[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  const listRef = useRef<HTMLUListElement>(null);
  // While a clicked jump is scrolling, the highlight stays on the clicked item.
  const jumpingRef = useRef(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      if (jumpingRef.current) return;
      let current = items[0]?.id ?? "";
      for (const { id } of items) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= READ_LINE) current = id;
      }
      // At the very bottom, the last sections may never reach the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        const last = items[items.length - 1];
        const lastEl = last && document.getElementById(last.id);
        if (lastEl && lastEl.getBoundingClientRect().top < window.innerHeight) current = last.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  // Keep the highlighted item visible inside the menu when the menu itself scrolls.
  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    const box = list?.parentElement;
    if (!item || !box || box.scrollHeight <= box.clientHeight) return;
    const top = item.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top + item.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTo({ top: top - box.clientHeight / 2, behavior: "smooth" });
    }
  }, [active]);

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    setActive(id);
    jumpingRef.current = true;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    history.replaceState(null, "", `#${id}`);
    // Move keyboard focus to the section so Tab continues from there.
    el.focus({ preventScroll: true });
    const release = () => {
      jumpingRef.current = false;
      window.removeEventListener("scrollend", release);
    };
    window.addEventListener("scrollend", release);
    window.setTimeout(release, 1200);
  };

  return (
    <>
      {/* Small screens */}
      <label className="block lg:hidden">
        <span className="text-sm font-medium text-slate-500">Jump to section</span>
        <select
          value={active}
          onChange={(event) => jumpTo(event.target.value)}
          className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
        >
          {items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      {/* Large screens */}
      <nav aria-label={label} className="hidden lg:block">
        <h2 className="text-2xl font-medium text-slate-500">Legal</h2>
        <div className="mt-6 max-h-[calc(100vh-11rem)] overflow-y-auto pr-2 [scrollbar-width:thin]">
          <ul ref={listRef} className="space-y-1">
            {items.map((item) => {
              const isActive = item.id === active;
              return (
                <li key={item.id} data-id={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      jumpTo(item.id);
                    }}
                    className={`block border-l-2 py-1.5 pl-3 text-[13px] leading-snug transition-colors ${
                      isActive
                        ? "border-slate-900 font-medium text-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
}
