"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PROFILE } from "@/lib/portfolio-data";
import { SectionHeader } from "./SectionHeader";

const TOPICS = ["Internship / Role", "Collaboration", "General"] as const;

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("Internship / Role");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "sent">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 1800);
    } catch {
      window.location.href = `mailto:${PROFILE.email}`;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMsg) {
      setStatus("error");
      setErrorMsg("Please fill out your name, email, and message.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus("error");
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    const subject = `[Portfolio · ${topic}] Message from ${trimmedName}`;
    const body = `Name: ${trimmedName}\nEmail: ${trimmedEmail}\nTopic: ${topic}\n\n${trimmedMsg}`;

    try {
      await navigator.clipboard.writeText(body);
    } catch {
      // Clipboard optional; mailto still launches
    }

    const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;

    setStatus("sent");
    setErrorMsg("");
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-20 sm:px-8"
    >
      <SectionHeader id="contact-heading" sectionName="contact" />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Direct Channels */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
          className="flex flex-col justify-between gap-6 border border-[#27272A] bg-white/[0.015] p-6 lg:col-span-5"
        >
          <div className="space-y-4">
            <h3 className="font-display text-xl font-bold text-white">Direct Channels</h3>
            <p className="text-sm leading-[1.6] text-[#A1A1AA]">
              Reach out directly for full-stack or DevOps internships, junior
              roles, or open-source engineering collaborations.
            </p>

            <div className="space-y-3 pt-2 font-mono text-xs font-semibold">
              <div className="flex items-center justify-between gap-2 border border-[#27272A] bg-[#0A0A0C] px-4 py-3">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="truncate text-white hover:text-[#FF5A36] transition-colors"
                >
                  {PROFILE.email}
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="shrink-0 cursor-pointer border border-[#27272A] px-2.5 py-1 text-[11px] text-[#A1A1AA] transition-colors hover:border-[#FF5A36] hover:text-white"
                >
                  {copiedEmail ? "Copied ✓" : "Copy"}
                </button>
              </div>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-[#27272A] bg-[#0A0A0C] px-4 py-3 text-[#A1A1AA] transition-colors hover:border-[#FF5A36]/60 hover:text-white"
              >
                <span>github.com/adityapraja</span>
                <span aria-hidden="true">↗</span>
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-[#27272A] bg-[#0A0A0C] px-4 py-3 text-[#A1A1AA] transition-colors hover:border-[#756A9F] hover:text-white"
              >
                <span>linkedin.com/in/adityaprajapati13</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div className="font-mono text-[11px] font-semibold text-[#A1A1AA]">
            <span className="text-[#FF5A36]">●</span> Typically replies within
            24 hours
          </div>
        </motion.div>

        {/* Interactive Contact Form */}
        <motion.form
          onSubmit={handleSubmit}
          noValidate
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          className="flex flex-col gap-5 border border-[#27272A] bg-[#0A0A0C] p-6 lg:col-span-7"
        >
          {/* Topic selector */}
          <div className="space-y-2">
            <span className="block font-mono text-xs font-semibold text-[#A1A1AA] uppercase">
              Topic
            </span>
            <div className="flex flex-wrap gap-2">
              {TOPICS.map((item) => {
                const selected = topic === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTopic(item)}
                    className={`relative cursor-pointer border px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                      selected
                        ? "border-[#FF5A36] text-white"
                        : "border-[#27272A] text-[#A1A1AA] hover:text-white"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="contact-topic-pill"
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 -z-10 bg-[#FF5A36]/20"
                      />
                    )}
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="space-y-1.5">
              <span className="block font-mono text-xs font-semibold text-[#A1A1AA] uppercase">
                Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (status !== "idle") setStatus("idle");
                }}
                placeholder="Your name"
                required
                className="w-full border border-[#27272A] bg-white/[0.02] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF5A36] focus:outline-none"
              />
            </label>

            <label className="space-y-1.5">
              <span className="block font-mono text-xs font-semibold text-[#A1A1AA] uppercase">
                Email
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status !== "idle") setStatus("idle");
                }}
                placeholder="you@company.com"
                required
                className="w-full border border-[#27272A] bg-white/[0.02] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF5A36] focus:outline-none"
              />
            </label>
          </div>

          <label className="space-y-1.5">
            <span className="block font-mono text-xs font-semibold text-[#A1A1AA] uppercase">
              Message
            </span>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (status !== "idle") setStatus("idle");
              }}
              placeholder="Tell me about the role, project, or collaboration..."
              required
              className="w-full resize-none border border-[#27272A] bg-white/[0.02] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-[#FF5A36] focus:outline-none"
            />
          </label>

          <AnimatePresence mode="wait">
            {status === "error" && (
              <motion.p
                key="error"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="font-mono text-xs font-semibold text-rose-400"
              >
                {errorMsg}
              </motion.p>
            )}

            {status === "sent" && (
              <motion.p
                key="sent"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="font-mono text-xs font-semibold text-[#FF5A36]"
              >
                ✓ Opened your email client and copied the draft message. If it
                didn&apos;t open, email {PROFILE.email} directly.
              </motion.p>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex h-11 cursor-pointer items-center gap-2 bg-[#FF5A36] px-6 font-mono text-xs font-semibold tracking-wider text-[#0A0A0C] uppercase transition-all hover:-translate-y-0.5 hover:bg-[#FF7352]"
            >
              <span>Send Message</span>
              <span aria-hidden="true">→</span>
            </button>

            <span className="font-mono text-[11px] text-[#A1A1AA]">
              Drafts directly to {PROFILE.email}
            </span>
          </div>
        </motion.form>
      </div>
    </section>
  );
}
