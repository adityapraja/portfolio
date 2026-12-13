"use client";

import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { ArchitectureEdge, ArchitectureNode } from "@/lib/portfolio-data";

interface MeasuredEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const COLUMN_TITLES = ["01 · CLIENT", "02 · SERVICE", "03 · DATA & INFRA"] as const;

function makeCurve(x1: number, y1: number, x2: number, y2: number) {
  const dx = x2 - x1;
  return `M ${x1} ${y1} C ${x1 + dx * 0.5} ${y1}, ${x2 - dx * 0.5} ${y2}, ${x2} ${y2}`;
}

export function ProjectArchitectureDiagram({
  nodes,
  edges,
  onSelectTech,
}: {
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  onSelectTech?: (tech: string) => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [measuredEdges, setMeasuredEdges] = useState<MeasuredEdge[]>([]);
  const [boxSize, setBoxSize] = useState({ width: 0, height: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const columns = useMemo(
    () =>
      ([0, 1, 2] as const).map((col) =>
        nodes.filter((n) => n.col === col)
      ),
    [nodes]
  );

  const setNodeRef = (id: string) => (el: HTMLButtonElement | null) => {
    if (el) nodeRefs.current.set(id, el);
    else nodeRefs.current.delete(id);
  };

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    let rafId = 0;

    const compute = () => {
      rafId = 0;
      const box = container.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return;

      setBoxSize({ width: box.width, height: box.height });
      const next: MeasuredEdge[] = [];

      for (const edge of edges) {
        const fromEl = nodeRefs.current.get(edge.from);
        const toEl = nodeRefs.current.get(edge.to);
        if (!fromEl || !toEl) continue;

        const r1 = fromEl.getBoundingClientRect();
        const r2 = toEl.getBoundingClientRect();
        const x1 = r1.right - box.left;
        const y1 = r1.top + r1.height / 2 - box.top;
        const x2 = r2.left - box.left;
        const y2 = r2.top + r2.height / 2 - box.top;

        next.push({
          id: `${edge.from}->${edge.to}`,
          from: edge.from,
          to: edge.to,
          label: edge.label,
          d: makeCurve(x1, y1, x2, y2),
          x1,
          y1,
          x2,
          y2,
        });
      }

      setMeasuredEdges(next);
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(compute);
    };

    compute();
    const observer = new ResizeObserver(schedule);
    observer.observe(container);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [edges, nodes]);

  const activeEdges = useMemo(() => {
    if (!hoveredId) return edges;
    return edges.filter((e) => e.from === hoveredId || e.to === hoveredId);
  }, [edges, hoveredId]);

  const connectedNodes = useMemo(() => {
    const set = new Set<string>();
    if (!hoveredId) return set;
    set.add(hoveredId);
    for (const edge of edges) {
      if (edge.from === hoveredId || edge.to === hoveredId) {
        set.add(edge.from);
        set.add(edge.to);
      }
    }
    return set;
  }, [edges, hoveredId]);

  return (
    <div className="space-y-4">
      <div
        ref={containerRef}
        className="relative border border-[#27272A] bg-white/[0.015] p-4"
      >
        {/* Desktop Curved SVG Connectors */}
        {boxSize.width > 0 && (
          <svg
            aria-hidden="true"
            width={boxSize.width}
            height={boxSize.height}
            viewBox={`0 0 ${boxSize.width} ${boxSize.height}`}
            className="pointer-events-none absolute inset-0 hidden md:block"
          >
            {measuredEdges.map((edge) => {
              const isHot =
                hoveredId === null ||
                edge.from === hoveredId ||
                edge.to === hoveredId;
              const stroke =
                hoveredId && (edge.from === hoveredId || edge.to === hoveredId)
                  ? "var(--primary)"
                  : "var(--accent)";
              return (
                <g key={edge.id}>
                  <path
                    d={edge.d}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isHot ? 1.75 : 1}
                    strokeOpacity={isHot ? 0.72 : 0.16}
                    strokeDasharray={isHot ? "5 4" : undefined}
                    className={isHot ? "animate-circuit-flow" : undefined}
                  />
                  {isHot && (
                    <>
                      <circle cx={edge.x1} cy={edge.y1} r="2.5" fill={stroke} />
                      <circle cx={edge.x2} cy={edge.y2} r="2.5" fill={stroke} />
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        )}

        {/* 3-Column Topology Grid */}
        <div className="relative z-10 grid grid-cols-1 gap-4 md:grid-cols-3 md:items-center md:gap-8">
          {columns.map((colNodes, colIdx) => (
            <div key={colIdx} className="space-y-2.5">
              <div className="font-mono text-[10px] font-semibold tracking-wider text-[#A1A1AA]">
                {COLUMN_TITLES[colIdx]}
              </div>
              <div className="flex flex-col gap-2.5">
                {colNodes.map((node) => {
                  const isConnected = hoveredId === null || connectedNodes.has(node.id);
                  const isFocused = hoveredId === node.id;
                  return (
                    <motion.button
                      key={node.id}
                      ref={setNodeRef(node.id)}
                      type="button"
                      onMouseEnter={() => setHoveredId(node.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(node.id)}
                      onBlur={() => setHoveredId(null)}
                      onClick={() => onSelectTech?.(node.tech)}
                      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 500, damping: 28 }
                      }
                      className={`cursor-pointer border px-3 py-2.5 text-left transition-all ${
                        isFocused
                          ? "border-primary bg-primary/15"
                          : node.accent
                            ? "border-primary/55 bg-[#0A0A0C] hover:border-primary"
                            : "border-[#27272A] bg-[#0A0A0C] hover:border-accent"
                      } ${isConnected ? "opacity-100" : "opacity-35"}`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold text-white">
                        <span>{node.label}</span>
                        <span className="text-[10px] text-primary">
                          {node.tech} ↗
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-[#A1A1AA]">
                        {node.sub}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Edge Flow Readout */}
      <div className="space-y-1.5 border border-[#27272A] bg-[#0A0A0C] p-3 font-mono text-[11px]">
        <div className="text-[10px] font-semibold text-[#A1A1AA] uppercase">
          {hoveredId
            ? `Data Flow (${hoveredId}) · click any node to trace in Skills`
            : "System Data Flows · hover a node or click to trace in Skills"}
        </div>
        <div className="flex flex-wrap gap-2">
          {activeEdges.map((edge) => {
            const fromLabel =
              nodes.find((n) => n.id === edge.from)?.label ?? edge.from;
            const toLabel =
              nodes.find((n) => n.id === edge.to)?.label ?? edge.to;
            return (
              <span
                key={`${edge.from}-${edge.to}`}
                className="border border-[#27272A] bg-white/[0.02] px-2.5 py-1 text-[10px] text-zinc-200"
              >
                <span className="text-primary">{fromLabel}</span>{" "}
                <span className="text-[#A1A1AA]">→ [{edge.label}] →</span>{" "}
                <span className="text-accent">{toLabel}</span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
