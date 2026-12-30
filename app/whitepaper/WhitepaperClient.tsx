"use client";

import React, { useState } from "react";
import { getPath } from "@/utils/helper";
import Navbar from "@/app/navbar";
import FooterSection from "../Footersection";
import type { WhitepaperContent } from "@/lib/cms/types";

export default function WhitepaperClient({
  content,
}: {
  content: WhitepaperContent;
}) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    workEmail: "",
    companyName: "",
    role: "",
    institutionType: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (content.downloadUrl) {
      window.open(content.downloadUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <div className="bg-white">
      <Navbar />

      {/* HERO / FORM SECTION */}
      <section className="bg-white px-4 py-12 font-sans text-slate-900 sm:px-6 md:py-20 lg:px-12">
        <div className="mx-auto grid max-w-full grid-cols-1 items-start gap-12 md:p-12 lg:grid-cols-12 lg:gap-16">
          {/* LEFT COLUMN: Content & Details */}
          <div className="flex flex-col justify-center lg:col-span-7">
            {/* Tag */}
            <div className="mb-4 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              <span className="text-sm font-semibold text-slate-700">
                {content.eyebrow}
              </span>
            </div>

            {/* Title */}
            <h1 className="mb-6 text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {content.title}
            </h1>

            {/* Description */}
            <p className="mb-8 max-w-2xl text-base leading-relaxed text-slate-600 md:text-lg">
              {content.description}
            </p>

            {/* Badges Row */}
            {content.badges.length > 0 && (
              <div className="mb-10 flex flex-wrap items-center gap-3">
                {content.badges.map((badge, index) => (
                  <div
                    key={`${badge}-${index}`}
                    className="flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <svg
                      className="h-4 w-4 text-slate-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                      />
                    </svg>
                    {badge}
                  </div>
                ))}
              </div>
            )}

            {/* Bullet Points */}
            {content.bullets.length > 0 && (
              <ul className="space-y-4 text-base font-medium text-slate-800 md:text-lg">
                {content.bullets.map((bullet, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* RIGHT COLUMN: Preview Header + Form */}
          <div className="w-full overflow-hidden rounded-3xl border border-slate-200/60 bg-slate-100/70 shadow-xl shadow-slate-200/50 lg:col-span-5">
            {/* Top Blue Container for Preview Image */}
            <div className="relative flex justify-center overflow-hidden bg-blue-600 pb-0 sm:pt-10">
              {content.previewImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- CMS assets may be hosted outside Next Image domains.
                <img
                  src={getPath(content.previewImageUrl)}
                  alt={`${content.title} preview`}
                  className="h-full w-full rounded-xl object-cover px-12 shadow-2xl"
                />
              ) : (
                <div className="h-56 w-full" />
              )}
            </div>

            {/* Form Section */}
            <div className="p-6 sm:p-8">
              <h3 className="text-xl font-bold tracking-tight text-slate-900">
                {content.formHeading}
              </h3>
              <p className="mb-12 mt-1 text-sm text-slate-600">
                {content.formDescription}
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      First Name
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="Mike"
                      required
                      className="w-full rounded-xl bg-slate-200/80 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-700">
                      Last Name
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Daniel"
                      required
                      className="w-full rounded-xl bg-slate-200/80 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Work Email
                  </label>
                  <input
                    type="email"
                    name="workEmail"
                    value={formData.workEmail}
                    onChange={handleChange}
                    placeholder="Mike123@company.com"
                    required
                    className="w-full rounded-xl bg-slate-200/80 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Company Name
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    placeholder="Your company"
                    required
                    className="w-full rounded-xl bg-slate-200/80 px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Role
                  </label>
                  <div className="relative">
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      required
                      className="w-full appearance-none rounded-xl bg-slate-200/80 px-4 py-2.5 pr-10 text-sm text-slate-900 transition-all invalid:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="" disabled hidden>
                        Select your role
                      </option>
                      <option value="cto_ciso">
                        CTO / CISO / Head of Security
                      </option>
                      <option value="developer">
                        Engineering / Product Lead
                      </option>
                      <option value="compliance">
                        Compliance / Risk Officer
                      </option>
                      <option value="executive">
                        Executive / Business Lead
                      </option>
                      <option value="other">Other</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-600">
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-700">
                    Institution Type
                  </label>
                  <div className="relative">
                    <select
                      name="institutionType"
                      value={formData.institutionType}
                      onChange={handleChange}
                      required
                      className="w-full appearance-none rounded-xl bg-slate-200/80 px-4 py-2.5 pr-10 text-sm text-slate-900 transition-all invalid:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="" disabled hidden>
                        Select institution type
                      </option>
                      <option value="psp">
                        Payment Service Provider (PSP)
                      </option>
                      <option value="fintech">Fintech / Neobank</option>
                      <option value="bank">
                        Commercial Bank / Credit Union
                      </option>
                      <option value="insurance">Insurance Company</option>
                      <option value="enterprise">Enterprise Merchant</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-600">
                      <svg
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-4 w-full rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/30 transition-all hover:bg-blue-700 active:scale-[0.99]"
                >
                  {content.buttonLabel}
                </button>

                {submitted && (
                  <p role="status" className="text-center text-xs text-slate-600">
                    {content.downloadUrl
                      ? "Your download should open in a new tab."
                      : "Thanks! Your request has been recorded."}
                  </p>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* MORE WHITEPAPERS SECTION */}
      {content.relatedWhitepapers.length > 0 && (
        <section className="bg-white px-4 py-16 font-sans sm:px-6 md:py-24 lg:px-12">
          <div className="mx-auto max-w-full px-12">
            <h2 className="mb-8 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl md:text-4xl">
              Browse some more white papers and resources{" "}
              <span className="text-blue-600">for your business</span>
            </h2>

            <div className="mb-12 h-px w-full bg-slate-200" />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:gap-10">
              {content.relatedWhitepapers.map((paper) => (
                <div
                  key={paper.id}
                  style={{ backgroundColor: paper.backgroundColor }}
                  className="relative flex min-h-[520px] flex-col justify-between overflow-hidden rounded-2xl p-8 text-white shadow-xl sm:p-10"
                >
                  <div>
                    <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-6">
                      <span className="text-lg font-bold tracking-tight text-white">
                        FintecConnect
                      </span>
                      <span className="text-sm font-medium tracking-wide text-white/90">
                        {paper.date}
                      </span>
                    </div>

                    {paper.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element -- CMS assets may be hosted outside Next Image domains.
                      <img
                        src={getPath(paper.imageUrl)}
                        alt={paper.title}
                        className="mb-6 aspect-[16/9] w-full rounded-xl object-cover"
                      />
                    )}

                    <h3 className="mb-2 text-xl font-bold leading-snug tracking-tight text-white sm:text-2xl">
                      {paper.title}
                    </h3>
                    <p className="mb-6 text-xs font-normal text-white/70 sm:text-sm">
                      {paper.subtitle}
                    </p>

                    <div className="mb-8 flex items-center gap-4 border-b border-white/10 pb-6 text-xs text-white/80 sm:text-sm">
                      <div className="flex items-center gap-1.5">
                        <svg
                          className="h-4 w-4 text-white/70"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.8}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        <span>{paper.pages}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <svg
                          className="h-4 w-4 text-white/70"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.8}
                            d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                          />
                        </svg>
                        <span>{paper.updated}</span>
                      </div>
                    </div>

                    <ul className="mb-10 space-y-3.5">
                      {paper.bullets.map((bullet, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-center gap-3 text-xs font-medium text-white/90 sm:text-sm"
                        >
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-white" />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    {paper.downloadUrl ? (
                      <a
                        href={paper.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-block rounded-lg bg-white px-6 py-2.5 text-xs font-semibold text-slate-900 shadow-sm transition-colors hover:bg-slate-100 active:scale-95 sm:text-sm"
                      >
                        Download
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="cursor-not-allowed rounded-lg bg-white/70 px-6 py-2.5 text-xs font-semibold text-slate-700 shadow-sm sm:text-sm"
                      >
                        Coming soon
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <FooterSection />
    </div>
  );
}
