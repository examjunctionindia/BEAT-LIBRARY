"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Gauge, Sparkles, Zap, X, Check, Smartphone, SlidersHorizontal } from "lucide-react";

type AnimationMode = "full" | "balanced" | "lite";
type DeviceInfo = { ram?: number; recommendation: AnimationMode; label: string };

const MODE_STORAGE_KEY = "beat-library-animation-mode";
const modes: { id: AnimationMode; title: string; subtitle: string; description: string; Icon: typeof Sparkles }[] = [
  { id: "full", title: "Full Smooth", subtitle: "Maximum effects", description: "3D depth, animated glow, floating atmosphere, rich transitions and interactive motion.", Icon: Sparkles },
  { id: "balanced", title: "Balanced", subtitle: "Smooth & optimized", description: "A polished mix of motion and visual effects with lighter animation intensity.", Icon: Gauge },
  { id: "lite", title: "Lite", subtitle: "Fastest experience", description: "Minimal motion and decorative effects for a lighter, faster interface.", Icon: Zap },
];

function getDeviceInfo(): DeviceInfo {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const ram = typeof nav.deviceMemory === "number" ? nav.deviceMemory : undefined;
  if (ram !== undefined) {
    const recommendation: AnimationMode = ram <= 4 ? "lite" : ram <= 6 ? "balanced" : "full";
    return { ram, recommendation, label: `${ram}GB RAM detected` };
  }
  const cores = navigator.hardwareConcurrency || 0;
  const recommendation: AnimationMode = cores > 0 && cores <= 4 ? "lite" : cores >= 8 ? "full" : "balanced";
  return { recommendation, label: cores ? "RAM unavailable · estimated from processor" : "Device RAM estimate unavailable" };
}

function applyMode(mode: AnimationMode) {
  const root = document.documentElement;
  root.dataset.animationMode = mode;
  root.classList.remove("anim-mode-full", "anim-mode-balanced", "anim-mode-lite");
  root.classList.add(`anim-mode-${mode}`);
}

export default function AnimationSpeedMode({ placement = "floating" }: { placement?: "floating" | "inline" }) {
  const pathname = usePathname();
  const [mode, setMode] = useState<AnimationMode>("balanced");
  const [open, setOpen] = useState(false);
  const [device, setDevice] = useState<DeviceInfo | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(MODE_STORAGE_KEY);
    const initial: AnimationMode = stored === "full" || stored === "lite" || stored === "balanced" ? stored : "balanced";
    setMode(initial);
    setDevice(getDeviceInfo());
    applyMode(initial);
    setReady(true);
  }, []);

  function chooseMode(next: AnimationMode) {
    setMode(next);
    applyMode(next);
    localStorage.setItem(MODE_STORAGE_KEY, next);
  }

  const reducedMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (placement === "floating" && pathname?.startsWith("/student")) return null;

  return (
    <>
      <div className={`animation-mode-widget ${placement === "inline" ? "animation-mode-inline" : ""}`}>
        <button className="animation-mode-trigger" type="button" onClick={() => setOpen(true)} aria-label="Animation and speed settings">
          <SlidersHorizontal size={17} />
          <span><b>Effects</b><small>{ready ? modes.find((item) => item.id === mode)?.title : "Balanced"}</small></span>
          <span className="animation-mode-trigger-dot" />
        </button>
      </div>

      {mode === "full" && <div className="animation-atmosphere" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>}

      {open && (
        <div className="animation-mode-backdrop" role="presentation" onClick={() => setOpen(false)}>
          <section className="animation-mode-dialog" role="dialog" aria-modal="true" aria-labelledby="animation-mode-title" onClick={(event) => event.stopPropagation()}>
            <div className="animation-mode-modal-top">
              <div className="animation-mode-heading-icon"><SlidersHorizontal size={21} /></div>
              <div className="animation-mode-title-wrap">
                <p className="animation-mode-eyebrow">PERSONALIZE YOUR EXPERIENCE</p>
                <h2 id="animation-mode-title">Animation &amp; Speed Mode</h2>
              </div>
              <button className="animation-mode-close" type="button" onClick={() => setOpen(false)} aria-label="Close settings"><X size={19} /></button>
            </div>
            <p className="animation-mode-intro">Choose the motion and visual effects that feel right on this device.</p>

            <div className="animation-mode-device">
              <Smartphone size={17} />
              <span><b>{device?.label ?? "Checking device…"}</b><small>Suggested: {modes.find((item) => item.id === (device?.recommendation ?? "balanced"))?.title}</small></span>
            </div>

            <div className="animation-mode-options">
              {modes.map(({ id, title, subtitle, description, Icon }) => (
                <button key={id} type="button" className={`animation-mode-option ${mode === id ? "selected" : ""}`} onClick={() => chooseMode(id)} aria-pressed={mode === id}>
                  <span className="animation-mode-option-icon"><Icon size={20} /></span>
                  <span className="animation-mode-option-copy">
                    <b>{title}<small>{subtitle}</small></b>
                    <span>{description}</span>
                    {device?.recommendation === id && <em>Recommended for this device</em>}
                  </span>
                  <span className="animation-mode-check">{mode === id && <Check size={16} />}</span>
                </button>
              ))}
            </div>

            {reducedMotion && <p className="animation-mode-accessibility">Reduced Motion is enabled on your device. Some effects will remain minimized.</p>}
            <p className="animation-mode-footnote">Your choice is saved on this device and applies instantly.</p>
            <button className="animation-mode-done" type="button" onClick={() => setOpen(false)}>Done</button>
          </section>
        </div>
      )}
    </>
  );
}
