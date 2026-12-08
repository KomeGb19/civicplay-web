"use client";

import {
  useRef,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { CARD_QUESTIONS } from "@/lib/card-questions";
import { useFitScale } from "@/components/cards/useFitScale";

/* ------------------------------ dimensions ------------------------------- */

const STAGE_W = 560;
const STAGE_H = 460;

const CW = 124; // card width
const CH = 176; // card height

const BW = 140; // box width
const BH = 212; // box height
const BD = 58; // box depth
const LID_H = 58; // height of the lid part of the box

const DECK_LAYERS = 14;

/* -------------------------------- helpers -------------------------------- */

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);

type Face = "front" | "back" | "left" | "right" | "top" | "bottom";

function faceStyle(face: Face, w: number, h: number, d: number): CSSProperties {
  switch (face) {
    case "front":
      return { width: w, height: h, left: -w / 2, top: -h / 2, transform: `translateZ(${d / 2}px)` };
    case "back":
      return { width: w, height: h, left: -w / 2, top: -h / 2, transform: `rotateY(180deg) translateZ(${d / 2}px)` };
    case "right":
      return { width: d, height: h, left: -d / 2, top: -h / 2, transform: `rotateY(90deg) translateZ(${w / 2}px)` };
    case "left":
      return { width: d, height: h, left: -d / 2, top: -h / 2, transform: `rotateY(-90deg) translateZ(${w / 2}px)` };
    case "top":
      return { width: w, height: d, left: -w / 2, top: -d / 2, transform: `rotateX(90deg) translateZ(${h / 2}px)` };
    case "bottom":
      return { width: w, height: d, left: -w / 2, top: -d / 2, transform: `rotateX(-90deg) translateZ(${h / 2}px)` };
  }
}

/** A six-faced box centred on its own origin. Each face takes a class and optional content. */
function Cuboid({
  w,
  h,
  d,
  faces,
  style,
}: {
  w: number;
  h: number;
  d: number;
  faces: Partial<Record<Face, { className: string; children?: ReactNode }>>;
  style?: CSSProperties;
}) {
  return (
    <div className="cp3d-abs" style={{ width: 0, height: 0, ...style }}>
      {(Object.keys(faces) as Face[]).map((f) => (
        <div
          key={f}
          className={`cp3d-face ${faces[f]!.className}`}
          style={faceStyle(f, w, h, d)}
        >
          {faces[f]!.children}
        </div>
      ))}
    </div>
  );
}

function Wordmark({ size, tagline = false }: { size: number; tagline?: boolean }) {
  return (
    <div className="cp3d-wm" style={{ fontSize: size }}>
      <span>Civic</span>
      <span>Play</span>
      {tagline ? <small>Game for Civic Engagement</small> : null}
    </div>
  );
}

/** The box artwork, cropped so the lid and tray line up when closed. */
function BoxArt({ offsetTop, width, left = 0 }: { offsetTop: number; width: number; left?: number }) {
  return (
    <div className="cp3d-boxart" style={{ top: -offsetTop, height: BH, width, left }}>
      <div className="cp3d-boxcircle" />
      <div className="cp3d-boxlogo">
        <Wordmark size={36} tagline />
      </div>
    </div>
  );
}

function PlayingCard({ n, q }: { n: number; q: string }) {
  return (
    <div className="cp3d-abs" style={{ width: CW, height: CH }}>
      <div className="cp3d-face cp3d-cfront" style={{ width: CW, height: CH }}>
        <p className="cp3d-q">{q}</p>
        <div className="cp3d-cfoot">
          <span className="cp3d-num">{n}</span>
          <i className="cp3d-mark" />
        </div>
      </div>
      <div
        className="cp3d-face cp3d-cback"
        style={{ width: CW, height: CH, transform: "rotateY(180deg)" }}
      >
        <Wordmark size={22} />
      </div>
    </div>
  );
}

/* --------------------------------- scene --------------------------------- */

type CardGame3DProps = {
  /** 0 = box closed, 1 = box open with the cards fanned out */
  t?: number;
  /** Tilt the scene towards the pointer */
  interactive?: boolean;
  /** Gentle floating loop */
  idle?: boolean;
  className?: string;
  style?: CSSProperties;
};

export function CardGame3D({
  t = 1,
  interactive = false,
  idle = true,
  className,
  style,
}: CardGame3DProps) {
  const { ref, scale } = useFitScale(STAGE_W);
  const tiltRef = useRef<HTMLDivElement>(null);

  // Phases of the animation
  const moveT = ease(t / 0.5);
  const lidT = ease(t / 0.28);
  const riseT = ease((t - 0.14) / 0.38);
  const fanT = ease((t - 0.38) / 0.55);
  const deckT = ease((t - 0.3) / 0.45);

  // Box
  const boxX = lerp(280, 128, moveT);
  const boxY = lerp(236, 214, moveT);
  const boxRotY = lerp(-14, -30, moveT);
  const boxRotX = lerp(-6, -10, moveT);
  const boxRotZ = lerp(0, -4, moveT);
  const lift = lidT * 50;

  // Fan
  const FAN_X = 380;
  const FAN_Y = 384;
  const N = CARD_QUESTIONS.length;
  const mid = (N - 1) / 2;

  // Deck
  const deckX = lerp(boxX, 200, deckT);
  const deckY = lerp(boxY + 20, 404, deckT);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || !tiltRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    tiltRef.current.style.setProperty("--ry", `${px * 14}deg`);
    tiltRef.current.style.setProperty("--rx", `${-py * 10}deg`);
  };
  const onLeave = () => {
    tiltRef.current?.style.setProperty("--ry", "0deg");
    tiltRef.current?.style.setProperty("--rx", "0deg");
  };

  return (
    <div
      ref={ref}
      className={`cp3d-fit ${className ?? ""}`}
      style={{ height: STAGE_H * scale, ...style }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      role="img"
      aria-label="The Civic Play card game: a green box and a fan of question cards"
    >
      <style>{CSS}</style>
      <div className="cp3d-stage" style={{ transform: `scale(${scale})` }}>
        <div ref={tiltRef} className="cp3d-tilt">
          <div className={`cp3d-float ${idle ? "" : "cp3d-still"}`}>
            {/* floor shadows */}
            <div
              className="cp3d-shadow"
              style={{ left: boxX - 95, top: boxY + BH / 2 + 8, width: 190, height: 34, opacity: 0.55 }}
            />
            <div
              className="cp3d-shadow"
              style={{ left: deckX - 80, top: deckY + 36, width: 160, height: 28, opacity: deckT * 0.5 }}
            />
            <div
              className="cp3d-shadow"
              style={{ left: FAN_X - 120, top: FAN_Y + 4, width: 240, height: 26, opacity: riseT * 0.45 }}
            />

            {/* deck of card backs */}
            <div
              className="cp3d-abs"
              style={{
                left: deckX,
                top: deckY,
                width: 0,
                height: 0,
                opacity: clamp01(deckT * 2.5),
                transform: `rotateX(58deg) rotateZ(${lerp(0, -14, deckT)}deg) scale(${lerp(0.7, 1, deckT)})`,
              }}
            >
              {Array.from({ length: DECK_LAYERS }).map((_, k) => (
                <div
                  key={k}
                  className="cp3d-face cp3d-cback cp3d-deck"
                  style={{
                    width: CW,
                    height: CH,
                    left: -CW / 2,
                    top: -CH / 2,
                    transform: `translateZ(${k * 1.7}px)`,
                  }}
                >
                  {k === DECK_LAYERS - 1 ? <Wordmark size={22} /> : null}
                </div>
              ))}
            </div>

            {/* fan of question cards */}
            {CARD_QUESTIONS.map((c, i) => {
              const k = (i - mid) / mid; // -1 … 1
              const angle = k * 50 * fanT;
              const startX = boxX - FAN_X;
              const startY = boxY - 70 - (FAN_Y - CH / 2);
              const dx = lerp(startX, 0, riseT);
              const dy = lerp(startY, 0, riseT);
              const dz = lerp(-70, 0, riseT) + i * 1.6;
              return (
                <div
                  key={c.n}
                  className="cp3d-abs"
                  style={{
                    left: FAN_X - CW / 2,
                    top: FAN_Y - CH,
                    width: CW,
                    height: CH,
                    transformOrigin: "50% 100%",
                    opacity: clamp01(riseT * 3),
                    transform: `translate3d(${dx}px, ${dy}px, ${dz}px) rotateZ(${angle}deg) scale(${lerp(0.6, 1, riseT)})`,
                  }}
                >
                  <PlayingCard n={c.n} q={c.q} />
                </div>
              );
            })}

            {/* the box */}
            <div
              className="cp3d-abs"
              style={{
                left: boxX,
                top: boxY,
                width: 0,
                height: 0,
                transform: `rotateX(${boxRotX}deg) rotateY(${boxRotY}deg) rotateZ(${boxRotZ}deg)`,
              }}
            >
              {/* tray */}
              <Cuboid
                w={BW}
                h={BH - LID_H}
                d={BD}
                style={{ transform: `translateY(${BH / 2 - (BH - LID_H) / 2}px)` }}
                faces={{
                  front: { className: "cp3d-boxface", children: <BoxArt offsetTop={LID_H} width={BW} /> },
                  back: { className: "cp3d-boxside" },
                  left: { className: "cp3d-boxside" },
                  right: { className: "cp3d-boxside" },
                  bottom: { className: "cp3d-boxside" },
                  top: {
                    className: "cp3d-boxinside",
                    children: <div className="cp3d-cardtops" />,
                  },
                }}
              />
              {/* lid */}
              <Cuboid
                w={BW + 4}
                h={LID_H}
                d={BD + 4}
                style={{
                  transform: `translate3d(${lift * 0.12}px, ${-BH / 2 + LID_H / 2 - lift}px, 0) rotateZ(${-lidT * 5}deg)`,
                }}
                faces={{
                  front: { className: "cp3d-boxface", children: <BoxArt offsetTop={0} width={BW} left={2} /> },
                  back: { className: "cp3d-boxside" },
                  left: { className: "cp3d-boxside" },
                  right: { className: "cp3d-boxside" },
                  top: { className: "cp3d-boxtop" },
                  bottom: { className: "cp3d-boxinside" },
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- CSS ---------------------------------- */

const CSS = `
.cp3d-fit{position:relative;width:100%;overflow:visible}
.cp3d-stage{position:absolute;left:0;top:0;width:${STAGE_W}px;height:${STAGE_H}px;transform-origin:0 0;perspective:1500px;perspective-origin:50% 38%}
.cp3d-tilt{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .25s ease-out}
.cp3d-float{position:absolute;inset:0;transform-style:preserve-3d;animation:cp3d-float 7s ease-in-out infinite}
.cp3d-still{animation:none}
@keyframes cp3d-float{0%,100%{transform:translateY(0) rotateY(-2deg)}50%{transform:translateY(-9px) rotateY(2deg)}}
.cp3d-abs{position:absolute;transform-style:preserve-3d}
.cp3d-face{position:absolute;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.cp3d-shadow{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.65),rgba(0,0,0,0));filter:blur(4px);transform:translateZ(-60px)}

.cp3d-wm{font-family:var(--font-cal),var(--font-syne),system-ui,sans-serif;font-weight:800;color:#fff;text-transform:uppercase;text-align:center;line-height:.86;letter-spacing:-.02em;transform:rotate(-6deg);-webkit-text-stroke:.05em #fff;paint-order:stroke fill;text-shadow:0 .06em 0 rgba(0,0,0,.28)}
.cp3d-wm span{display:block}
.cp3d-wm small{display:block;margin-top:.5em;font-family:var(--font-dm),system-ui,sans-serif;font-weight:500;font-size:.2em;letter-spacing:.02em;text-transform:none;-webkit-text-stroke:0;text-shadow:none;opacity:.85;transform:rotate(0)}

.cp3d-boxface{background:linear-gradient(135deg,#2c8f46 0%,#17622d 42%,#0a3318 100%);border:1px solid rgba(255,255,255,.14)}
.cp3d-boxart{position:absolute}
.cp3d-boxcircle{position:absolute;left:50%;top:50%;width:112px;height:112px;margin:-56px 0 0 -56px;border-radius:50%;background:rgba(255,255,255,.07)}
.cp3d-boxlogo{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);display:flex;justify-content:center}
.cp3d-boxside{background:linear-gradient(90deg,#0d4a22,#0a3a1a);border:1px solid rgba(255,255,255,.08)}
.cp3d-boxtop{background:linear-gradient(135deg,#2f9a4d,#176a2f);border:1px solid rgba(255,255,255,.14)}
.cp3d-boxinside{background:#05200e}
.cp3d-cardtops{position:absolute;inset:7px;background:repeating-linear-gradient(90deg,#b8dfa4 0 3px,#a3cc8f 3px 4px);border-radius:2px}

.cp3d-cfront{background:linear-gradient(160deg,#c3e5ae,#b0d79b);border-radius:7px;box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 0 0 1px rgba(40,90,40,.25);color:#0b1a0b}
.cp3d-q{position:absolute;left:11px;right:11px;top:14px;bottom:34px;margin:0;display:flex;align-items:center;justify-content:center;text-align:center;font-family:var(--font-dm),system-ui,sans-serif;font-weight:800;font-size:10.5px;line-height:1.28}
.cp3d-cfoot{position:absolute;left:0;right:0;bottom:9px;display:flex;flex-direction:column;align-items:center;gap:3px}
.cp3d-num{font-family:var(--font-dm),system-ui,sans-serif;font-weight:700;font-size:7px;color:#1d3a1d}
.cp3d-mark{display:block;width:13px;height:13px;border-radius:50%;background:#0d4a22;box-shadow:inset 0 0 0 2px #c3e5ae,inset 0 0 0 4px #0d4a22}
.cp3d-cback{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.08) 0 34%,transparent 35%),linear-gradient(160deg,#0f4220,#06220f);border-radius:7px;box-shadow:0 0 0 1px rgba(255,255,255,.1) inset;display:flex;align-items:center;justify-content:center}
.cp3d-deck{box-shadow:0 0 0 1px rgba(160,220,170,.28) inset}

@media (prefers-reduced-motion: reduce){.cp3d-float{animation:none}.cp3d-tilt{transition:none}}
`;
