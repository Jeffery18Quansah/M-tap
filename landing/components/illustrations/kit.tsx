import type { ReactNode } from "react";

// Shared drawing pieces for the landing page illustrations, so every scene has the same
// flat, friendly style: soft shapes, no outlines, brand yellow and black with warm skin tones.

export const palette = {
  yellow: "#FFCC00",
  yellowSoft: "#FFE27A",
  cream: "#FFF6D6",
  creamDeep: "#FFEAA8",
  ink: "#151515",
  inkSoft: "#2B2B2E",
  inkMuted: "#3D3D42",
  mint: "#18C99A",
  mintSoft: "#C9F1E3",
  blue: "#3977D5",
  blueDeep: "#2F4A7A",
  blueSoft: "#D6E5FA",
  coral: "#F2836B",
  coralSoft: "#FBD3C8",
  white: "#FFFFFF",
  wood: "#EBD3A6",
  woodDark: "#D6B57E",
  shadow: "rgba(0,0,0,0.08)",
};

export const skins = {
  deep: "#5E3A22",
  brown: "#7E4B2A",
  warm: "#9C6239",
  light: "#B97C4E",
};

export type Point = [number, number];

export interface ArmPose {
  elbow: Point;
  hand: Point;
}

export type HairStyle = "short" | "puff" | "wrap" | "bun" | "cap";

interface PersonInterface {
  x: number;
  y: number;
  scale?: number;
  // Mirrors the figure so it faces left.
  flip?: boolean;
  skin: string;
  hair: HairStyle;
  hairColor?: string;
  // Colour of a headwrap or cap.
  wearColor?: string;
  top: string;
  bottom?: string;
  shoes?: string;
  // null leaves the arm out, for scenes that draw and animate it themselves.
  leftArm?: ArmPose | null;
  rightArm?: ArmPose | null;
  // -1 looks left, 1 looks right.
  look?: number;
  // Things held in the hands, drawn under the hands so they look gripped.
  children?: ReactNode;
}

const defaultLeftArm: ArmPose = { elbow: [-52, -195], hand: [-50, -148] };
const defaultRightArm: ArmPose = { elbow: [52, -195], hand: [50, -148] };

export function Arm({ shoulder, pose, sleeve, skin }: { shoulder: Point; pose: ArmPose; sleeve: string; skin: string }) {
  return (
    <g>
      <path d={`M${shoulder.join(" ")}L${pose.elbow.join(" ")}`} stroke={sleeve} strokeWidth={22} strokeLinecap="round" />
      <path d={`M${pose.elbow.join(" ")}L${pose.hand.join(" ")}`} stroke={skin} strokeWidth={15} strokeLinecap="round" />
      {/* the sleeve's cuff */}
      <circle cx={pose.elbow[0]} cy={pose.elbow[1]} r={11} fill={sleeve} />
      <circle cx={pose.elbow[0]} cy={pose.elbow[1]} r={11} fill="#000" opacity={0.12} />
      <circle cx={pose.hand[0]} cy={pose.hand[1]} r={10} fill={skin} />
    </g>
  );
}

// A standing person. Local origin is between the feet; the head top sits about 340 units up.
// Scenes crop the legs behind counters when only the upper body matters.
export function Person({
  x,
  y,
  scale = 1,
  flip = false,
  skin,
  hair,
  hairColor = palette.ink,
  wearColor = palette.yellow,
  top,
  bottom = palette.blueDeep,
  shoes = palette.ink,
  leftArm = defaultLeftArm,
  rightArm = defaultRightArm,
  look = 0,
  children,
}: PersonInterface) {
  const eyeShift = look * 6;

  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      {/* legs and shoes */}
      <rect x={-31} y={-150} width={27} height={144} rx={13} fill={bottom} />
      <rect x={4} y={-150} width={27} height={144} rx={13} fill={bottom} />
      {[-38, 2].map((shoeX) => (
        <g key={shoeX}>
          <path d={`M${shoeX} -4C${shoeX} -14 ${shoeX + 6} -18 ${shoeX + 16} -18C${shoeX + 28} -18 ${shoeX + 36} -12 ${shoeX + 36} -4Z`} fill={shoes} />
          <rect x={shoeX - 1} y={-5} width={38} height={6} rx={3} fill={palette.white} />
        </g>
      ))}

      {/* hair that sits behind the head */}
      {hair === "puff" && <circle cx={0} cy={-312} r={39} fill={hairColor} />}
      {hair === "bun" && <circle cx={0} cy={-338} r={15} fill={hairColor} />}

      {/* body */}
      <path
        d="M-45 -234C-47 -251 -31 -258 -20 -258L20 -258C31 -258 47 -251 45 -234L40 -138C20 -131 -20 -131 -40 -138Z"
        fill={top}
      />
      {/* a little shading down one side and along the hem */}
      <path d="M18 -258C31 -258 47 -251 45 -234L40 -138C33 -136 26 -135 20 -134C26 -170 28 -220 18 -258Z" fill="#000" opacity={0.1} />
      <path d="M-40 -138C-20 -131 20 -131 40 -138L40.6 -150C20 -143 -20 -143 -40.6 -150Z" fill="#000" opacity={0.12} />
      <rect x={-9} y={-274} width={18} height={22} rx={6} fill={skin} />
      <path d="M-15 -259L0 -240L15 -259Z" fill="#000" opacity={0.14} />
      <path d="M-11 -258L0 -244L11 -258Z" fill={skin} />

      {/* head */}
      <circle cx={-26} cy={-294} r={6} fill={skin} />
      <circle cx={26} cy={-294} r={6} fill={skin} />
      <ellipse cx={0} cy={-296} rx={26} ry={29} fill={skin} />
      <circle cx={-15 + eyeShift} cy={-287} r={4.5} fill={palette.coral} opacity={0.35} />
      <circle cx={15 + eyeShift} cy={-287} r={4.5} fill={palette.coral} opacity={0.35} />
      <circle cx={-9 + eyeShift} cy={-298} r={2.8} fill={palette.ink} />
      <circle cx={9 + eyeShift} cy={-298} r={2.8} fill={palette.ink} />
      <path
        d={`M${-7 + eyeShift} -284Q${eyeShift} -278 ${7 + eyeShift} -284`}
        stroke={palette.ink}
        strokeWidth={2.6}
        strokeLinecap="round"
        fill="none"
      />

      {/* hair and headwear in front of the head */}
      {(hair === "short" || hair === "bun") && (
        <path
          d="M-27 -300C-29 -322 -14 -331 0 -331C15 -331 29 -322 27 -300C23 -313 12 -317 0 -317C-12 -317 -23 -313 -27 -300Z"
          fill={hairColor}
        />
      )}
      {hair === "puff" && (
        <path d="M-27 -302C-24 -322 -10 -328 0 -328C12 -328 24 -322 27 -302C18 -314 8 -316 0 -316C-8 -316 -18 -314 -27 -302Z" fill={hairColor} />
      )}
      {hair === "wrap" && (
        <g fill={wearColor}>
          <path d="M-31 -296C-35 -331 -16 -348 0 -348C16 -348 35 -331 31 -296C21 -307 11 -310 0 -310C-11 -310 -21 -307 -31 -296Z" />
          <ellipse cx={16} cy={-348} rx={13} ry={9} transform="rotate(-20 16 -348)" />
        </g>
      )}
      {hair === "cap" && (
        <g fill={wearColor}>
          <path d="M-28 -302C-30 -326 -14 -334 0 -334C15 -334 30 -326 28 -302Z" />
          <rect x={4} y={-306} width={40} height={8} rx={4} />
        </g>
      )}

      {children}

      {leftArm && <Arm shoulder={[-38, -242]} pose={leftArm} sleeve={top} skin={skin} />}
      {rightArm && <Arm shoulder={[38, -242]} pose={rightArm} sleeve={top} skin={skin} />}
    </g>
  );
}

interface PhoneInterface {
  x: number;
  y: number;
  width?: number;
  height?: number;
  rotate?: number;
  // Shows the back with the yellow M-Tap sticker instead of the screen.
  showBack?: boolean;
  // Hide the sticker on the back (for the "stick it on" step).
  showSticker?: boolean;
  children?: ReactNode;
}

// The yellow M-Tap sticker. x/y is its centre.
export function Sticker({ x, y, r = 14 }: { x: number; y: number; r?: number }) {
  const s = r * 0.43;

  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={palette.yellow} />
      <path
        d={`M${x - s} ${y + s * 0.6}L${x - s} ${y - s * 0.6}L${x} ${y + s * 0.15}L${x + s} ${y - s * 0.6}L${x + s} ${y + s * 0.6}`}
        stroke={palette.ink}
        strokeWidth={Math.max(2, r * 0.2)}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

interface CardInterface {
  x: number;
  y: number;
  // Card width; the height follows the real card's 85.6 × 54 mm shape.
  width?: number;
  rotate?: number;
  // "yellow" on light backgrounds, "ink" on the yellow ones.
  tone?: "yellow" | "ink";
}

// The M-Tap card, wallet-sized. x/y is its centre.
export function Card({ x, y, width = 120, rotate = 0, tone = "yellow" }: CardInterface) {
  const height = width * 0.63;
  const face = tone === "yellow" ? palette.yellow : palette.ink;
  const mark = tone === "yellow" ? palette.ink : palette.yellow;
  const u = width / 120; // drawn at 120 wide, then scaled
  const m = 7; // half-size of the M mark

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x={-width / 2} y={-height / 2 + 3 * u} width={width} height={height} rx={9 * u} fill={palette.shadow} />
      <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={9 * u} fill={face} />
      <g transform={`scale(${u})`}>
        {/* the M mark, top left */}
        <path
          d={`M${-44 - m} ${-18 + m * 0.6}L${-44 - m} ${-18 - m * 0.6}L-44 ${-18 + m * 0.15}L${-44 + m} ${-18 - m * 0.6}L${-44 + m} ${-18 + m * 0.6}`}
          stroke={mark}
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
          fill="none"
        />
        {/* contactless symbol, top right, opening to the right */}
        <g transform="translate(40 -18) rotate(90)" stroke={mark} strokeWidth={2.6} strokeLinecap="round" fill="none">
          <path d="M-5 -3a7 7 0 0 1 10 0" />
          <path d="M-9 -8a13 13 0 0 1 18 0" />
          <path d="M-13 -13a19 19 0 0 1 26 0" />
        </g>
        {/* the printed card ID */}
        <rect x={-50} y={14} width={46} height={4.5} rx={2.25} fill={mark} opacity={0.35} />
        <rect x={-50} y={22} width={28} height={4.5} rx={2.25} fill={mark} opacity={0.35} />
      </g>
    </g>
  );
}

// x/y is the phone's centre. Screen content (children) is drawn in phone-local coordinates, origin at the centre.
export function Phone({ x, y, width = 44, height = 80, rotate = 0, showBack = false, showSticker = true, children }: PhoneInterface) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <rect x={-width / 2} y={-height / 2} width={width} height={height} rx={Math.max(9, width * 0.16)} fill={palette.ink} />
      {showBack ? (
        <>
          <circle cx={-width / 2 + width * 0.22} cy={-height / 2 + width * 0.22} r={width * 0.09} fill={palette.inkMuted} />
          {showSticker && <Sticker x={0} y={6} r={width * 0.3} />}
        </>
      ) : (
        <rect x={-width / 2 + 3.5} y={-height / 2 + 5} width={width - 7} height={height - 10} rx={6} fill={palette.white} />
      )}
      {children}
    </g>
  );
}

// The M-Tap counter pod, matching the merchant dashboard's drawing. x/y is the bottom centre.
export function Pod({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x - 160 * scale} ${y - 210 * scale}) scale(${scale})`}>
      <ellipse cx="160" cy="212" rx="100" ry="9" fill={palette.shadow} />
      <rect x="72" y="92" width="176" height="118" rx="30" fill={palette.ink} />
      <rect x="88" y="74" width="144" height="28" rx="14" fill={palette.yellow} />
      <rect x="96" y="118" width="128" height="50" rx="14" fill={palette.inkSoft} />
      <rect x="112" y="134" width="60" height="10" rx="5" fill={palette.yellow} />
      <rect x="112" y="150" width="38" height="6" rx="3" fill={palette.white} opacity=".35" />
      <circle cx="122" cy="188" r="7" fill={palette.inkMuted} />
      <circle cx="160" cy="188" r="7" fill={palette.inkMuted} />
      <circle cx="198" cy="188" r="7" fill={palette.inkMuted} />
    </g>
  );
}

export function Sparkle({ x, y, size = 10, fill = palette.yellow }: { x: number; y: number; size?: number; fill?: string }) {
  const s = size;

  return <path d={`M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`} fill={fill} />;
}

// Two curved lines, the contactless symbol. x/y is the source point; it opens upward.
export function TapWaves({ x, y, color = palette.mint, scale = 1 }: { x: number; y: number; color?: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={color} strokeWidth={5} strokeLinecap="round" fill="none">
      <path d="M-14 -8a18 18 0 0 1 28 0" />
      <path d="M-24 -20a32 32 0 0 1 48 0" />
    </g>
  );
}
