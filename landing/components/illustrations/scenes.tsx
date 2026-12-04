import type { ReactNode } from "react";

import { Card, Person, Phone, Pod, Sparkle, TapWaves, palette, skins } from "./kit";

// Static scenes for the landing page, all drawn with the shared kit.
// Each one is decorative alongside real text, so the label is short.

interface SceneInterface {
  viewBox: string;
  label: string;
  className?: string;
  children: ReactNode;
}

function Scene({ viewBox, label, className, children }: SceneInterface) {
  return (
    <svg viewBox={viewBox} className={className} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

// A soft drop shadow under floating cards.
function CardShadow({ x, y, width, height, rx }: { x: number; y: number; width: number; height: number; rx: number }) {
  return <rect x={x} y={y + 8} width={width} height={height} rx={rx} fill="rgba(0,0,0,0.07)" />;
}

// ---------------------------------------------------------------- how it works

export function StepCardScene({ className }: { className?: string }) {
  // A few QR "pixels" for the code printed on the packaging.
  const qrDots = [
    [0, 3], [1, 4], [3, 0], [3, 2], [4, 4], [4, 1], [2, 3], [5, 3], [3, 5], [5, 5], [0, 5], [2, 5],
  ];

  return (
    <Scene viewBox="0 0 400 300" label="An M-Tap card being taken out of its packaging, with the QR code on the back." className={className}>
      <circle cx="200" cy="160" r="120" fill={palette.creamDeep} />

      {/* the packaging, with the QR code that opens the linking page */}
      <g transform="rotate(-8 130 180)">
        <CardShadow x={52} y={84} width={150} height={196} rx={16} />
        <rect x="52" y="84" width="150" height="196" rx="16" fill={palette.white} />
        <rect x="70" y="102" width="114" height="74" rx="9" fill={palette.cream} stroke={palette.creamDeep} strokeWidth="3" strokeDasharray="5 5" />
        {[[72, 196], [116, 196], [72, 240]].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width="26" height="26" rx="4" fill={palette.ink} />
            <rect x={x + 6} y={y + 6} width="14" height="14" rx="2" fill={palette.white} />
          </g>
        ))}
        {qrDots.map(([col, row]) => (
          <rect key={`${col}-${row}`} x={104 + col * 7} y={228 + row * 7} width="6" height="6" rx="1" fill={palette.ink} />
        ))}
        <rect x="150" y="200" width="36" height="6" rx="3" fill={palette.ink} opacity=".2" />
        <rect x="150" y="212" width="26" height="6" rx="3" fill={palette.ink} opacity=".2" />
      </g>

      {/* the hand lifting the card out */}
      <path d="M440 40L356 92" stroke={palette.coral} strokeWidth="46" strokeLinecap="round" />
      <path d="M356 92L306 118" stroke={skins.brown} strokeWidth="32" strokeLinecap="round" />
      <Card x={238} y={134} width={130} rotate={-16} />
      <ellipse cx="300" cy="120" rx="24" ry="19" fill={skins.brown} />
      <ellipse cx="284" cy="112" rx="8" ry="15" transform="rotate(40 284 112)" fill={skins.brown} />

      <path d="M178 150Q196 160 206 150" stroke={palette.ink} strokeWidth="3" strokeLinecap="round" strokeDasharray="2 7" fill="none" />
      <Sparkle x={340} y={200} size={12} />
      <Sparkle x={300} y={250} size={8} fill={palette.mint} />
      <Sparkle x={60} y={64} size={9} fill={palette.mint} />
    </Scene>
  );
}

interface StepLinkSceneInterface {
  className?: string;
  // "code": Paystack's SMS code. "fee": the GH₵ 1.00 MoMo prompt that links the tag.
  variant?: "code" | "fee";
}

export function StepLinkScene({ className, variant = "code" }: StepLinkSceneInterface) {
  return (
    <Scene
      viewBox="0 0 400 300"
      label={
        variant === "code"
          ? "A customer receives a 6-digit code by SMS from Paystack."
          : "A customer approves a GH₵ 1.00 mobile money prompt with their PIN."
      }
      className={className}
    >
      <circle cx="170" cy="170" r="120" fill={palette.creamDeep} />

      <Person
        x={140}
        y={455}
        scale={0.95}
        skin={skins.warm}
        hair="bun"
        top={palette.blue}
        look={0.2}
        leftArm={{ elbow: [-54, -186], hand: [-22, -184] }}
        rightArm={{ elbow: [54, -186], hand: [22, -184] }}
      >
        <Phone x={0} y={-204} width={46} height={80}>
          <rect x="-16" y="-28" width="32" height="8" rx="4" fill={palette.yellow} />
          <rect x="-16" y="-14" width="22" height="5" rx="2.5" fill={palette.ink} opacity=".25" />
          <rect x="-16" y="-4" width="28" height="5" rx="2.5" fill={palette.ink} opacity=".25" />
        </Phone>
      </Person>

      {/* the SMS, or the MoMo prompt */}
      <CardShadow x={222} y={50} width={160} height={100} rx={20} />
      <rect x="222" y="50" width="160" height="100" rx="20" fill={palette.white} />
      <path d="M236 140L214 170L262 148Z" fill={palette.white} />
      {variant === "code" ? (
        <>
          <text x="242" y="80" fontSize="13" fontWeight="700" fill={palette.ink} fontFamily="inherit">
            Paystack
          </text>
          <text x="242" y="100" fontSize="12" fill={palette.inkMuted} fontFamily="inherit">
            Your code is
          </text>
          <text x="242" y="132" fontSize="26" fontWeight="700" letterSpacing="3" fill={palette.ink} fontFamily="inherit">
            482 190
          </text>
        </>
      ) : (
        <>
          <text x="242" y="80" fontSize="12" fill={palette.inkMuted} fontFamily="inherit">
            Pay M-Tap
          </text>
          <text x="242" y="106" fontSize="24" fontWeight="700" fill={palette.ink} fontFamily="inherit">
            GH₵ 1.00
          </text>
          {[0, 1, 2, 3].map((dot) => (
            <circle key={dot} cx={248 + dot * 18} cy={128} r={6} fill={palette.ink} />
          ))}
        </>
      )}

      <Sparkle x={360} y={190} size={12} />
      <Sparkle x={62} y={92} size={9} fill={palette.mint} />
    </Scene>
  );
}

export function StepTapScene({ className }: { className?: string }) {
  return (
    <Scene viewBox="0 0 400 300" label="A customer taps their M-Tap card on the counter pod and enters their MoMo PIN." className={className}>
      <circle cx="230" cy="150" r="120" fill={palette.creamDeep} />

      <rect x="190" y="228" width="214" height="14" rx="6" fill={palette.woodDark} />
      <rect x="196" y="240" width="208" height="70" fill={palette.wood} />
      <Pod x={322} y={232} scale={0.46} />
      <TapWaves x={290} y={170} scale={0.8} />

      <Person
        x={112}
        y={432}
        scale={0.9}
        skin={skins.deep}
        hair="short"
        top={palette.coral}
        bottom={palette.ink}
        look={0.7}
        rightArm={{ elbow: [88, -238], hand: [131, -266] }}
      />
      <Card x={252} y={172} width={58} rotate={-14} />
      <circle cx="230" cy="192.6" r="10.4" fill={skins.deep} />

      {/* the PIN prompt */}
      <CardShadow x={252} y={24} width={136} height={66} rx={16} />
      <rect x="252" y="24" width="136" height="66" rx="16" fill={palette.white} />
      <text x="268" y="50" fontSize="12" fill={palette.inkMuted} fontFamily="inherit">
        Enter MoMo PIN
      </text>
      {[0, 1, 2, 3].map((dot) => (
        <circle key={dot} cx={274 + dot * 18} cy="70" r="6" fill={palette.ink} />
      ))}
      <Sparkle x={60} y={70} size={11} />
    </Scene>
  );
}

// ---------------------------------------------------------------- the two apps

export function WalletScene({ className }: { className?: string }) {
  return (
    <Scene viewBox="0 0 400 300" label="A customer checks their M-Tap wallet on their phone." className={className}>
      <circle cx="190" cy="170" r="125" fill={palette.white} opacity=".55" />

      <Person
        x={140}
        y={470}
        skin={skins.warm}
        hair="cap"
        wearColor={palette.yellow}
        top={palette.ink}
        look={0.6}
        rightArm={{ elbow: [74, -205], hand: [72, -282] }}
      >
        <Phone x={80} y={-320} width={46} height={84} rotate={8}>
          <rect x="-16" y="-30" width="32" height="12" rx="4" fill={palette.yellow} />
          <rect x="-16" y="-12" width="32" height="7" rx="3.5" fill={palette.ink} opacity=".2" />
          <rect x="-16" y="0" width="24" height="7" rx="3.5" fill={palette.ink} opacity=".2" />
          <rect x="-16" y="12" width="28" height="7" rx="3.5" fill={palette.ink} opacity=".2" />
        </Phone>
      </Person>

      <CardShadow x={244} y={60} width={140} height={58} rx={16} />
      <rect x="244" y="60" width="140" height="58" rx="16" fill={palette.white} />
      {/* a small M-Tap card */}
      <rect x="254" y="80" width="28" height="18" rx="3.5" fill={palette.yellow} />
      <rect x="254" y="84" width="28" height="3.5" fill={palette.ink} opacity=".85" />
      <text x="288" y="85" fontSize="12" fontWeight="700" fill={palette.ink} fontFamily="inherit">
        My card
      </text>
      <text x="288" y="102" fontSize="11" fontWeight="600" fill="#159B72" fontFamily="inherit">
        Active
      </text>
      <rect x="350" y="82" width="24" height="14" rx="7" fill={palette.mint} />
      <circle cx="366" cy="89" r="5" fill={palette.white} />

      <CardShadow x={244} y={130} width={140} height={58} rx={16} />
      <rect x="244" y="130" width="140" height="58" rx="16" fill={palette.white} />
      <text x="262" y="155" fontSize="12" fontWeight="700" fill={palette.ink} fontFamily="inherit">
        Legon Canteen
      </text>
      <text x="262" y="173" fontSize="11" fill={palette.inkMuted} fontFamily="inherit">
        GH₵ 8.50 · Paid
      </text>
      <Sparkle x={70} y={84} size={11} />
    </Scene>
  );
}

export function MerchantScene({ className }: { className?: string }) {
  return (
    <Scene viewBox="0 0 400 300" label="A vendor sees a payment arrive at her counter." className={className}>
      <circle cx="220" cy="160" r="125" fill={palette.white} opacity=".55" />

      <Person
        x={252}
        y={400}
        scale={0.92}
        skin={skins.brown}
        hair="wrap"
        wearColor={palette.yellow}
        top={palette.coral}
        look={-0.5}
        leftArm={{ elbow: [-68, -205], hand: [-100, -196] }}
        rightArm={{ elbow: [58, -200], hand: [36, -186] }}
      />

      <rect x="36" y="232" width="340" height="14" rx="6" fill={palette.woodDark} />
      <rect x="42" y="246" width="328" height="60" fill={palette.wood} />
      <Pod x={150} y={236} scale={0.5} />

      {/* a tablet showing the day so far */}
      <path d="M340 232L346 204L358 204L364 232Z" fill={palette.ink} />
      <rect x="312" y="150" width="78" height="58" rx="9" fill={palette.ink} />
      <rect x="317" y="155" width="68" height="48" rx="5" fill={palette.white} />
      {[10, 18, 14, 26, 22].map((height, index) => (
        <rect key={index} x={324 + index * 11} y={196 - height} width="7" height={height} rx="2" fill={palette.yellow} />
      ))}

      <CardShadow x={92} y={104} width={124} height={38} rx={19} />
      <rect x="92" y="104" width="124" height="38" rx="19" fill={palette.ink} />
      <text x="112" y="128" fontSize="13" fontWeight="700" fill={palette.white} fontFamily="inherit">
        + GH₵ 25.00
      </text>
      <Sparkle x={58} y={70} size={11} />
    </Scene>
  );
}

// ---------------------------------------------------------------- security

// The customer shields their phone while typing the PIN; the vendor, behind the counter, isn't looking.
export function SecurityScene({ className }: { className?: string }) {
  return (
    <Scene viewBox="0 0 400 300" label="A customer covers their phone while typing their PIN, out of the vendor's sight." className={className}>
      <circle cx="210" cy="170" r="125" fill={palette.white} opacity=".55" />

      {/* the vendor, looking away, busy with the next order */}
      <Person
        x={92}
        y={390}
        scale={0.72}
        skin={skins.deep}
        hair="wrap"
        wearColor={palette.coral}
        top={palette.blue}
        look={-1}
        leftArm={{ elbow: [-60, -206], hand: [-84, -222] }}
      >
        <path d="M-118 -236h44l-6 22h-32Z" fill={palette.woodDark} />
        <circle cx="-104" cy="-240" r="9" fill={palette.coral} />
        <circle cx="-88" cy="-240" r="9" fill={palette.yellow} />
      </Person>
      <rect x="0" y="246" width="190" height="13" rx="6" fill={palette.woodDark} />
      <rect x="0" y="258" width="184" height="50" fill={palette.wood} />
      <Pod x={152} y={250} scale={0.36} />

      {/* the customer, one hand cupped over the phone */}
      <Person
        x={268}
        y={470}
        skin={skins.light}
        hair="short"
        top={palette.mint}
        bottom={palette.ink}
        look={0.1}
        leftArm={{ elbow: [-54, -176], hand: [-18, -166] }}
        rightArm={{ elbow: [66, -200], hand: [22, -236] }}
      >
        <Phone x={0} y={-194} width={50} height={88} rotate={-6}>
          <rect x="-15" y="-26" width="30" height="6" rx="3" fill={palette.ink} opacity=".25" />
          {[-14, -4.7, 4.7, 14].map((x) => (
            <circle key={x} cx={x} cy={-2} r={3.6} fill={palette.ink} />
          ))}
          <rect x="-15" y="14" width="30" height="16" rx="5" fill={palette.yellow} />
        </Phone>
      </Person>

      <Sparkle x={358} y={92} size={11} />
      <Sparkle x={196} y={60} size={8} fill={palette.mint} />
    </Scene>
  );
}

// ---------------------------------------------------------------- places

export function CanteenScene({ className }: { className?: string }) {
  return (
    <Scene viewBox="0 0 320 220" label="A student pays for lunch at a campus canteen." className={className}>
      <circle cx="160" cy="120" r="96" fill={palette.white} opacity=".6" />
      <rect x="196" y="150" width="124" height="10" rx="5" fill={palette.woodDark} />
      <rect x="200" y="160" width="120" height="60" fill={palette.wood} />
      <Pod x={262} y={152} scale={0.32} />

      <Person
        x={112}
        y={290}
        scale={0.62}
        skin={skins.warm}
        hair="puff"
        top={palette.blue}
        bottom={palette.ink}
        look={0.5}
        leftArm={{ elbow: [-58, -206], hand: [-56, -194] }}
        rightArm={{ elbow: [58, -206], hand: [56, -194] }}
      >
        <rect x="-66" y="-198" width="132" height="10" rx="5" fill={palette.woodDark} />
        <path d="M-34 -198a28 24 0 0 0 56 0Z" fill={palette.white} />
        <path d="M-14 -230q6 -10 0 -18M2 -232q6 -10 0 -18" stroke={palette.inkMuted} strokeWidth="4" strokeLinecap="round" fill="none" />
      </Person>
    </Scene>
  );
}

export function TrotroScene({ className }: { className?: string }) {
  return (
    <Scene viewBox="0 0 320 220" label="A trotro mate takes fares with a counter pod." className={className}>
      <circle cx="160" cy="110" r="96" fill={palette.white} opacity=".6" />
      <rect x="10" y="196" width="300" height="5" rx="2.5" fill={palette.ink} opacity=".12" />

      {/* minibus */}
      <rect x="24" y="74" width="220" height="104" rx="24" fill={palette.yellow} />
      {[44, 92, 140].map((x) => (
        <rect key={x} x={x} y="90" width="40" height="34" rx="8" fill={palette.blueSoft} />
      ))}
      <rect x="190" y="90" width="42" height="40" rx="10" fill={palette.blueSoft} />
      <rect x="24" y="142" width="220" height="8" fill={palette.ink} />
      {[74, 196].map((x) => (
        <g key={x}>
          <circle cx={x} cy="180" r="20" fill={palette.ink} />
          <circle cx={x} cy="180" r="8" fill={palette.inkMuted} />
        </g>
      ))}

      <Person
        x={280}
        y={214}
        scale={0.5}
        skin={skins.deep}
        hair="cap"
        wearColor={palette.mint}
        top={palette.ink}
        bottom={palette.blueDeep}
        look={-0.5}
        leftArm={{ elbow: [-62, -214], hand: [-70, -250] }}
      >
        <Pod x={-74} y={-246} scale={0.36} />
      </Person>
    </Scene>
  );
}

export function MarketScene({ className }: { className?: string }) {
  return (
    <Scene viewBox="0 0 320 220" label="A market vendor sells tomatoes and accepts M-Tap." className={className}>
      <circle cx="160" cy="110" r="96" fill={palette.white} opacity=".6" />

      <Person
        x={160}
        y={256}
        scale={0.6}
        skin={skins.deep}
        hair="wrap"
        wearColor={palette.mint}
        top={palette.yellow}
        look={0.2}
        leftArm={{ elbow: [-58, -196], hand: [-42, -176] }}
        rightArm={{ elbow: [58, -196], hand: [42, -176] }}
      />

      <rect x="24" y="150" width="272" height="10" rx="5" fill={palette.woodDark} />
      <rect x="40" y="160" width="10" height="60" fill={palette.woodDark} />
      <rect x="270" y="160" width="10" height="60" fill={palette.woodDark} />

      <circle cx="78" cy="132" r="12" fill={palette.coral} />
      <circle cx="100" cy="128" r="13" fill={palette.coral} />
      <circle cx="120" cy="134" r="11" fill={palette.coral} />
      <path d="M58 136h82l-8 14h-66Z" fill={palette.woodDark} />
      <path d="M62 140h74" stroke={palette.wood} strokeWidth="3" />

      <Pod x={236} y={152} scale={0.3} />
      <TapWaves x={236} y={104} scale={0.55} />
    </Scene>
  );
}

