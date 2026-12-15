"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PROFILE } from "@/lib/portfolio-data";
import { copyToClipboard } from "@/lib/clipboard";
import { SectionHeader } from "../ui/SectionHeader";
import { SectionContent } from "../ui/SectionSequence";

const TOPICS = ["Internship / Role", "Collaboration", "General"] as const;

type HopState = "wait" | "active" | "ok" | "fallback" | "err";

interface TraceHop {
  hop: string;
  target: string;
  note: string;
  state: HopState;
}

function buildInitialHops(email: string): TraceHop[] {
  return [
    { hop: "01", target: "browser", note: "validate & sanitize payload", state: "ok" },
    { hop: "02", target: "tls-edge", note: "POST /api/contact [tls 1.3]", state: "active" },
    { hop: "03", target: "relay", note: "smtp / web3forms dispatch", state: "wait" },
    { hop: "04", target: email, note: "awaiting delivery ack", state: "wait" },
  ];
}

export function ContactSection() {
  const reduceMotion = useReducedMotion() ?? false;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<(typeof TOPICS)[number]>("Internship / Role");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<
    "idle" | "sending" | "error" | "sent" | "mailto"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [traceHops, setTraceHops] = useState<TraceHop[] | null>(null);
  const copyTimerRef = useRef<number>(0);
  const traceTimersRef = useRef<number[]>([]);

  const clearTraceTimers = () => {
    for (const id of traceTimersRef.current) window.clearTimeout(id);
    traceTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      clearTraceTimers();
    };
  }, []);

  const resetFeedback = () => {
    if (status !== "idle") {
      setStatus("idle");
      setTraceHops(null);
    }
  };

  const handleCopy = async () => {
    if (await copyToClipboard(PROFILE.email)) {
      setCopiedEmail(true);
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedEmail(false), 1800);
    } else {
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
      setTraceHops([
        { hop: "01", target: "browser", note: "missing required fields [400]", state: "err" },
      ]);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatus("error");
      setErrorMsg("Please enter a valid email address.");
      setTraceHops([
        { hop: "01", target: "browser", note: "invalid email syntax [400]", state: "err" },
      ]);
      return;
    }

    clearTraceTimers();
    setStatus("sending");
    setErrorMsg("");
    setTraceHops(buildInitialHops(PROFILE.email));

    if (!reduceMotion) {
      traceTimersRef.current.push(
        window.setTimeout(() => {
          setTraceHops((prev) =>
            prev
              ? prev.map((h, i) =>
                  i === 1
                    ? { ...h, state: "ok" }
                    : i === 2
                      ? { ...h, state: "active" }
                      : h
                )
              : prev
          );
        }, 160)
      );
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          topic,
          message: trimmedMsg,
          website,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        delivered?: boolean;
        provider?: string;
        error?: string;
      };

      clearTraceTimers();

      if (!res.ok || !data.ok) {
        const err = data.error ?? "Unable to send message. Please try again.";
        setStatus("error");
        setErrorMsg(err);
        setTraceHops([
          { hop: "01", target: "browser", note: "payload verified", state: "ok" },
          { hop: "02", target: "tls-edge", note: `POST /api/contact [${res.status}]`, state: "err" },
          { hop: "03", target: "relay", note: err, state: "err" },
        ]);
        return;
      }

      if (data.delivered) {
        setTraceHops([
          { hop: "01", target: "browser", note: "payload verified", state: "ok" },
          { hop: "02", target: "tls-edge", note: "POST /api/contact [200 OK]", state: "ok" },
          {
            hop: "03",
            target: data.provider ?? "relay",
            note: "packet dispatched",
            state: "ok",
          },
          { hop: "04", target: PROFILE.email, note: "delivered ✓", state: "ok" },
        ]);
        setStatus("sent");
        setName("");
        setEmail("");
        setMessage("");
        return;
      }
    } catch {
      // Network/offline error falls back cleanly to mailto
      clearTraceTimers();
    }

    const subject = `[Portfolio · ${topic}] Message from ${trimmedName}`;
    const body = `Name: ${trimmedName}\nEmail: ${trimmedEmail}\nTopic: ${topic}\n\n${trimmedMsg}`;
    await copyToClipboard(body);

    const mailtoUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    window.location.href = mailtoUrl;

    setTraceHops([
      { hop: "01", target: "browser", note: "payload verified", state: "ok" },
      { hop: "02", target: "tls-edge", note: "relay key unset -> fallback", state: "fallback" },
      { hop: "03", target: "clipboard", note: "draft copied locally", state: "ok" },
      { hop: "04", target: "mailto", note: `opened client -> ${PROFILE.email}`, state: "ok" },
    ]);
    setStatus("mailto");
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative mx-auto w-full max-w-6xl scroll-mt-20 px-4 py-12 sm:px-8 sm:py-14"
    >
      <SectionHeader id="contact-heading" sectionName="contact" />

      <SectionContent sectionId="contact">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Direct Channels */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.45 }}
          className="flex flex-col justify-between gap-6 border border-[#27272A] bg-white/[0.015] p-4 sm:p-6 lg:col-span-5"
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
                  className="truncate text-white hover:text-primary transition-colors"
                >
                  {PROFILE.email}
                </a>
                <motion.button
                  type="button"
                  onClick={handleCopy}
                  whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 500, damping: 28 }
                  }
                  className="shrink-0 cursor-pointer border border-[#27272A] px-2.5 py-1 text-[11px] text-[#A1A1AA] transition-colors hover:border-primary hover:text-white"
                >
                  {copiedEmail ? "Copied ✓" : "Copy"}
                </motion.button>
              </div>

              <a
                href={PROFILE.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-[#27272A] bg-[#0A0A0C] px-4 py-3 text-[#A1A1AA] transition-colors hover:border-primary/60 hover:text-white"
              >
                <span>github.com/adityapraja</span>
                <span aria-hidden="true">↗</span>
              </a>

              <a
                href={PROFILE.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-[#27272A] bg-[#0A0A0C] px-4 py-3 text-[#A1A1AA] transition-colors hover:border-accent hover:text-white"
              >
                <span>linkedin.com/in/adityaprajapati13</span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>

          <div className="font-mono text-[11px] font-semibold text-[#A1A1AA]">
            <span className="text-primary">●</span> Typically replies within
            24 hours
          </div>
        </motion.div>

        {/* Interactive Contact Form */}
        <motion.form
          onSubmit={handleSubmit}
          noValidate
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: reduceMotion ? 0 : 0.45,
            delay: reduceMotion ? 0 : 0.08,
          }}
          className="flex flex-col gap-5 border border-[#27272A] bg-[#0A0A0C] p-4 sm:p-6 lg:col-span-7"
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
                  <motion.button
                    key={item}
                    type="button"
                    onClick={() => setTopic(item)}
                    whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 500, damping: 28 }
                    }
                    className={`relative cursor-pointer border px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                      selected
                        ? "border-primary text-white"
                        : "border-[#27272A] text-[#A1A1AA] hover:text-white"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="contact-topic-pill"
                        transition={
                          reduceMotion
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 360, damping: 30 }
                        }
                        className="absolute inset-0 -z-10 bg-primary/20"
                      />
                    )}
                    {item}
                  </motion.button>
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
                  resetFeedback();
                }}
                placeholder="Your name"
                required
                className="w-full border border-[#27272A] bg-white/[0.02] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-primary focus:outline-none"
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
                  resetFeedback();
                }}
                placeholder="you@company.com"
                required
                className="w-full border border-[#27272A] bg-white/[0.02] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-primary focus:outline-none"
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
                resetFeedback();
              }}
              placeholder="Tell me about the role, project, or collaboration..."
              required
              className="w-full resize-none border border-[#27272A] bg-white/[0.02] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:border-primary focus:outline-none"
            />
          </label>

          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <AnimatePresence mode="wait">
            {traceHops && (
              <motion.div
                key={`${status}-${traceHops.length}`}
                initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.18 }}
                aria-live="polite"
                className="space-y-1 border-l border-primary/60 pl-3 font-mono text-[11px]"
              >
                <div className="text-[#71717A]">
                  <span className="text-primary">$</span> traceroute -m 4 {PROFILE.email}
                </div>
                {traceHops.map((item) => {
                  const badge =
                    item.state === "ok"
                      ? { sym: "✓", cls: "text-primary" }
                      : item.state === "active"
                        ? { sym: "▸", cls: "animate-pulse text-white" }
                        : item.state === "fallback"
                          ? { sym: "~", cls: "text-accent" }
                          : item.state === "err"
                            ? { sym: "×", cls: "text-rose-400" }
                            : { sym: "·", cls: "text-[#71717A]" };
                  return (
                    <div
                      key={item.hop}
                      className="flex flex-wrap items-baseline gap-x-2 text-[11px]"
                    >
                      <span className="text-[#71717A]">{item.hop}</span>
                      <span className={badge.cls}>{badge.sym}</span>
                      <span className="font-semibold text-white">{item.target}</span>
                      <span
                        className={
                          item.state === "err" ? "text-rose-400" : "text-[#A1A1AA]"
                        }
                      >
                        — {item.note}
                      </span>
                    </div>
                  );
                })}
                {status === "error" && errorMsg && (
                  <p className="pt-0.5 text-[11px] font-semibold text-rose-400">
                    {errorMsg}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <motion.button
              type="submit"
              disabled={status === "sending"}
              whileTap={
                reduceMotion || status === "sending"
                  ? undefined
                  : { scale: 0.97 }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 500, damping: 28 }
              }
              className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 bg-primary px-6 font-mono text-xs font-semibold tracking-wider text-[#0A0A0C] uppercase transition-all hover:-translate-y-0.5 hover:bg-primary-hover disabled:cursor-wait disabled:opacity-65 sm:w-auto"
            >
              <span>{status === "sending" ? "Sending..." : "Send Message"}</span>
              <span aria-hidden="true">→</span>
            </motion.button>

            <span className="font-mono text-[11px] text-[#A1A1AA]">
              Delivers directly to {PROFILE.email}
            </span>
          </div>
        </motion.form>
      </div>
      </SectionContent>
    </section>
  );
}
