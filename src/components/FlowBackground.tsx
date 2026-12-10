/**
 * Full-screen animated background from the orange "flow" artwork (public/bg/orange-flow.jpg).
 * Two copies of the artwork drift, turn and breathe against each other (the top copy is
 * mirrored and screen-blended), and a soft light sweeps across now and then, so the
 * curves seem to flow. A theme tint on top keeps text readable: soft grey in dark mode
 * (no black), warm cream in light mode. CSS only, transform/opacity animations; still
 * under reduced motion. Replaces the Three.js water (RiverBackground) in App.tsx.
 */
import type { CSSProperties } from "react";

const art = `${import.meta.env.BASE_URL}bg/orange-flow.jpg`;

export default function FlowBackground() {
  const style = { "--flow-art": `url(${art})` } as CSSProperties;
  return (
    <div className="flow-bg" aria-hidden="true" style={style}>
      <div className="flow-layer flow-a" />
      <div className="flow-layer flow-b" />
      <div className="flow-sweep" />
      <div className="flow-tint" />
    </div>
  );
}
