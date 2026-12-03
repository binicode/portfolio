import { ImageResponse } from 'next/og';
import { OG_IMAGE_ALT } from '@/lib/open-graph';
import { site } from '@/lib/site';

// Generated once at build time and served as a static PNG.
export const alt = OG_IMAGE_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// The palette from globals.css (ImageResponse can't read CSS variables).
const OBSIDIAN = '#020607';
const DEEP_TEAL = '#04262a';
const TEAL_LIGHT = '#1b5e60';
const AQUA = '#4fd1c1';
const IVORY = '#f1eee6';
const MUTED = '#9fb0ad';

const LINE = { display: 'flex', fontSize: 104, fontWeight: 300, lineHeight: 1, letterSpacing: -4 } as const;

/** The home hero's first screen: obsidian lit with deep teal, and the headline. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px 80px',
          backgroundColor: OBSIDIAN,
          backgroundImage: `radial-gradient(circle at 85% 0%, ${TEAL_LIGHT} 0%, transparent 55%), linear-gradient(100deg, ${OBSIDIAN} 35%, ${DEEP_TEAL} 100%)`,
          color: IVORY,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 24, letterSpacing: 4, color: IVORY }}>
          <div style={{ display: 'flex' }}>{site.name.toUpperCase()}</div>
          <div style={{ display: 'flex', width: 48, height: 2, backgroundColor: MUTED }} />
          <div style={{ display: 'flex', color: MUTED }}>FULL-STACK / AI ENGINEER</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={LINE}>Ideas into</div>
          <div style={{ ...LINE, color: AQUA }}>intelligent</div>
          <div style={LINE}>
            <span>digital products</span>
            <span style={{ color: AQUA }}>.</span>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 26, color: MUTED }}>
          <div style={{ display: 'flex', width: 2, height: 26, backgroundColor: AQUA }} />
          <div style={{ display: 'flex' }}>Addis Ababa, Ethiopia · Working globally</div>
        </div>
      </div>
    ),
    size,
  );
}
