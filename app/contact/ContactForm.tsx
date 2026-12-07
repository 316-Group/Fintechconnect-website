"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CalendarDays, CheckCircle2, ChevronDown, ChevronRight, Clock, Loader2, Video } from "lucide-react";
import BookingCalendar, { formatLongDate, timezoneLabel } from "@/app/BookingCalendar";

const COMPANY_SIZES = ["1–10", "11–50", "51–200", "201–1,000", "1,001–5,000", "5,000+"];

const COMPANY_TYPES = [
  "Bank",
  "Credit union",
  "Neobank",
  "Fintech startup",
  "Payment service provider",
  "Money transfer",
  "Digital wallet",
  "Crypto exchange / Web3",
  "Insurance company",
  "Other",
];

const INTERESTS = [
  "Core Banking",
  "Real-Time Ledger",
  "Payments",
  "Card Issuing",
  "Wallets-as-a-Service",
  "Treasury",
  "Crypto Payments & Wallets",
  "Compliance, KYC & AML",
  "Fraud Monitoring",
  "White-label apps & portal",
  "Not sure yet",
];

type Fields = {
  email: string;
  website: string;
  companyName: string;
  companySize: string;
  firstName: string;
  lastName: string;
  companyType: string;
  interest: string;
  project: string;
};

const EMPTY: Fields = {
  email: "",
  website: "",
  companyName: "",
  companySize: "",
  firstName: "",
  lastName: "",
  companyType: "",
  interest: "",
  project: "",
};

const CONTACT_EMAIL = "contact@316group.co.uk";

function validate(fields: Fields) {
  const errors: Partial<Record<keyof Fields, string>> = {};
  if (!fields.email.trim()) errors.email = "Enter your company email.";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) errors.email = "Enter a valid email address.";
  if (!fields.companyName.trim()) errors.companyName = "Enter your company name.";
  if (!fields.firstName.trim()) errors.firstName = "Enter your first name.";
  if (!fields.lastName.trim()) errors.lastName = "Enter your last name.";
  if (!fields.companyType) errors.companyType = "Choose a company type.";
  if (!fields.interest) errors.interest = "Choose what you're interested in.";
  return errors;
}

const inputClass = (invalid: boolean, muted = false) =>
  `h-10 w-full rounded-lg border bg-white px-3 text-sm ${muted ? "text-slate-400" : "text-slate-900"} outline-none transition-colors placeholder:text-slate-400 focus:border-[#0040DF] focus:ring-2 focus:ring-[#0040DF]/15 ${
    invalid ? "border-red-400" : "border-slate-200"
  }`;

function Field({
  id,
  label,
  error,
  children,
  className = "",
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-slate-800">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

function Select({
  id,
  value,
  placeholder,
  options,
  invalid,
  onChange,
}: {
  id: string;
  value: string;
  placeholder: string;
  options: string[];
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={`${inputClass(invalid, !value)} cursor-pointer appearance-none pr-9`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option} value={option} className="text-slate-900">
            {option}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
    </div>
  );
}

const primaryButton =
  "inline-flex h-10 items-center gap-1.5 rounded-full bg-[#0040DF] pl-6 pr-5 text-sm font-semibold text-white transition-colors hover:bg-[#1a55f0] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-[#0040DF] disabled:active:scale-100";

type Slot = { date: Date; time: string; timezone: string };

/** Contact form → book a call (or skip) → confirmation. The enquiry is sent once, at the end, with the chosen slot. */
export default function ContactForm() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [stage, setStage] = useState<"form" | "schedule" | "done">("form");
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");

  // Call booking
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [timezone, setTimezone] = useState("Europe/London");
  const [booked, setBooked] = useState<Slot | null>(null);

  // Bring the top of the card back into view when the step changes (the form is long).
  const topRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const top = topRef.current;
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [stage]);

  const set = (key: keyof Fields) => (value: string) => {
    setFields((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const textProps = (key: keyof Fields) => ({
    id: `contact-${key}`,
    value: fields[key],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key)(event.target.value),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `contact-${key}-error` : undefined,
  });

  // Step 1 → 2: check the form, then move on to picking a call time.
  const next = (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate(fields);
    setErrors(found);
    const firstInvalid = (Object.keys(found) as (keyof Fields)[])[0];
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }
    setStatus("idle");
    setStage("schedule");
  };

  // Step 2 → 3: send the enquiry, with the call slot if one was picked.
  const send = async (slot: Slot | null) => {
    setStatus("sending");
    // Saved with the demo bookings (same table) until there's a dedicated contact store.
    const details = [
      `Interested in: ${fields.interest}`,
      fields.companySize && `Company size: ${fields.companySize}`,
      fields.website.trim() && `Website: ${fields.website.trim()}`,
      fields.project.trim() && `Project: ${fields.project.trim()}`,
      slot
        ? `Requested call: ${formatLongDate(slot.date)}, ${slot.time} ${timezoneLabel(slot.date, slot.timezone)} (${slot.timezone})`
        : "Requested call: none (skipped scheduling)",
    ].filter(Boolean);
    try {
      const response = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: `${fields.firstName.trim()} ${fields.lastName.trim()}`,
          workEmail: fields.email.trim(),
          companyName: fields.companyName.trim(),
          jobTitle: "Contact form enquiry",
          companyType: fields.companyType,
          requirements: details.join("\n"),
        }),
      });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      setBooked(slot);
      setStatus("idle");
      setStage("done");
    } catch {
      setStatus("failed");
    }
  };

  const startOver = () => {
    setFields(EMPTY);
    setDate(null);
    setTime(null);
    setBooked(null);
    setStatus("idle");
    setStage("form");
  };

  const sendError = status === "failed" && (
    <p className="mt-5 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-700" role="alert">
      We couldn&apos;t send your details. Please try again, or email us at{" "}
      <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold underline">
        {CONTACT_EMAIL}
      </a>
      .
    </p>
  );

  return (
    <div ref={topRef} className="scroll-mt-28">
      <Steps stage={stage} />

      {stage === "done" && booked && (
        <div className="flex flex-col items-center py-4 text-center" role="status">
          <CheckCircle2 className="h-12 w-12 text-[#0040DF]" aria-hidden="true" />
          <h2 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">Your call is booked.</h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
            Thanks, {fields.firstName.trim()}. We&apos;ll confirm the meeting at{" "}
            <span className="font-medium text-slate-700">{fields.email.trim()}</span>.
          </p>
          <dl className="mt-6 w-full max-w-sm space-y-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 text-left">
            {[
              { icon: CalendarDays, label: "Date", value: formatLongDate(booked.date) },
              { icon: Clock, label: "Time", value: `${booked.time} (${timezoneLabel(booked.date, booked.timezone)})` },
              { icon: Video, label: "Format", value: "Online meeting · 15 minutes" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0040DF]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <dt className="text-[11px] font-bold text-slate-800">{label}</dt>
                  <dd className="text-sm text-slate-500">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={startOver}
            className="mt-8 inline-flex h-10 items-center rounded-full border border-slate-200 px-6 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            Send another message
          </button>
        </div>
      )}

      {stage === "done" && !booked && (
        <div className="flex flex-col items-center py-4 text-center" role="status">
          <CheckCircle2 className="h-12 w-12 text-[#0040DF]" aria-hidden="true" />
          <h2 className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
            Thanks, {fields.firstName.trim()}.
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-500">
            We&apos;ve received your details. Someone from our team will get in touch at{" "}
            <span className="font-medium text-slate-700">{fields.email.trim()}</span>.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/book-demo"
              className="inline-flex h-10 items-center rounded-full bg-[#0040DF] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#1a55f0]"
            >
              Book a demo
            </Link>
            <button
              type="button"
              onClick={startOver}
              className="inline-flex h-10 items-center rounded-full border border-slate-200 px-6 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Send another message
            </button>
          </div>
        </div>
      )}

      {stage === "schedule" && (
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Book a call with our team.</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Pick a time for a 15-minute call to talk through your project. Calls run Monday to Friday.
          </p>
          <div className="mt-6 h-px w-full bg-slate-100" />
          <div className="mt-6">
            <BookingCalendar
              date={date}
              onDateChange={setDate}
              time={time}
              onTimeChange={setTime}
              timezone={timezone}
              onTimezoneChange={setTimezone}
            />
          </div>

          {sendError}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStage("form")}
              className="text-sm font-semibold text-slate-700 transition-colors hover:text-slate-900"
            >
              Back
            </button>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => send(null)}
                disabled={status === "sending"}
                className="text-sm font-semibold text-slate-500 transition-colors hover:text-slate-800 disabled:opacity-50"
              >
                Skip for now
              </button>
              <button
                type="button"
                onClick={() => date && time && send({ date, time, timezone })}
                disabled={!date || !time || status === "sending"}
                className={primaryButton}
              >
                {status === "sending" ? (
                  <>
                    Sending <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Book call <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {stage === "form" && (
        <form onSubmit={next} noValidate>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Tell us what you&apos;re building.</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            Share a few details about your business and what you need. We&apos;ll connect you with the right team to
            help you find the best way forward.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
            <Field id="contact-email" label="Company email" error={errors.email}>
              <input {...textProps("email")} type="email" autoComplete="email" placeholder="you@company.com" className={inputClass(!!errors.email)} />
            </Field>
            <Field id="contact-website" label="Company website">
              <input {...textProps("website")} type="text" inputMode="url" autoComplete="url" placeholder="e.g. www.yourcompany.com" className={inputClass(false)} />
            </Field>
            <Field id="contact-companyName" label="Company name" error={errors.companyName}>
              <input {...textProps("companyName")} type="text" autoComplete="organization" placeholder="Enter your company name" className={inputClass(!!errors.companyName)} />
            </Field>
            <Field id="contact-companySize" label="Company size">
              <Select id="contact-companySize" value={fields.companySize} placeholder="Select size" options={COMPANY_SIZES} invalid={false} onChange={set("companySize")} />
            </Field>
            <Field id="contact-firstName" label="First name" error={errors.firstName}>
              <input {...textProps("firstName")} type="text" autoComplete="given-name" placeholder="Your name" className={inputClass(!!errors.firstName)} />
            </Field>
            <Field id="contact-lastName" label="Last name" error={errors.lastName}>
              <input {...textProps("lastName")} type="text" autoComplete="family-name" placeholder="Your last name" className={inputClass(!!errors.lastName)} />
            </Field>
            <Field id="contact-companyType" label="Company type" error={errors.companyType}>
              <Select id="contact-companyType" value={fields.companyType} placeholder="Select type" options={COMPANY_TYPES} invalid={!!errors.companyType} onChange={set("companyType")} />
            </Field>
            <Field id="contact-interest" label="What are you interested in" error={errors.interest}>
              <Select id="contact-interest" value={fields.interest} placeholder="Select" options={INTERESTS} invalid={!!errors.interest} onChange={set("interest")} />
            </Field>
            <Field id="contact-project" label="Tell us about your project" className="sm:col-span-2">
              <textarea {...textProps("project")} rows={5} placeholder="Enter brief" className={`${inputClass(false)} h-auto resize-y py-2.5`} />
            </Field>
          </div>

          <div className="mt-7 flex justify-end">
            <button type="submit" className={primaryButton}>
              Next <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/** Two-step progress bar above the card content: "Your details" then "Book a call". */
function Steps({ stage }: { stage: "form" | "schedule" | "done" }) {
  const steps = [
    { label: "Your details", done: stage !== "form", active: true },
    { label: "Book a call", done: stage === "done", active: stage !== "form" },
  ];
  return (
    <ol className="mb-7 grid grid-cols-2 gap-3 border-b border-slate-100 pb-5 text-[13px] font-semibold text-slate-900">
      {steps.map((step, i) => (
        <li key={step.label} className="relative flex items-center gap-2 pb-2.5" aria-current={step.active && !step.done ? "step" : undefined}>
          <span
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
              step.done ? "bg-[#0040DF] text-white" : "border-2 border-[#0040DF] bg-white"
            }`}
            aria-hidden="true"
          >
            {step.done && (
              <svg className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth={3} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </span>
          <span>
            <span className="sr-only">Step {i + 1}: </span>
            {step.label}
          </span>
          <span className={`absolute inset-x-0 bottom-0 h-1 rounded-full ${step.active ? "bg-[#0040DF]" : "bg-slate-200"}`} />
        </li>
      ))}
    </ol>
  );
}
