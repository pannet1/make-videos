import React from 'react';
import {
  Audio,
  Fill,
  Sequence,
  Series,
  interpolate,
  staticFile,
  useFrame,
} from '@rendiv/core';

const VIDEO_ID = 'bathroom-pattern';
const TOTAL_FRAMES = 2852;
const FPS = 30;

const VO_START = [0, 590, 1226, 1720, 2356];
const VO_LEN = [590, 636, 494, 636, 496];
const VO = (n: number): string => `${VIDEO_ID}/vo/${String(n).padStart(2, '0')}.mp3`;

// ————————————————————————————————————————————————————————————————
// Palette inspired by learn-esp32.vercel.app:
// Warm tactile drafting canvas, rich charcoal ink, brushed brass & golden light
// ————————————————————————————————————————————————————————————————
const FONT = '"Barlow", "Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const BG_CANVAS = '#f8f1e6';        // learn-esp32 warm parchment
const BG_NIGHT = '#141824';         // midnight ambient slate
const CARD_LIGHT = 'rgba(255, 251, 245, 0.95)';
const CARD_BORDER = '#e5d8c5';
const INK_PRIMARY = '#2b261f';
const INK_MUTED = '#685f52';
const INK_SUBTLE = '#988e80';

const WOOD_OAK_LIGHT = '#c49a62';
const WOOD_OAK_DARK = '#825928';
const BRASS_GOLD = '#d4af37';
const LIGHT_GOLD_CORE = '#fff6d6';
const LIGHT_GOLD_GLOW = '#ffd98a';
const SAFE_EMERALD = '#10b981';
const DANGER_ROSE = '#f43f5e';

const spring01 = (frame: number, duration: number = 22): number => {
  if (frame <= 0) return 0;
  const t = Math.min(1, frame / duration);
  const back = 1 + 1.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2);
  return Math.max(0, Math.min(1, back));
};

// ————————————————————————————————————————————————————————————————
// Shared Learn-ESP32 Style Header
// ————————————————————————————————————————————————————————————————
const HeaderBar: React.FC<{ chapterIndex: number; chapterTitle: string; dark?: boolean }> = ({
  chapterIndex,
  chapterTitle,
  dark = false,
}) => {
  const frame = useFrame();
  const currentTotal = frame + VO_START[chapterIndex];
  const progress = interpolate(currentTotal, [0, TOTAL_FRAMES], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 80,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 64px',
        zIndex: 50,
        fontFamily: FONT,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: dark ? 'rgba(30, 36, 52, 0.9)' : CARD_LIGHT,
            border: `1px solid ${dark ? 'rgba(255,255,255,0.14)' : CARD_BORDER}`,
            padding: '8px 18px',
            borderRadius: 10,
            boxShadow: '0 4px 12px rgba(110, 78, 38, 0.08)',
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              backgroundColor: LIGHT_GOLD_GLOW,
              boxShadow: '0 0 10px rgba(255, 217, 138, 0.9)',
            }}
          />
          <span
            style={{
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: 2.2,
              color: dark ? '#fdf8ee' : INK_PRIMARY,
            }}
          >
            SMART HOME ARCHITECTURE
          </span>
        </div>
        <span
          style={{
            fontSize: 16,
            color: dark ? 'rgba(253,248,238,0.7)' : INK_MUTED,
            fontWeight: 600,
          }}
        >
          {chapterTitle}
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span
          style={{
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 1.5,
            color: dark ? 'rgba(253,248,238,0.5)' : INK_SUBTLE,
          }}
        >
          LESSON {chapterIndex + 1} / 5
        </span>
        <div
          style={{
            width: 220,
            height: 6,
            borderRadius: 3,
            backgroundColor: dark ? 'rgba(255,255,255,0.12)' : 'rgba(110,78,38,0.12)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progress}%`,
              height: '100%',
              borderRadius: 3,
              backgroundColor: dark ? LIGHT_GOLD_GLOW : '#a5783a',
            }}
          />
        </div>
      </div>
    </div>
  );
};

// ————————————————————————————————————————————————————————————————
// Floating Interactive Callout Tag (learn-esp32 button aesthetic)
// ————————————————————————————————————————————————————————————————
const CalloutTag: React.FC<{
  label: string;
  sub?: string;
  x: number;
  y: number;
  align?: 'left' | 'right' | 'center';
  indicator?: 'gold' | 'emerald' | 'rose' | 'none';
  show?: number;
  dark?: boolean;
}> = ({
  label,
  sub,
  x,
  y,
  align = 'left',
  indicator = 'gold',
  show = 1,
  dark = false,
}) => {
  const indColor =
    indicator === 'emerald' ? SAFE_EMERALD : indicator === 'rose' ? DANGER_ROSE : LIGHT_GOLD_GLOW;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${align === 'right' ? '-100%' : align === 'center' ? '-50%' : '0'}, -50%) scale(${0.85 + show * 0.15})`,
        opacity: show,
        zIndex: 40,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        alignItems: align === 'right' ? 'flex-end' : align === 'center' ? 'center' : 'flex-start',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: dark ? 'rgba(24, 30, 44, 0.94)' : CARD_LIGHT,
          border: `1px solid ${dark ? 'rgba(255, 255, 255, 0.18)' : CARD_BORDER}`,
          borderRadius: 8,
          padding: '8px 16px',
          boxShadow: dark
            ? '0 6px 18px rgba(0,0,0,0.45)'
            : '0 4px 14px rgba(110, 78, 38, 0.12)',
          fontFamily: FONT,
          whiteSpace: 'nowrap',
        }}
      >
        {indicator !== 'none' && (
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: indColor,
              boxShadow: `0 0 8px ${indColor}`,
            }}
          />
        )}
        <span
          style={{
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: 1.2,
            color: dark ? '#fdf8ee' : INK_PRIMARY,
            textTransform: 'uppercase',
          }}
        >
          {label}
        </span>
      </div>
      {sub && (
        <span
          style={{
            marginTop: 4,
            fontSize: 12,
            fontWeight: 600,
            color: dark ? 'rgba(253,248,238,0.75)' : INK_MUTED,
            fontFamily: FONT,
            textShadow: dark ? '0 1px 4px rgba(0,0,0,0.6)' : 'none',
          }}
        >
          {sub}
        </span>
      )}
    </div>
  );
};

// ————————————————————————————————————————————————————————————————
// Live Architectural Status HUD (Top Right)
// ————————————————————————————————————————————————————————————————
const StatusHUD: React.FC<{
  doorOpen: boolean;
  lightOn: boolean;
  fanRunning?: boolean;
  modeLabel: string;
}> = ({ doorOpen, lightOn, fanRunning = false, modeLabel }) => (
  <div
    style={{
      position: 'absolute',
      top: 105,
      right: 64,
      background: 'rgba(255, 251, 245, 0.96)',
      border: `1px solid ${CARD_BORDER}`,
      borderRadius: 14,
      padding: '14px 20px',
      boxShadow: '0 8px 24px rgba(110, 78, 38, 0.12)',
      fontFamily: FONT,
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      zIndex: 45,
      minWidth: 260,
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.5, color: INK_SUBTLE }}>
        LIVE STATUS
      </span>
      <span
        style={{
          fontSize: 11,
          fontWeight: 800,
          color: SAFE_EMERALD,
          backgroundColor: 'rgba(16, 185, 129, 0.12)',
          padding: '2px 8px',
          borderRadius: 6,
        }}
      >
        {modeLabel}
      </span>
    </div>

    <div style={{ height: 1, backgroundColor: CARD_BORDER }} />

    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
      <span style={{ color: INK_MUTED }}>DOOR</span>
      <span style={{ color: doorOpen ? '#e07a1f' : SAFE_EMERALD }}>
        {doorOpen ? 'OPEN (AJAR)' : 'CLOSED (MAGNET ENGAGED)'}
      </span>
    </div>

    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
      <span style={{ color: INK_MUTED }}>LIGHT</span>
      <span style={{ color: lightOn ? '#d97706' : INK_SUBTLE }}>
        {lightOn ? '💡 ILLUMINATED' : '⚪ OFF'}
      </span>
    </div>

    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700 }}>
      <span style={{ color: INK_MUTED }}>EXHAUST FAN</span>
      <span style={{ color: fanRunning ? '#0284c7' : INK_SUBTLE }}>
        {fanRunning ? '🌀 RUNNING' : '⚪ IDLE'}
      </span>
    </div>
  </div>
);

// ————————————————————————————————————————————————————————————————
// Subtitle Banner (frame-locked to Neerja voiceover)
// ————————————————————————————————————————————————————————————————
const SUBTITLE_CUES = [
  { start: 3, end: 162, text: "Have you ever walked into a pitch dark bathroom and fumbled around for the switch?" },
  { start: 160, end: 298, text: "Or noticed, hours later, that the light was still burning?" },
  { start: 298, end: 579, text: "In most homes, the bathroom light is switched on and off a dozen times a day — and there's always that one light nobody remembered to switch off." },
  { start: 593, end: 674, text: "The fix is beautifully simple." },
  { start: 673, end: 948, text: "A tiny sensor is fitted on the door frame, and a small magnet on the door itself — the same quiet trick used in shop door alarms." },
  { start: 948, end: 1005, text: "No cameras." },
  { start: 1005, end: 1068, text: "No microphones." },
  { start: 1068, end: 1214, text: "It only knows one thing: is the door open, or closed." },
  { start: 1228, end: 1342, text: "It hides inside the switchboard you already have." },
  { start: 1340, end: 1589, text: "Nothing new on the wall, no batteries to charge, and your ordinary switches keep working exactly the way they always did." },
  { start: 1589, end: 1709, text: "Flip them yourself any time — the two never fight." },
  { start: 1722, end: 1809, text: "Now watch it in everyday life." },
  { start: 1807, end: 1959, text: "Push the door open, and the light comes on before you even step in." },
  { start: 1959, end: 2153, text: "Take your time inside — the light and the exhaust fan stay on as long as the door is closed." },
  { start: 2153, end: 2344, text: "And when you open the door to leave, everything switches off by itself a few moments later." },
  { start: 2358, end: 2458, text: "And all of this happens inside your own home." },
  { start: 2457, end: 2647, text: "No internet needed, no app, nothing to sign up for — and nothing watching you." },
  { start: 2647, end: 2775, text: "The light simply behaves the way you always wished it would." },
  { start: 2775, end: 2840, text: "Every single time." },
];

const SubtitleBanner: React.FC<{ currentFrame: number }> = ({ currentFrame }) => {
  const activeCue = SUBTITLE_CUES.find((c) => currentFrame >= c.start && currentFrame < c.end);
  if (!activeCue) return null;
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 46,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 60,
        pointerEvents: 'none',
        fontFamily: FONT,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(28, 25, 20, 0.94)',
          border: '1px solid rgba(255, 217, 138, 0.45)',
          boxShadow: '0 8px 30px rgba(0,0,0,0.45)',
          padding: '10px 32px',
          borderRadius: 12,
          maxWidth: 1300,
          textAlign: 'center',
        }}
      >
        <span style={{ color: '#fdf8ee', fontSize: 18, fontWeight: 600, lineHeight: 1.45 }}>
          {activeCue.text}
        </span>
      </div>
    </div>
  );
};

// ————————————————————————————————————————————————————————————————
// Realistic 3D Doorway Model with Volumetric Light Projection
// ————————————————————————————————————————————————————————————————
const RealisticDoorway3D: React.FC<{
  doorAngle: number;       // 0 = closed, 45 = fully open
  lightOn: number;         // 0..1
  showCallouts?: boolean;
  scale?: number;
}> = ({ doorAngle, lightOn, showCallouts = true, scale = 1 }) => {
  const isOpen = doorAngle > 2;

  return (
    <div
      style={{
        position: 'relative',
        width: 720,
        height: 640,
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
      }}
    >
      {/* Floor Threshold & Volumetric Light Beam */}
      <div
        style={{
          position: 'absolute',
          bottom: 40,
          left: 100,
          width: 520,
          height: 180,
          pointerEvents: 'none',
        }}
      >
        {/* Trapezoidal floor beam spreading through doorway */}
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 120,
            width: 320,
            height: 160,
            opacity: lightOn * Math.min(1, doorAngle / 25) * 0.85,
            background:
              'radial-gradient(ellipse at 50% 10%, rgba(255, 230, 160, 0.9) 0%, rgba(255, 217, 138, 0.4) 45%, rgba(255,217,138,0) 80%)',
            transform: 'perspective(500px) rotateX(60deg)',
            transformOrigin: 'top center',
            filter: 'blur(8px)',
          }}
        />
        {/* Solid floor shadow */}
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            left: 20,
            right: 20,
            height: 12,
            borderRadius: '50%',
            backgroundColor: 'rgba(60, 45, 25, 0.25)',
            filter: 'blur(4px)',
          }}
        />
      </div>

      {/* Wall Cutout & Door Frame Architrave */}
      <div
        style={{
          position: 'absolute',
          top: 60,
          left: 170,
          width: 380,
          height: 520,
          borderRadius: 8,
          background: 'linear-gradient(180deg, #dfd5c2 0%, #cebeaa 100%)',
          border: '4px solid #b8a690',
          boxShadow: '0 24px 60px rgba(110, 78, 38, 0.18)',
          overflow: 'hidden',
        }}
      >
        {/* Bathroom Interior Background (Warm tiles, fixture) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: lightOn > 0.05
              ? `linear-gradient(180deg, #fff2cf 0%, #fde6aa 60%, #f5d68d 100%)`
              : 'linear-gradient(180deg, #1b202e 0%, #111520 100%)',
            transition: 'background 0.2s ease',
          }}
        >
          {/* Tile Grid */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'repeating-linear-gradient(90deg, rgba(160,140,110,0.15) 0 60px, rgba(160,140,110,0.3) 60px 62px)',
              mixBlendMode: 'multiply',
            }}
          />

          {/* Overhead Ceiling Luminaire */}
          <div
            style={{
              position: 'absolute',
              top: 25,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 140,
              height: 24,
              borderRadius: 12,
              background: lightOn > 0.1
                ? 'radial-gradient(ellipse at 50% 50%, #ffffff 0%, #ffd98a 70%, #d4af37 100%)'
                : '#3a4254',
              boxShadow: lightOn > 0.1
                ? '0 0 40px rgba(255, 217, 138, 1), 0 0 90px rgba(255, 235, 175, 0.8)'
                : 'none',
            }}
          />

          {/* Soft mirror reflection hint */}
          <div
            style={{
              position: 'absolute',
              top: 90,
              right: 40,
              width: 90,
              height: 130,
              borderRadius: 8,
              border: `2px solid ${lightOn > 0.1 ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.1)'}`,
              background: lightOn > 0.1 ? 'rgba(255,255,255,0.3)' : 'rgba(255,255,255,0.03)',
            }}
          />
        </div>

        {/* Door Jamb Right (holding sensor) */}
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 0,
            bottom: 0,
            width: 32,
            background: 'linear-gradient(90deg, #c7b69f, #ab987f)',
            borderLeft: '2px solid rgba(0,0,0,0.15)',
            boxShadow: 'inset 4px 0 8px rgba(0,0,0,0.1)',
          }}
        >
          {/* Physical Frame Sensor (Reed Switch) */}
          <div
            style={{
              position: 'absolute',
              top: 240,
              right: 6,
              width: 18,
              height: 68,
              borderRadius: 6,
              background: 'linear-gradient(160deg, #ffffff 0%, #e2e8f0 70%, #cbd5e1 100%)',
              border: '1px solid #94a3b8',
              boxShadow: '0 3px 8px rgba(0,0,0,0.35)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'space-around',
              padding: '6px 0',
            }}
          >
            {/* Screw indent */}
            <div style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#94a3b8' }} />
            {/* Status LED Dot */}
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: !isOpen ? SAFE_EMERALD : '#f59e0b',
                boxShadow: `0 0 8px ${!isOpen ? SAFE_EMERALD : '#f59e0b'}`,
              }}
            />
            {/* Screw indent */}
            <div style={{ width: 4, height: 4, borderRadius: '50%', backgroundColor: '#94a3b8' }} />
          </div>
        </div>

        {/* 3D Realistic Swinging Door Leaf */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 348,
            transformOrigin: 'left center',
            transform: `perspective(1200px) rotateY(${doorAngle}deg)`,
            background: `linear-gradient(90deg, ${WOOD_OAK_DARK} 0%, ${WOOD_OAK_LIGHT} 25%, ${WOOD_OAK_DARK} 85%, #5d3f1c 100%)`,
            borderRight: '4px solid #4a3114',
            boxShadow: isOpen
              ? '-18px 0 35px rgba(0,0,0,0.45)'
              : 'inset -4px 0 10px rgba(0,0,0,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            paddingRight: 10,
          }}
        >
          {/* Subtle Wood Inset Panels */}
          <div
            style={{
              position: 'absolute',
              top: 30,
              left: 40,
              right: 60,
              height: 180,
              borderRadius: 4,
              border: '2px solid rgba(0,0,0,0.2)',
              boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.25)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: 40,
              left: 40,
              right: 60,
              height: 220,
              borderRadius: 4,
              border: '2px solid rgba(0,0,0,0.2)',
              boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.25)',
            }}
          />

          {/* Brushed Brass Door Handle */}
          <div
            style={{
              position: 'absolute',
              right: 32,
              top: 250,
              width: 14,
              height: 48,
              borderRadius: 7,
              background: `linear-gradient(180deg, #fff3b0 0%, ${BRASS_GOLD} 60%, #8a6a25 100%)`,
              boxShadow: '0 4px 10px rgba(0,0,0,0.5)',
            }}
          >
            {/* Lever Arm */}
            <div
              style={{
                position: 'absolute',
                top: 8,
                left: -32,
                width: 40,
                height: 10,
                borderRadius: 5,
                background: `linear-gradient(90deg, #fff3b0, ${BRASS_GOLD})`,
                boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
              }}
            />
          </div>

          {/* Matching Magnet Strip on Door Edge */}
          <div
            style={{
              position: 'absolute',
              top: 240,
              right: 2,
              width: 10,
              height: 68,
              borderRadius: 4,
              background: 'linear-gradient(180deg, #ffffff, #cbd5e1)',
              border: '1px solid #94a3b8',
              boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
            }}
          />
        </div>
      </div>

      {/* Interactive Callout Tags (learn-esp32 style) */}
      {showCallouts && (
        <>
          <CalloutTag
            label="Door Frame Sensor"
            sub="Mounted statically on jamb"
            x={570}
            y={300}
            align="left"
            indicator={!isOpen ? 'emerald' : 'gold'}
          />
          <CalloutTag
            label="Tiny Magnet"
            sub="Rides along with door edge"
            x={150}
            y={240}
            align="right"
            indicator="gold"
          />
        </>
      )}
    </div>
  );
};

// ————————————————————————————————————————————————————————————————
// SCENE 1 · The Everyday Problem (Learn-ESP32 Tactile Split Cards)
// ————————————————————————————————————————————————————————————————
const SceneProblem: React.FC = () => {
  const frame = useFrame();
  const enter = spring01(Math.max(0, frame - 10));

  // clock progression for wasted light
  const clockM = (frame * 0.4) % 60;
  const clockH = 3;

  return (
    <Fill style={{ backgroundColor: BG_CANVAS, fontFamily: FONT }}>
      <HeaderBar chapterIndex={0} chapterTitle="The Everyday Annoyance" />

      {/* Headline in Learn-ESP32 Title Style */}
      <div
        style={{
          marginTop: 100,
          textAlign: 'center',
          opacity: enter,
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 2.5,
            color: '#b45309',
            textTransform: 'uppercase',
          }}
        >
          COMMON RESIDENTIAL DILEMMA
        </span>
        <h1
          style={{
            margin: '8px 0 0',
            fontSize: 48,
            fontWeight: 850,
            color: INK_PRIMARY,
            letterSpacing: -0.5,
          }}
        >
          Two Problems Every Home Encounters
        </h1>
      </div>

      {/* Dual Comparative Cards */}
      <div
        style={{
          position: 'absolute',
          top: 240,
          left: 100,
          right: 100,
          bottom: 120,
          display: 'flex',
          gap: 40,
        }}
      >
        {/* LEFT CARD: Dark Fumbling */}
        <div
          style={{
            flex: 1,
            borderRadius: 20,
            background: 'linear-gradient(180deg, #181d2a 0%, #0d1018 100%)',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 16px 40px rgba(0,0,0,0.25)',
            position: 'relative',
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.5, color: '#f59e0b' }}>
              11:47 PM · PITCH DARK
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#f87171',
                background: 'rgba(239, 68, 68, 0.15)',
                padding: '4px 10px',
                borderRadius: 6,
              }}
            >
              FUMBLING IN THE DARK
            </span>
          </div>

          {/* Visual: Closed door in dark with reaching hand */}
          <div style={{ position: 'relative', height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div
              style={{
                width: 170,
                height: 250,
                borderRadius: 8,
                background: `linear-gradient(90deg, #3d2a17, #5a3e22)`,
                border: '3px solid #2a1c0e',
                boxShadow: 'inset 0 0 20px rgba(0,0,0,0.6)',
                position: 'relative',
              }}
            >
              {/* handle */}
              <div style={{ position: 'absolute', right: 14, top: 120, width: 8, height: 26, borderRadius: 4, background: '#a1824a' }} />
            </div>

            {/* Hand fumbling across wall */}
            <div
              style={{
                position: 'absolute',
                left: 60,
                top: 130 + Math.sin(frame * 0.15) * 8,
                width: 140,
                height: 28,
                borderRadius: 14,
                background: 'linear-gradient(90deg, #475569, #64748b)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
              }}
            />
          </div>

          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#fdf8ee' }}>
              Searching for the Wall Switch
            </div>
            <div style={{ marginTop: 6, fontSize: 16, color: 'rgba(253,248,238,0.7)', lineHeight: 1.4 }}>
              Stepping into unlit spaces, blindly tapping walls to find the mechanical rocker.
            </div>
          </div>
        </div>

        {/* RIGHT CARD: Left On All Night */}
        <div
          style={{
            flex: 1,
            borderRadius: 20,
            background: 'linear-gradient(180deg, #fffbeb 0%, #fef3c7 100%)',
            border: `2px solid ${CARD_BORDER}`,
            boxShadow: '0 16px 40px rgba(110, 78, 38, 0.12)',
            position: 'relative',
            padding: 36,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.5, color: '#b45309' }}>
              3:30 AM · STILL BURNING
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: '#d97706',
                background: 'rgba(217, 119, 6, 0.15)',
                padding: '4px 10px',
                borderRadius: 6,
              }}
            >
              POWER DRAIN
            </span>
          </div>

          {/* Visual: Glowing ceiling fixture over empty room */}
          <div style={{ position: 'relative', height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {/* Golden radial illumination */}
            <div
              style={{
                position: 'absolute',
                width: 320,
                height: 220,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255, 217, 138, 0.8) 0%, rgba(255, 217, 138, 0) 70%)',
                filter: 'blur(10px)',
              }}
            />
            {/* Clock icon ticking */}
            <div
              style={{
                width: 110,
                height: 110,
                borderRadius: '50%',
                backgroundColor: '#ffffff',
                border: '4px solid #d97706',
                boxShadow: '0 8px 24px rgba(217, 119, 6, 0.25)',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  width: 4,
                  height: 34,
                  backgroundColor: INK_PRIMARY,
                  borderRadius: 2,
                  transformOrigin: 'bottom center',
                  transform: `translateY(-17px) rotate(${clockH * 30}deg)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  width: 3,
                  height: 42,
                  backgroundColor: '#d97706',
                  borderRadius: 2,
                  transformOrigin: 'bottom center',
                  transform: `translateY(-21px) rotate(${clockM * 6}deg)`,
                }}
              />
            </div>
          </div>

          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: INK_PRIMARY }}>
              Forgotten & Burning Hours Later
            </div>
            <div style={{ marginTop: 6, fontSize: 16, color: INK_MUTED, lineHeight: 1.4 }}>
              The light and exhaust fan left running unattended all night across empty rooms.
            </div>
          </div>
        </div>
      </div>
    </Fill>
  );
};

// ————————————————————————————————————————————————————————————————
// SCENE 2 · The Door Frame Sensor (Close-Up Hardware CAD Model)
// ————————————————————————————————————————————————————————————————
const SceneSensor: React.FC = () => {
  const frame = useFrame();
  const enter = spring01(Math.max(0, frame - 10));

  // Door swing simulation (swings open, holds, closes)
  const doorAngle =
    frame < 120
      ? interpolate(frame, [30, 100], [0, 36], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : frame < 280
      ? 36
      : frame < 360
      ? interpolate(frame, [280, 350], [36, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : interpolate(frame, [360, 440, 520, 600], [0, 36, 36, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  const lightOn = doorAngle > 2 ? 1 : 0;

  return (
    <Fill style={{ backgroundColor: BG_CANVAS, fontFamily: FONT }}>
      <HeaderBar chapterIndex={1} chapterTitle="Physical Boundary Sensing" />

      {/* Main Title */}
      <div
        style={{
          marginTop: 100,
          textAlign: 'center',
          opacity: enter,
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 2.5,
            color: SAFE_EMERALD,
            textTransform: 'uppercase',
          }}
        >
          PURE MECHANICAL DETERMINISM
        </span>
        <h1
          style={{
            margin: '8px 0 0',
            fontSize: 48,
            fontWeight: 850,
            color: INK_PRIMARY,
            letterSpacing: -0.5,
          }}
        >
          A Tiny Sensor on Frame · A Magnet on Door
        </h1>
      </div>

      {/* 3D Realistic Model in Center */}
      <div
        style={{
          position: 'absolute',
          top: 200,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <RealisticDoorway3D doorAngle={doorAngle} lightOn={lightOn} scale={1.05} />
      </div>

      {/* Status HUD in top right */}
      <StatusHUD
        doorOpen={doorAngle > 2}
        lightOn={lightOn > 0}
        fanRunning={doorAngle <= 2 && frame > 350}
        modeLabel={doorAngle > 2 ? 'TRANSIT DETECTED' : 'DOOR LATCHED'}
      />

      {/* Bottom Feature Badges (Learn-ESP32 button pill aesthetic) */}
      <div
        style={{
          position: 'absolute',
          bottom: 110,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 20,
        }}
      >
        {[
          { label: 'Shop Door Alarm Simplicity', icon: '🔔' },
          { label: 'Zero Cameras', icon: '🚫' },
          { label: 'Zero Microphones', icon: '🚫' },
          { label: 'Binary Open / Closed Detection', icon: '✓' },
        ].map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: CARD_LIGHT,
              border: `1px solid ${CARD_BORDER}`,
              borderRadius: 10,
              padding: '10px 20px',
              boxShadow: '0 4px 14px rgba(110, 78, 38, 0.08)',
            }}
          >
            <span style={{ fontSize: 18 }}>{item.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 800, color: INK_PRIMARY, letterSpacing: 0.5 }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </Fill>
  );
};

// ————————————————————————————————————————————————————————————————
// SCENE 3 · Hides in Your Switchboard (In-Wall Tactile Rocker Model)
// ————————————————————————————————————————————————————————————————
const SceneSwitchboard: React.FC = () => {
  const frame = useFrame();
  const enter = spring01(Math.max(0, frame - 10));

  // Rocker flip toggle motion
  const flip =
    frame < 120
      ? interpolate(frame, [50, 90], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
      : frame < 260
      ? 1
      : interpolate(frame, [260, 300], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <Fill style={{ backgroundColor: BG_CANVAS, fontFamily: FONT }}>
      <HeaderBar chapterIndex={2} chapterTitle="Zero Extra Wall Boxes" />

      {/* Main Title */}
      <div
        style={{
          marginTop: 100,
          textAlign: 'center',
          opacity: enter,
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 2.5,
            color: '#0284c7',
            textTransform: 'uppercase',
          }}
        >
          CONCEALED IN-WALL RETROFIT
        </span>
        <h1
          style={{
            margin: '8px 0 0',
            fontSize: 48,
            fontWeight: 850,
            color: INK_PRIMARY,
            letterSpacing: -0.5,
          }}
        >
          Hides Directly Inside Your Existing Switchboard
        </h1>
      </div>

      {/* 3D Realistic In-Wall Switchboard Plate */}
      <div
        style={{
          position: 'absolute',
          top: 250,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 680,
          height: 340,
          borderRadius: 20,
          background: 'linear-gradient(165deg, #ffffff 0%, #f4ede1 70%, #e6dccb 100%)',
          border: '3px solid #d4c5ae',
          boxShadow: '0 28px 70px rgba(110, 78, 38, 0.22), inset 0 2px 6px rgba(255,255,255,0.9)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 32,
          padding: '0 48px',
        }}
      >
        {/* Switch 1: Light (Interactive flip) */}
        <div style={{ position: 'relative' }}>
          <div
            style={{
              width: 120,
              height: 180,
              borderRadius: 14,
              background: 'linear-gradient(180deg, #fdfaf4, #e8dfcc)',
              border: '2px solid #c9bca6',
              boxShadow: '0 6px 16px rgba(110, 78, 38, 0.15)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Rocker Pivot */}
            <div
              style={{
                position: 'absolute',
                inset: 8,
                borderRadius: 10,
                background: 'linear-gradient(180deg, #ffffff 0%, #ece2cd 100%)',
                border: '1px solid #bfb299',
                transform: `rotateX(${flip * 26}deg)`,
                transformOrigin: 'center center',
                boxShadow: `0 ${3 - flip * 4}px ${6 + flip * 6}px rgba(110, 78, 38, 0.25)`,
              }}
            />
            {/* Amber Status Indicator */}
            <div
              style={{
                position: 'absolute',
                bottom: 18,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: flip > 0.5 ? '#f59e0b' : '#94a3b8',
                boxShadow: flip > 0.5 ? '0 0 10px #f59e0b' : 'none',
              }}
            />
          </div>
          <CalloutTag
            label="Bathroom Light"
            sub="Manual Rocker Override"
            x={60}
            y={220}
            align="center"
            indicator="gold"
          />
        </div>

        {/* Switch 2: Exhaust Fan */}
        <div style={{ position: 'relative' }}>
          <div
            style={{
              width: 120,
              height: 180,
              borderRadius: 14,
              background: 'linear-gradient(180deg, #fdfaf4, #e8dfcc)',
              border: '2px solid #c9bca6',
              boxShadow: '0 6px 16px rgba(110, 78, 38, 0.15)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 8,
                borderRadius: 10,
                background: 'linear-gradient(180deg, #ffffff 0%, #ece2cd 100%)',
                border: '1px solid #bfb299',
              }}
            />
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: 32,
                opacity: 0.7,
              }}
            >
              🌀
            </div>
          </div>
          <CalloutTag
            label="Exhaust Fan"
            sub="Linked to Occupancy"
            x={60}
            y={220}
            align="center"
            indicator="emerald"
          />
        </div>

        {/* Switch 3: Spare / Geyser */}
        <div style={{ position: 'relative' }}>
          <div
            style={{
              width: 120,
              height: 180,
              borderRadius: 14,
              background: 'linear-gradient(180deg, #fdfaf4, #e8dfcc)',
              border: '2px solid #c9bca6',
              boxShadow: '0 6px 16px rgba(110, 78, 38, 0.15)',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 8,
                borderRadius: 10,
                background: 'linear-gradient(180deg, #ffffff 0%, #ece2cd 100%)',
                border: '1px solid #bfb299',
              }}
            />
          </div>
          <CalloutTag
            label="Spare / Geyser"
            sub="Standard Mechanical"
            x={60}
            y={220}
            align="center"
            indicator="none"
          />
        </div>
      </div>

      {/* Bottom Feature Badges */}
      <div
        style={{
          position: 'absolute',
          bottom: 110,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 24,
        }}
      >
        {[
          { label: 'Zero Extra Plastic on Walls', icon: '🧱' },
          { label: 'No Batteries to Replace Ever', icon: '🔋' },
          { label: 'Manual Switches Always Win', icon: '🤝' },
        ].map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: CARD_LIGHT,
              border: `1px solid ${CARD_BORDER}`,
              borderRadius: 10,
              padding: '10px 20px',
              boxShadow: '0 4px 14px rgba(110, 78, 38, 0.08)',
            }}
          >
            <span style={{ fontSize: 18 }}>{item.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 800, color: INK_PRIMARY, letterSpacing: 0.5 }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </Fill>
  );
};

// ————————————————————————————————————————————————————————————————
// SCENE 4 · Everyday Life Walkthrough (Real-Life 4-Phase Model)
// ————————————————————————————————————————————————————————————————
const SceneEveryday: React.FC = () => {
  const frame = useFrame();

  // 4-Phase Timeline across 636 frames:
  // Phase 1 (0..90): Approaching door closed in dark
  // Phase 2 (90..230): Push door open -> light ON instantly!
  // Phase 3 (230..430): Door shut -> Occupied (stay inside, light & fan latched)
  // Phase 4 (430..636): Open door to exit, settle closed -> auto-off after grace
  let doorAngle = 0;
  let lightOn = 0;
  let fanRunning = false;
  let phaseTitle = 'APPROACH IN DARK';
  let phaseSub = 'Door closed · Room standby';

  if (frame < 90) {
    doorAngle = 0;
    lightOn = 0;
    phaseTitle = 'STANDBY';
    phaseSub = 'Approaching in the dark';
  } else if (frame < 230) {
    doorAngle = interpolate(frame, [90, 150], [0, 42], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    lightOn = interpolate(frame, [95, 120], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    phaseTitle = 'ENTRY DETECTED';
    phaseSub = 'Door opened → Light turns on before you step in';
  } else if (frame < 430) {
    doorAngle = interpolate(frame, [230, 280], [42, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    lightOn = 1;
    fanRunning = true;
    phaseTitle = 'OCCUPIED';
    phaseSub = 'Door closed → Light & exhaust fan locked ON continuously';
  } else {
    doorAngle =
      frame < 510
        ? interpolate(frame, [430, 470], [0, 36], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        : interpolate(frame, [510, 560], [36, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    lightOn = interpolate(frame, [570, 615], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    fanRunning = frame < 580;
    phaseTitle = 'VACANT';
    phaseSub = 'Door opened to exit → Switches off automatically';
  }

  return (
    <Fill style={{ backgroundColor: BG_CANVAS, fontFamily: FONT }}>
      <HeaderBar chapterIndex={3} chapterTitle="Everyday Life Experience" />

      {/* Main Title */}
      <div style={{ marginTop: 100, textAlign: 'center' }}>
        <span
          style={{
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 2.5,
            color: '#d97706',
            textTransform: 'uppercase',
          }}
        >
          SEAMLESS HANDS-FREE AUTOMATION
        </span>
        <h1
          style={{
            margin: '8px 0 0',
            fontSize: 48,
            fontWeight: 850,
            color: INK_PRIMARY,
            letterSpacing: -0.5,
          }}
        >
          {phaseSub}
        </h1>
      </div>

      {/* Center 3D Realistic Doorway */}
      <div
        style={{
          position: 'absolute',
          top: 200,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
      >
        <RealisticDoorway3D doorAngle={doorAngle} lightOn={lightOn} scale={1.05} />
      </div>

      {/* Live Status HUD */}
      <StatusHUD
        doorOpen={doorAngle > 3}
        lightOn={lightOn > 0.05}
        fanRunning={fanRunning}
        modeLabel={phaseTitle}
      />

      {/* Dynamic Phase Progress Ribbon */}
      <div
        style={{
          position: 'absolute',
          bottom: 110,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          gap: 16,
          zIndex: 40,
        }}
      >
        {[
          { label: '1. Push Open', desc: 'Instant Light', active: frame >= 90 && frame < 230 },
          { label: '2. Door Closed', desc: 'Latched On', active: frame >= 230 && frame < 430 },
          { label: '3. Open to Exit', desc: 'Exit Timer', active: frame >= 430 && frame < 570 },
          { label: '4. Grace Settle', desc: 'Auto Power Off', active: frame >= 570 },
        ].map((step, idx) => (
          <div
            key={idx}
            style={{
              padding: '10px 22px',
              borderRadius: 10,
              background: step.active ? '#2b261f' : CARD_LIGHT,
              border: `1px solid ${step.active ? '#2b261f' : CARD_BORDER}`,
              boxShadow: '0 4px 14px rgba(110, 78, 38, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 800,
                color: step.active ? '#fdf8ee' : INK_PRIMARY,
                letterSpacing: 0.5,
              }}
            >
              {step.label}
            </span>
            <span
              style={{
                marginTop: 2,
                fontSize: 11,
                fontWeight: 600,
                color: step.active ? LIGHT_GOLD_GLOW : INK_MUTED,
              }}
            >
              {step.desc}
            </span>
          </div>
        ))}
      </div>
    </Fill>
  );
};

// ————————————————————————————————————————————————————————————————
// SCENE 5 · 100% Private, Local-First, Inside Your Walls
// ————————————————————————————————————————————————————————————————
const ScenePrivate: React.FC = () => {
  const frame = useFrame();
  const enter = spring01(Math.max(0, frame - 10));

  return (
    <Fill style={{ backgroundColor: BG_CANVAS, fontFamily: FONT }}>
      <HeaderBar chapterIndex={4} chapterTitle="Privacy & Reliability" />

      {/* Main Title */}
      <div
        style={{
          marginTop: 100,
          textAlign: 'center',
          opacity: enter,
          transform: `translateY(${(1 - enter) * 20}px)`,
        }}
      >
        <span
          style={{
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 2.5,
            color: SAFE_EMERALD,
            textTransform: 'uppercase',
          }}
        >
          LOCAL-FIRST INTEGRITY
        </span>
        <h1
          style={{
            margin: '8px 0 0',
            fontSize: 48,
            fontWeight: 850,
            color: INK_PRIMARY,
            letterSpacing: -0.5,
          }}
        >
          All Inside Your Home · Zero Internet Dependency
        </h1>
      </div>

      {/* Architectural Elevation Silhouette Card */}
      <div
        style={{
          position: 'absolute',
          top: 240,
          left: 120,
          right: 120,
          height: 380,
          borderRadius: 24,
          background: 'linear-gradient(180deg, #1b2130 0%, #0f131d 100%)',
          border: '1px solid rgba(255,255,255,0.12)',
          boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Soft Moon */}
        <div
          style={{
            position: 'absolute',
            top: 40,
            right: 80,
            width: 70,
            height: 70,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 35%, #fffdf4, #dcd5be 70%)',
            boxShadow: '0 0 30px rgba(255, 253, 244, 0.4)',
          }}
        />

        {/* Clean Home Architectural Outlines */}
        <div
          style={{
            width: 520,
            height: 220,
            borderRadius: '16px 16px 0 0',
            background: '#242b3d',
            border: '2px solid rgba(255,255,255,0.1)',
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 60,
          }}
        >
          {/* Bathroom Window (Lit Warmly) */}
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: 12,
              background: 'radial-gradient(circle, #fff3cd 0%, #ffd98a 60%, #e0a93b 100%)',
              boxShadow: '0 0 50px rgba(255, 217, 138, 0.8)',
              border: '4px solid #181d2a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: 4, height: '100%', backgroundColor: '#181d2a' }} />
          </div>

          {/* Living Room Window (Soft Ambient) */}
          <div
            style={{
              width: 100,
              height: 100,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.06)',
              border: '4px solid #181d2a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: 4, height: '100%', backgroundColor: '#181d2a' }} />
          </div>
        </div>

        {/* Bottom Lockup */}
        <div
          style={{
            marginTop: 20,
            fontSize: 26,
            fontWeight: 850,
            color: '#fdf8ee',
            letterSpacing: 0.5,
          }}
        >
          Lights that behave. Every single time.
        </div>
      </div>

      {/* Feature Pillar Badges */}
      <div
        style={{
          position: 'absolute',
          bottom: 110,
          left: 0,
          right: 0,
          display: 'flex',
          justifyContent: 'center',
          gap: 24,
        }}
      >
        {[
          { label: 'Works with Internet Fiber Unplugged', icon: '📶' },
          { label: 'Zero Mobile Apps to Install', icon: '📱' },
          { label: '100% Private · Zero Data Leaves Home', icon: '🔒' },
        ].map((item, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              background: CARD_LIGHT,
              border: `1px solid ${CARD_BORDER}`,
              borderRadius: 10,
              padding: '10px 20px',
              boxShadow: '0 4px 14px rgba(110, 78, 38, 0.08)',
            }}
          >
            <span style={{ fontSize: 18 }}>{item.icon}</span>
            <span style={{ fontSize: 14, fontWeight: 800, color: INK_PRIMARY, letterSpacing: 0.5 }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </Fill>
  );
};

// ————————————————————————————————————————————————————————————————
// Master Composition Sequence
// ————————————————————————————————————————————————————————————————
export const BathroomPattern: React.FC = () => {
  const frame = useFrame();

  return (
    <Fill style={{ backgroundColor: BG_CANVAS }}>
      {/* Ambient background audio */}
      <Audio
        src={staticFile(`${VIDEO_ID}/vo/pad.mp3`)}
        startFrom={0}
        endAt={TOTAL_FRAMES}
        volume={0.04}
      />

      {/* Voiceover tracks on exact timing slots */}
      {VO_START.map((start, i) => (
        <Sequence key={i} from={start} durationInFrames={VO_LEN[i]}>
          <Audio src={staticFile(VO(i))} startFrom={0} endAt={VO_LEN[i]} volume={1} />
        </Sequence>
      ))}

      {/* Scene Sequence */}
      <Series>
        <Series.Sequence durationInFrames={VO_LEN[0]}>
          <SceneProblem />
        </Series.Sequence>
        <Series.Sequence durationInFrames={VO_LEN[1]}>
          <SceneSensor />
        </Series.Sequence>
        <Series.Sequence durationInFrames={VO_LEN[2]}>
          <SceneSwitchboard />
        </Series.Sequence>
        <Series.Sequence durationInFrames={VO_LEN[3]}>
          <SceneEveryday />
        </Series.Sequence>
        <Series.Sequence durationInFrames={VO_LEN[4]}>
          <ScenePrivate />
        </Series.Sequence>
      </Series>

      <SubtitleBanner currentFrame={frame} />
    </Fill>
  );
};

// Standalone scene definitions
const standalone = (i: number, Scene: React.FC) => {
  const Comp: React.FC = () => {
    const frame = useFrame();
    return (
      <Fill>
        <Sequence from={0} durationInFrames={VO_LEN[i]}>
          <Audio src={staticFile(VO(i))} startFrom={0} endAt={VO_LEN[i]} volume={1} />
        </Sequence>
        <Scene />
        <SubtitleBanner currentFrame={VO_START[i] + frame} />
      </Fill>
    );
  };
  return Comp;
};

export const BathroomScene1Problem = standalone(0, SceneProblem);
export const BathroomScene2Sensor = standalone(1, SceneSensor);
export const BathroomScene3Wiring = standalone(2, SceneSwitchboard);
export const BathroomScene4StateMachine = standalone(3, SceneEveryday);
export const BathroomScene5LocalFirst = standalone(4, ScenePrivate);
