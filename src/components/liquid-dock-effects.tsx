import { motion, useReducedMotion } from "framer-motion";

/** Only the backdrop is refracted; labels and hit targets remain ordinary DOM. */
export function LiquidDockBackdrop() {
  return (
    <>
      <svg className="liquid-dock-definitions" aria-hidden="true" focusable="false">
        <defs>
          <filter id="alsaif-dock-refraction" x="-10%" y="-30%" width="120%" height="160%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.035" numOctaves="2" seed="7" result="ripple" />
            <feDisplacementMap in="SourceGraphic" in2="ripple" scale="10" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </defs>
      </svg>
      <span className="liquid-dock-backdrop" aria-hidden="true" />
    </>
  );
}

export function LiquidDockSelection({ active }: { active: boolean }) {
  const reducedMotion = useReducedMotion();
  if (!active) return null;
  return (
    <motion.span
      className="liquid-dock-selection"
      layoutId="alsaif-dock-selection"
      aria-hidden="true"
      transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 32 }}
    />
  );
}