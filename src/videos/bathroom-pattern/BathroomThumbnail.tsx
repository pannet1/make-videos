import React from 'react';
import { Fill } from '@rendiv/core';

const FONT = '"Inter", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const WOOD_DOOR = '#b98a52';
const WOOD_DEEP = '#8a6234';
const NIGHT = '#141826';
const GLOW_WARM = '#ffd98a';

// YouTube thumbnail: warm, real-life, brandless.
// Layer order matters: night backdrop → glowing doorway → text on top.
export const BathroomThumbnail: React.FC = () => (
  <Fill style={{ backgroundColor: NIGHT, fontFamily: FONT }}>
    {/* — backdrop: light wash coming from the open doorway — */}
    <div
      style={{
        position: 'absolute',
        right: -140,
        top: -60,
        width: 1240,
        height: 1240,
        background:
          'radial-gradient(closest-side, rgba(255,238,190,0.95) 0%, rgba(255,217,138,0.5) 42%, rgba(255,217,138,0) 72%)',
      }}
    />

    {/* — the doorway (right third) — */}
    <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 640 }}>
      {/* lit bathroom interior seen through the opening */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 250,
          right: 0,
          background:
            'linear-gradient(180deg, #fff3cd 0%, #ffe4a1 45%, #f3d089 100%)',
        }}
      />
      {/* tiled wall hint inside */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 430,
          right: 0,
          background: 'repeating-linear-gradient(90deg, rgba(120,170,150,0.25) 0 90px, rgba(120,170,150,0.4) 90px 94px)',
        }}
      />
      {/* door leaf, ajar (hinge left) */}
      <div
        style={{
          position: 'absolute',
          top: -20,
          bottom: -20,
          left: 60,
          width: 250,
          transformOrigin: 'left center',
          transform: 'perspective(1500px) rotateY(38deg)',
          background: `linear-gradient(100deg, ${WOOD_DOOR} 0%, ${WOOD_DEEP} 70%)`,
          border: '4px solid rgba(58,40,18,0.65)',
          boxShadow: '-26px 18px 46px rgba(0,0,0,0.55)',
        }}
      >
        {/* handle */}
        <div
          style={{
            position: 'absolute',
            right: 18,
            top: 470,
            width: 26,
            height: 26,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 35%, #ffe9b8, #c9a24b 60%, #8a6a25)',
          }}
        />
        {/* magnet strip on the leaf edge */}
        <div
          style={{
            position: 'absolute',
            right: -4,
            top: 430,
            width: 12,
            height: 76,
            borderRadius: 6,
            background: 'linear-gradient(180deg, #4a4f57, #2c3038)',
          }}
        />
      </div>
      {/* sensor pill on the frame edge, opposite the magnet */}
      <div
        style={{
          position: 'absolute',
          left: 362,
          top: 430,
          width: 24,
          height: 78,
          borderRadius: 12,
          background: 'linear-gradient(160deg, #ffffff 0%, #dfe4e8 70%, #c6cdd3 100%)',
          border: '2px solid rgba(70,78,88,0.5)',
          boxShadow: '0 3px 10px rgba(0,0,0,0.35)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 6,
            top: 14,
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: '#3f9d6e',
            boxShadow: '0 0 14px #3f9d6e',
          }}
        />
      </div>
      {/* contact halo */}
      <div
        style={{
          position: 'absolute',
          left: 340,
          top: 446,
          width: 70,
          height: 70,
          borderRadius: '50%',
          border: '3px solid rgba(63,157,110,0.9)',
          boxShadow: '0 0 26px rgba(63,157,110,0.55)',
        }}
      />
      {/* doorway floor shadow */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 8, background: 'rgba(0,0,0,0.5)' }} />
    </div>

    {/* — left: the promise, on TOP of everything — */}
    <div style={{ position: 'absolute', left: 84, top: 130, width: 1000, zIndex: 10 }}>
      <div
        style={{
          display: 'inline-block',
          background: 'rgba(255,241,200,0.95)',
          color: '#3a332a',
          padding: '12px 26px',
          borderRadius: 10,
          fontSize: 28,
          fontWeight: 850,
          letterSpacing: 2.5,
          boxShadow: '0 6px 24px rgba(0,0,0,0.4)',
        }}
      >
        NO APPS · NO CAMERAS · NO BATTERIES
      </div>

      <div
        style={{
          marginTop: 42,
          fontSize: 124,
          fontWeight: 900,
          lineHeight: 1.02,
          letterSpacing: -3,
          color: '#fffdf4',
          textShadow: '0 4px 0 rgba(58,40,18,0.35), 0 10px 44px rgba(0,0,0,0.75)',
        }}
      >
        The door that turns the light on
      </div>

      <div
        style={{
          marginTop: 36,
          fontSize: 42,
          fontWeight: 750,
          color: '#ffedbe',
          textShadow: '0 3px 26px rgba(0,0,0,0.7)',
        }}
      >
        …and off, by itself, when you leave
      </div>
    </div>

    {/* bottom-left mini mark */}
    <div style={{ position: 'absolute', left: 90, bottom: 64, display: 'flex', alignItems: 'center', gap: 12, zIndex: 10 }}>
      <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: GLOW_WARM, boxShadow: '0 0 14px rgba(255,217,138,0.95)' }} />
      <span style={{ fontSize: 21, fontWeight: 800, letterSpacing: 3, color: '#fdf6e3' }}>
        APARTMENT THREAD
      </span>
    </div>
  </Fill>
);
