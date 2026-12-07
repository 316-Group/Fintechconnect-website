"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export const TIME_SLOTS = [
  "9:00 AM",
  "9:15 AM",
  "10:00 AM",
  "10:15 AM",
  "10:30 AM",
  "10:45 AM",
  "11:00 AM",
  "11:15 AM",
  "11:30 AM",
];

export const TIMEZONES = ["Europe/London", "America/New_York", "Asia/Tokyo"];

// Monday first; Saturday and Sunday are the last two columns.
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const sameDay = (a: Date | null, b: Date) =>
  !!a && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6;

/** The earliest day a call can be booked: the next weekday after today. */
export function firstBookableDay(today = new Date()) {
  const day = startOfDay(today);
  do day.setDate(day.getDate() + 1);
  while (isWeekend(day));
  return day;
}

/** e.g. "Wed 9 December 2026" */
export const formatLongDate = (date: Date) =>
  date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", year: "numeric" });

// Browsers name some zones by offset ("GMT+1"); these are the familiar names for the zones we list.
const ZONE_NAMES: Record<string, Record<string, string>> = {
  "Europe/London": { GMT: "GMT", "GMT+0": "GMT", UTC: "GMT", "GMT+1": "BST" },
  "Asia/Tokyo": { "GMT+9": "JST" },
};

/** Short zone name on that date, e.g. "GMT" or "BST" for London, "EST" or "EDT" for New York. */
export function timezoneLabel(date: Date, timeZone: string) {
  const name =
    new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "short" })
      .formatToParts(date)
      .find((p) => p.type === "timeZoneName")?.value ?? timeZone;
  return ZONE_NAMES[timeZone]?.[name] ?? name;
}

type Props = {
  date: Date | null;
  onDateChange: (date: Date) => void;
  time: string | null;
  onTimeChange: (time: string) => void;
  timezone: string;
  onTimezoneChange: (timezone: string) => void;
};

/**
 * Month calendar plus time slots for booking a call.
 * Past days and weekends are greyed out and can't be picked.
 */
export default function BookingCalendar({ date, onDateChange, time, onTimeChange, timezone, onTimezoneChange }: Props) {
  const [earliest] = useState(() => firstBookableDay());
  const [month, setMonth] = useState(() => {
    const start = date ?? earliest;
    return new Date(start.getFullYear(), start.getMonth(), 1);
  });

  const atFirstMonth =
    month.getFullYear() < earliest.getFullYear() ||
    (month.getFullYear() === earliest.getFullYear() && month.getMonth() <= earliest.getMonth());
  const shiftMonth = (by: number) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + by, 1));

  // Blank cells before the 1st so it lands under the right weekday (Monday = column 0).
  const leading = (month.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1));
  const today = startOfDay(new Date());

  return (
    <div className="space-y-5">
      {/* Month header */}
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-slate-900" aria-live="polite">
          {month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            disabled={atFirstMonth}
            aria-label="Previous month"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-slate-100"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors hover:bg-slate-200"
          >
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Month grid */}
      <div>
        <div className="grid grid-cols-7 gap-1 pb-1.5 text-center text-[10px] font-bold uppercase tracking-wider" aria-hidden="true">
          {WEEKDAYS.map((day, i) => (
            <span key={day} className={i >= 5 ? "text-slate-300" : "text-slate-500"}>
              {day}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1" role="group" aria-label="Choose a day">
          {Array.from({ length: leading }, (_, i) => (
            <span key={`blank-${i}`} />
          ))}
          {days.map((day) => {
            const weekend = isWeekend(day);
            const disabled = weekend || day < earliest;
            const selected = sameDay(date, day);
            return (
              <button
                type="button"
                key={day.getDate()}
                disabled={disabled}
                onClick={() => onDateChange(day)}
                aria-pressed={selected}
                aria-label={`${formatLongDate(day)}${weekend ? ", weekend, unavailable" : disabled ? ", unavailable" : ""}`}
                className={`relative flex aspect-square items-center justify-center rounded-xl text-xs font-semibold transition-colors sm:text-sm ${
                  selected
                    ? "bg-blue-600 text-white shadow-sm shadow-blue-500/30"
                    : weekend
                      ? "cursor-not-allowed bg-slate-100 text-slate-300"
                      : disabled
                        ? "cursor-not-allowed text-slate-300"
                        : "bg-blue-50/70 text-blue-700 hover:bg-blue-100"
                }`}
              >
                {day.getDate()}
                {sameDay(today, day) && (
                  <span
                    className={`absolute bottom-1 h-1 w-1 rounded-full ${selected ? "bg-white" : "bg-slate-400"}`}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px w-full bg-slate-100" />

      {/* Timezone */}
      <div className="relative inline-flex items-center">
        <select
          value={timezone}
          onChange={(e) => onTimezoneChange(e.target.value)}
          aria-label="Timezone"
          className="cursor-pointer appearance-none bg-transparent pr-6 text-sm font-bold text-slate-900 focus:outline-none"
        >
          {TIMEZONES.map((zone) => (
            <option key={zone} value={zone}>
              {zone}
            </option>
          ))}
        </select>
        <ChevronRight className="pointer-events-none absolute right-0 h-3.5 w-3.5 rotate-90 text-slate-700" strokeWidth={2.5} aria-hidden="true" />
      </div>

      {/* Times for the chosen day */}
      {date ? (
        <div className="grid grid-cols-3 gap-3" role="group" aria-label={`Times on ${formatLongDate(date)}`}>
          {TIME_SLOTS.map((slot) => {
            const selected = time === slot;
            return (
              <button
                type="button"
                key={slot}
                onClick={() => onTimeChange(slot)}
                aria-pressed={selected}
                className={`rounded-2xl border py-3 text-center text-xs font-semibold transition-all ${
                  selected
                    ? "border-2 border-blue-600 bg-white text-blue-600 shadow-sm"
                    : "border-slate-100 bg-slate-50/40 text-slate-800 hover:bg-slate-100/70"
                }`}
              >
                {slot}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-slate-500">Choose a day to see the available times.</p>
      )}
    </div>
  );
}
