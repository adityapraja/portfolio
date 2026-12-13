'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import './FolderFloat.css';

const DEFAULT_ITEMS = [
  'Try a warmer palette',
  'Tighten the spacing',
  'Logo feels small',
  'Love the new hero',
];
const PAD = 28;
const CHAR = 6.8;
const GAP = 12;
const ROW = 52;
const DRAG_MIN = 4;
const ZONE_PAD = 8;

const jitter = i => {
  const x = Math.sin(i * 12.9898 + 4.1414) * 43758.5453;
  return x - Math.floor(x);
};

const layout = (list, spread, lift, tilt, sizes) => {
  const rows = [];
  let row = [];
  let width = 0;
  list.forEach((item, i) => {
    const pw = sizes[i]?.w ?? PAD + item.label.length * CHAR;
    if (row.length && width + GAP + pw > spread * 2) {
      rows.push({ items: row, width });
      row = [];
      width = 0;
    }
    row.push({ i, pw });
    width += (row.length > 1 ? GAP : 0) + pw;
  });
  if (row.length) rows.push({ items: row, width });
  const pos = [];
  rows.forEach((r, ri) => {
    let x = -r.width / 2;
    const shift = (ri % 2 ? 1 : -1) * Math.min(16, spread * 0.1);
    r.items.forEach(({ i, pw }) => {
      const j = jitter(i);
      pos[i] = {
        x: x + pw / 2 + shift + (j - 0.5) * 6,
        y: -lift - ri * ROW - j * 6,
        r: tilt * (j * 2 - 1),
      };
      x += pw + GAP;
    });
  });
  return pos;
};

/**
 * @typedef {string | { label: string; value: string }} FolderFloatItem
 *
 * @typedef {{
 *   items?: FolderFloatItem[];
 *   label?: string;
 *   sublabel?: string;
 *   trigger?: 'hover' | 'click';
 *   defaultOpen?: boolean;
 *   closeOnSelect?: boolean;
 *   physics?: boolean;
 *   drift?: number;
 *   onSelect?: (value: string, index: number) => void;
 *   onOpenChange?: (open: boolean) => void;
 *   folderColor?: string;
 *   frontColor?: string;
 *   paperColor?: string;
 *   itemColor?: string;
 *   itemTextColor?: string;
 *   labelColor?: string;
 *   width?: number;
 *   height?: number;
 *   radius?: number;
 *   spread?: number;
 *   lift?: number;
 *   tilt?: number;
 *   flapAngle?: number;
 *   restAngle?: number;
 *   openDuration?: number;
 *   stagger?: number;
 *   bounce?: number;
 *   className?: string;
 * }} FolderFloatProps
 */

/** @param {FolderFloatProps} props */
export default function FolderFloat({
  items = DEFAULT_ITEMS,
  label = 'Design feedback',
  sublabel = '',
  trigger = 'hover',
  defaultOpen = false,
  closeOnSelect = true,
  physics = true,
  drift = 0.5,
  onSelect = undefined,
  onOpenChange = undefined,
  folderColor = '#18181b',
  frontColor = '#27272a',
  paperColor = '#ff5a36',
  itemColor = '#0a0a0c',
  itemTextColor = '#ffffff',
  labelColor = '#ffffff',
  width = 220,
  height = 156,
  radius = 0,
  spread = 190,
  lift = 28,
  tilt = 8,
  flapAngle = 34,
  restAngle = 16,
  openDuration = 520,
  stagger = 45,
  bounce = 0.3,
  className = '',
}) {
  const [open, setOpen] = useState(defaultOpen);
  const isOpenRef = useRef(defaultOpen);
  const [popped, setPopped] = useState(-1);
  const [live, setLive] = useState(false);
  const [sizes, setSizes] = useState([]);
  const anchorRef = useRef(null);
  const pillRefs = useRef([]);
  const world = useRef({
    bodies: [],
    sizes: [],
    raf: 0,
    last: 0,
    t0: 0,
    drag: null,
    zone: null,
    live: false,
  });
  const latest = useRef({
    onSelect,
    onOpenChange,
    drift,
    reduce: false,
  });

  useEffect(() => {
    latest.current.onSelect = onSelect;
    latest.current.onOpenChange = onOpenChange;
    latest.current.drift = drift;
  });

  const popTimer = useRef(undefined);
  const liveTimer = useRef(undefined);
  const list = items.map(item =>
    typeof item === 'string' ? { label: item, value: item } : item
  );
  const n = list.length;
  const sub = sublabel || `${n} ${n === 1 ? 'note' : 'notes'}`;
  const pos = layout(list, spread, lift, tilt, sizes);

  const labelsKey = list.map(item => item.label).join('|');
  useLayoutEffect(() => {
    const measure = () => {
      const next = pillRefs.current
        .slice(0, n)
        .map(el => (el ? { w: el.offsetWidth, h: el.offsetHeight } : null));
      if (next.some(s => !s)) return;
      setSizes(prev =>
        prev.length === next.length &&
        prev.every((s, i) => s.w === next[i].w && s.h === next[i].h)
          ? prev
          : next
      );
    };
    measure();
    document.fonts?.ready.then(measure);
  }, [n, labelsKey]);

  const stopPhysics = useCallback(() => {
    const w = world.current;
    clearTimeout(liveTimer.current);
    cancelAnimationFrame(w.raf);
    w.raf = 0;
    if (w.live) {
      w.bodies.forEach((b, i) => {
        const el = pillRefs.current[i];
        if (!el) return;
        el.style.setProperty('--x', `${b.x.toFixed(1)}px`);
        el.style.setProperty(
          '--y',
          `${(b.y - w.sizes[i].h / 2).toFixed(1)}px`
        );
      });
    }
    w.bodies = [];
    w.drag = null;
    w.live = false;
    setLive(false);
  }, []);

  const posKey = pos.map(p => `${p.x},${p.y}`).join('|');
  const startPhysics = useCallback(() => {
    const w = world.current;
    if (w.live) return;
    const els = pillRefs.current.slice(0, n);
    if (els.some(el => !el)) return;
    w.sizes = els.map(el => ({ w: el.offsetWidth, h: el.offsetHeight }));
    const ys = pos.map(p => p.y);
    const zone = {
      left: -spread - ZONE_PAD,
      right: spread + ZONE_PAD,
      top: Math.min(...ys) - ZONE_PAD,
      bottom: -lift + Math.max(...w.sizes.map(s => s.h)),
    };
    w.zone = zone;
    w.bodies = els.map((_, i) => ({
      x: pos[i].x,
      y: pos[i].y + w.sizes[i].h / 2,
      vx: 0,
      vy: 0,
      phase: jitter(i) * Math.PI * 2,
    }));
    w.live = true;
    w.last = 0;
    w.t0 = 0;
    setLive(true);

    const tick = now => {
      const s = world.current;
      if (!s.live) return;
      if (!s.t0) s.t0 = now;
      const dt = s.last ? Math.min(0.032, Math.max(0.001, (now - s.last) / 1000)) : 0.016;
      s.last = now;
      const t = (now - s.t0) / 1000;
      const driftForce = latest.current.drift * 52 * Math.min(1, t / 1.5);
      const damping = Math.pow(0.92, dt * 60);

      for (let i = 0; i < s.bodies.length; i++) {
        const b = s.bodies[i];
        if (s.drag && s.drag.i === i) continue;

        b.vx += Math.sin(t * 0.9 + b.phase) * driftForce * dt;
        b.vy += Math.cos(t * 1.3 + b.phase * 1.7) * driftForce * dt;
        b.vx *= damping;
        b.vy *= damping;
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        const hw = s.sizes[i].w / 2;
        const hh = s.sizes[i].h / 2;
        if (b.x - hw < s.zone.left) {
          b.x = s.zone.left + hw;
          b.vx = Math.abs(b.vx) * 0.55;
        } else if (b.x + hw > s.zone.right) {
          b.x = s.zone.right - hw;
          b.vx = -Math.abs(b.vx) * 0.55;
        }
        if (b.y - hh < s.zone.top) {
          b.y = s.zone.top + hh;
          b.vy = Math.abs(b.vy) * 0.55;
        } else if (b.y + hh > s.zone.bottom) {
          b.y = s.zone.bottom - hh;
          b.vy = -Math.abs(b.vy) * 0.55;
        }
      }

      // Soft pill-to-pill repulsion so pills never stack awkwardly
      for (let i = 0; i < s.bodies.length; i++) {
        for (let j = i + 1; j < s.bodies.length; j++) {
          const a = s.bodies[i];
          const b = s.bodies[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDx = (s.sizes[i].w + s.sizes[j].w) / 2 + 4;
          const minDy = (s.sizes[i].h + s.sizes[j].h) / 2 + 4;
          const overlapX = minDx - Math.abs(dx);
          const overlapY = minDy - Math.abs(dy);
          if (overlapX > 0 && overlapY > 0) {
            if (overlapX < overlapY) {
              const sign = dx >= 0 ? 1 : -1;
              const shift = overlapX * 0.5;
              if (!s.drag || s.drag.i !== i) {
                a.x -= sign * shift;
                a.vx -= sign * 12;
              }
              if (!s.drag || s.drag.i !== j) {
                b.x += sign * shift;
                b.vx += sign * 12;
              }
            } else {
              const sign = dy >= 0 ? 1 : -1;
              const shift = overlapY * 0.5;
              if (!s.drag || s.drag.i !== i) {
                a.y -= sign * shift;
                a.vy -= sign * 12;
              }
              if (!s.drag || s.drag.i !== j) {
                b.y += sign * shift;
                b.vy += sign * 12;
              }
            }
          }
        }
      }

      s.bodies.forEach((b, i) => {
        const el = pillRefs.current[i];
        if (!el) return;
        el.style.setProperty('--x', `${b.x.toFixed(1)}px`);
        el.style.setProperty(
          '--y',
          `${(b.y - s.sizes[i].h / 2).toFixed(1)}px`
        );
      });

      s.raf = requestAnimationFrame(tick);
    };

    w.raf = requestAnimationFrame(tick);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, spread, lift, posKey]);

  const set = useCallback(
    next => {
      if (!next) stopPhysics();
      if (isOpenRef.current === next) return;
      isOpenRef.current = next;
      setOpen(next);
      latest.current.onOpenChange?.(next);
    },
    [stopPhysics]
  );

  useEffect(() => {
    clearTimeout(liveTimer.current);
    if (!open || !physics || latest.current.reduce) {
      stopPhysics();
      return undefined;
    }
    liveTimer.current = setTimeout(
      startPhysics,
      openDuration + (n - 1) * stagger + 80
    );
    return () => clearTimeout(liveTimer.current);
  }, [open, physics, openDuration, stagger, n, startPhysics, stopPhysics]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      latest.current.reduce = mq.matches;
    };
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(
    () => () => {
      clearTimeout(popTimer.current);
      stopPhysics();
    },
    [stopPhysics]
  );

  const pick = (item, i) => {
    latest.current.onSelect?.(item.value, i);
    clearTimeout(popTimer.current);
    setPopped(i);
    popTimer.current = setTimeout(() => setPopped(-1), 320);
    if (closeOnSelect) set(false);
  };

  const pointerAt = e => {
    const r = anchorRef.current?.getBoundingClientRect();
    return r ? { x: e.clientX - r.left, y: e.clientY - r.top } : { x: 0, y: 0 };
  };
  const down = (e, i) => {
    const w = world.current;
    if (!w.live || e.button !== 0) return;
    const b = w.bodies[i];
    if (!b) return;
    const p = pointerAt(e);
    w.drag = {
      i,
      id: e.pointerId,
      dx: b.x - p.x,
      dy: b.y - p.y,
      sx: e.clientX,
      sy: e.clientY,
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };
  const move = (e, i) => {
    const w = world.current;
    const d = w.drag;
    if (!d || d.i !== i || d.id !== e.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) >= DRAG_MIN) {
      d.moved = true;
      e.currentTarget.setAttribute('data-drag', '');
    }
    if (!d.moved) return;
    const b = w.bodies[i];
    const { w: bw, h: bh } = w.sizes[i];
    const z = w.zone;
    const p = pointerAt(e);
    const x = Math.min(z.right - bw / 2, Math.max(z.left + bw / 2, p.x + d.dx));
    const y = Math.min(z.bottom - bh / 2, Math.max(z.top + bh / 2, p.y + d.dy));
    b.vx = (x - b.x) * 35;
    b.vy = (y - b.y) * 35;
    b.x = x;
    b.y = y;
  };
  const up = (e, i, item) => {
    const w = world.current;
    const d = w.drag;
    if (!d || d.i !== i || d.id !== e.pointerId) return;
    w.drag = null;
    e.currentTarget.removeAttribute('data-drag');
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
    if (!d.moved && e.type === 'pointerup') pick(item, i);
  };

  const hover = trigger === 'hover';

  return (
    <div
      className={`folder-float${className ? ` ${className}` : ''}`}
      data-open={open ? '' : undefined}
      data-live={live ? '' : undefined}
      data-physics={physics ? '' : undefined}
      data-trigger={trigger}
      onPointerEnter={hover ? () => set(true) : undefined}
      onPointerLeave={
        hover
          ? () => {
              if (!world.current.drag) set(false);
            }
          : undefined
      }
      onKeyDown={e => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          set(false);
        }
      }}
      style={{
        '--ff-w': `${width}px`,
        '--ff-h': `${height}px`,
        '--ff-r': `${radius}px`,
        '--ff-back': folderColor,
        '--ff-front': frontColor,
        '--ff-paper': paperColor,
        '--ff-item': itemColor,
        '--ff-item-ink': itemTextColor,
        '--ff-label': labelColor,
        '--ff-spread': `${spread}px`,
        '--ff-lift': `${lift}px`,
        '--ff-angle': `${flapAngle}deg`,
        '--ff-rest': `${restAngle}deg`,
        '--ff-open': `${openDuration}ms`,
        '--ff-close': `${Math.round(openDuration * 0.6)}ms`,
        '--ff-stagger': `${stagger}ms`,
        '--ff-n': n,
        '--ff-spring': `cubic-bezier(0.34, ${(1 + bounce * 1.9).toFixed(2)}, 0.64, 1)`,
      }}
    >
      <div ref={anchorRef} className="folder-float__items">
        {list.map((item, i) => {
          const p = pos[i];
          return (
            <button
              key={`${item.value}-${i}`}
              ref={el => {
                pillRefs.current[i] = el;
              }}
              type="button"
              className="folder-float__item"
              tabIndex={open ? 0 : -1}
              aria-hidden={!open}
              data-pop={popped === i ? '' : undefined}
              style={{
                '--i': i,
                '--x': `${p.x.toFixed(1)}px`,
                '--y': `${p.y.toFixed(1)}px`,
                '--r': `${p.r.toFixed(2)}deg`,
              }}
              onPointerDown={e => down(e, i)}
              onPointerMove={e => move(e, i)}
              onPointerUp={e => up(e, i, item)}
              onPointerCancel={e => up(e, i, item)}
              onClick={e => {
                if (!world.current.live || e.detail === 0) pick(item, i);
              }}
            >
              <span className="folder-float__drift">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className="folder-float__folder">
        <span className="folder-float__back" aria-hidden="true" />
        <span className="folder-float__paper" aria-hidden="true" />
        <span className="folder-float__front" aria-hidden="true">
          <span className="folder-float__label">{label}</span>
          <span className="folder-float__sub">{sub}</span>
        </span>
        <button
          type="button"
          className="folder-float__trigger"
          aria-expanded={open}
          aria-label={`${label}, ${sub}`}
          onClick={() => set(!open)}
        />
      </div>
    </div>
  );
}
