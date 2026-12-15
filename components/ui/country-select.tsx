"use client";

import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { COUNTRIES, findCountry } from "@/lib/countries";

type Option = { value: string; name: string; code?: string; aliases?: string[] };

type CountrySelectProps = {
  /** The stored value: a country name or code (either is recognised), or "" for none. */
  value: string;
  onChange: (value: string) => void;
  /** What onChange gives back: the country's name (default) or its ISO code, e.g. "GB". */
  valueKind?: "name" | "code";
  placeholder?: string;
  /** Extra choices listed before the countries, such as "European Union". */
  extraOptions?: string[];
  /** Values to leave out of the list, such as countries already added. */
  exclude?: string[];
  /** Classes for the closed field, so it matches the form's other inputs. */
  className?: string;
  /** An icon shown inside the field on the left. Add left padding in className to make room. */
  leadingIcon?: React.ReactNode;
  id?: string;
  "aria-label"?: string;
};

/** Normalises a stored value ("US", "USA", "United States") to the name shown in the list. */
const displayName = (value: string, extras: string[]) =>
  extras.find((extra) => extra.toLowerCase() === value.trim().toLowerCase()) ?? findCountry(value)?.name ?? value;

/**
 * A country dropdown with a search box: click (or press Enter/↓) to open, type to filter,
 * ↑/↓ to move, Enter to choose, Esc to close.
 */
export default function CountrySelect({
  value,
  onChange,
  valueKind = "name",
  placeholder = "Select country...",
  extraOptions = [],
  exclude = [],
  className = "",
  leadingIcon,
  id,
  "aria-label": ariaLabel,
}: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlight, setHighlight] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  const selectedName = value ? displayName(value, extraOptions) : "";

  const options = useMemo<Option[]>(() => {
    const hidden = new Set(exclude.map((item) => displayName(item, extraOptions).toLowerCase()));
    const all: Option[] = [
      ...extraOptions.map((name) => ({ value: name, name })),
      ...COUNTRIES.map((country) => ({
        value: valueKind === "code" ? country.code : country.name,
        name: country.name,
        code: country.code,
        aliases: country.aliases,
      })),
    ];
    return all.filter((option) => !hidden.has(option.name.toLowerCase()));
  }, [exclude, extraOptions, valueKind]);

  // Exact codes and short names ("UK", "USA", "UAE") come first, then names that start with the
  // search, then other matches.
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    const exact: Option[] = [];
    const starts: Option[] = [];
    const contains: Option[] = [];
    for (const option of options) {
      const name = option.name.toLowerCase();
      if (name === q || option.code?.toLowerCase() === q || option.aliases?.some((a) => a.toLowerCase() === q)) {
        exact.push(option);
      } else if (name.startsWith(q) || option.aliases?.some((a) => a.toLowerCase().startsWith(q))) {
        starts.push(option);
      } else if (name.includes(q) || option.aliases?.some((a) => a.toLowerCase().includes(q))) {
        contains.push(option);
      }
    }
    return [...exact, ...starts, ...contains];
  }, [options, query]);

  const openList = () => {
    setQuery("");
    setHighlight(Math.max(0, options.findIndex((option) => option.name === selectedName)));
    setOpen(true);
  };

  const close = (refocus = false) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  };

  const choose = (option: Option) => {
    onChange(option.value);
    close(true);
  };

  // Focus the search box on open, and close when clicking anywhere else.
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (!open) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${highlight}"]`)?.scrollIntoView({ block: "nearest" });
  }, [highlight, open]);

  const onSearchKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlight((index) => Math.min(index + 1, filtered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (filtered[highlight]) choose(filtered[highlight]);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close();
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel ? `${ariaLabel}: ${selectedName || "none selected"}` : undefined}
        onClick={() => (open ? close() : openList())}
        onKeyDown={(event) => {
          if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
            event.preventDefault();
            openList();
          }
        }}
        className={`relative flex items-center text-left pr-8 cursor-pointer ${className}`}
      >
        {leadingIcon}
        <span className={`block truncate ${selectedName ? "" : "text-slate-400"}`}>{selectedName || placeholder}</span>
        <ChevronDown
          aria-hidden
          className={`w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lg shadow-slate-900/10">
          <div className="border-b border-slate-100 p-2">
            <div className="relative">
              <Search aria-hidden className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={filtered[highlight] ? `${listId}-${highlight}` : undefined}
                aria-label="Search countries"
                placeholder="Search country"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setHighlight(0);
                }}
                onKeyDown={onSearchKey}
                className="w-full rounded-md border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-2 text-xs text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <ul ref={listRef} id={listId} role="listbox" aria-label="Countries" className="max-h-60 overflow-y-auto py-1">
            {filtered.map((option, index) => {
              const selected = option.name === selectedName;
              return (
                <li
                  key={option.value}
                  id={`${listId}-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={selected}
                  onPointerDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                  onMouseMove={() => setHighlight(index)}
                  className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-xs ${
                    index === highlight ? "bg-blue-50 text-blue-800" : "text-slate-700"
                  } ${selected ? "font-semibold" : ""}`}
                >
                  <span className="truncate">{option.name}</span>
                  {selected && <Check aria-hidden className="w-3.5 h-3.5 shrink-0 text-blue-600" />}
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-xs text-slate-400">No countries match “{query.trim()}”</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
