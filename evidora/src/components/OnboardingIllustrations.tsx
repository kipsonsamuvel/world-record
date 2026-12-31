import React from 'react';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

interface IllustrationProps {
  size?: number;
}

/**
 * Slide 1 — Understand Your Rights
 * Shield + legal scroll + justice balance motif in Navy (#142B4A), Royal (#2563EB), Light Blue & White.
 */
export const RightsIllustration: React.FC<IllustrationProps> = ({ size = 240 }) => (
  <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
    <Defs>
      <LinearGradient id="rBg" x1="20" y1="20" x2="220" y2="220" gradientUnits="userSpaceOnUse">
        <Stop offset="0%" stopColor="#EFF6FF" />
        <Stop offset="100%" stopColor="#DBEAFE" />
      </LinearGradient>
      <LinearGradient id="rNavy" x1="60" y1="40" x2="180" y2="200" gradientUnits="userSpaceOnUse">
        <Stop offset="0%" stopColor="#1B3A63" />
        <Stop offset="100%" stopColor="#142B4A" />
      </LinearGradient>
    </Defs>

    {/* Soft background aura */}
    <Circle cx="120" cy="120" r="102" fill="url(#rBg)" />
    <Circle cx="120" cy="120" r="78" fill="#FFFFFF" fillOpacity={0.65} />

    {/* Floating accent dots */}
    <Circle cx="44" cy="76" r="6" fill="#93C5FD" />
    <Circle cx="198" cy="68" r="8" fill="#2563EB" fillOpacity={0.18} />
    <Circle cx="194" cy="166" r="5" fill="#60A5FA" />
    <Circle cx="48" cy="170" r="4" fill="#142B4A" fillOpacity={0.25} />

    {/* Main legal shield card */}
    <Path
      d="M120 34L66 56V110C66 150.5 89.2 186.5 120 198C150.8 186.5 174 150.5 174 110V56L120 34Z"
      fill="url(#rNavy)"
    />
    <Path
      d="M120 44L75 62.5V109C75 144 94.5 175 120 185.5C145.5 175 165 144 165 109V62.5L120 44Z"
      stroke="#93C5FD"
      strokeOpacity={0.42}
      strokeWidth={2}
    />

    {/* Justice scale inside shield */}
    <Line x1="120" y1="74" x2="120" y2="148" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
    <Line x1="88" y1="88" x2="152" y2="88" stroke="#93C5FD" strokeWidth={4} strokeLinecap="round" />
    <Path d="M100 150H140" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" />
    <Circle cx="120" cy="74" r="5.5" fill="#60A5FA" />

    {/* Left scale pan */}
    <Path d="M88 88L78 118H98L88 88Z" stroke="#DBEAFE" strokeWidth={2} fill="none" />
    <Path d="M75 118C75 125 81 130 88 130C95 130 101 125 101 118H75Z" fill="#60A5FA" />

    {/* Right scale pan */}
    <Path d="M152 88L142 118H162L152 88Z" stroke="#DBEAFE" strokeWidth={2} fill="none" />
    <Path d="M139 118C139 125 145 130 152 130C159 130 165 125 165 118H139Z" fill="#93C5FD" />

    {/* Floating Law Verified Badge */}
    <Rect x="148" y="138" width="54" height="40" rx="12" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth={2} />
    <Circle cx="166" cy="158" r="10" fill="#2563EB" />
    <Path d="M161.5 158.2L164.6 161.3L170.5 155.3" stroke="#FFFFFF" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    <Line x1="181" y1="154" x2="193" y2="154" stroke="#142B4A" strokeWidth={2.5} strokeLinecap="round" />
    <Line x1="181" y1="162" x2="190" y2="162" stroke="#93C5FD" strokeWidth={2.5} strokeLinecap="round" />
  </Svg>
);

/**
 * Slide 2 — Record and Preserve Evidence
 * Evidence document card + camera capture badge + SHA-256 padlock seal.
 */
export const EvidenceIllustration: React.FC<IllustrationProps> = ({ size = 240 }) => (
  <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
    <Defs>
      <LinearGradient id="eBg" x1="20" y1="20" x2="220" y2="220" gradientUnits="userSpaceOnUse">
        <Stop offset="0%" stopColor="#EFF6FF" />
        <Stop offset="100%" stopColor="#DBEAFE" />
      </LinearGradient>
      <LinearGradient id="eRoyal" x1="0" y1="0" x2="1" y2="1">
        <Stop offset="0%" stopColor="#2563EB" />
        <Stop offset="100%" stopColor="#142B4A" />
      </LinearGradient>
    </Defs>

    <Circle cx="120" cy="120" r="102" fill="url(#eBg)" />
    <Circle cx="120" cy="120" r="78" fill="#FFFFFF" fillOpacity={0.65} />

    {/* Back document shadow layer */}
    <Rect x="78" y="42" width="102" height="132" rx="16" fill="#BFDBFE" transform="rotate(6 129 108)" />

    {/* Primary evidence dossier card */}
    <Rect x="62" y="48" width="110" height="142" rx="16" fill="#FFFFFF" stroke="#142B4A" strokeOpacity={0.1} strokeWidth={2} />
    <Rect x="62" y="48" width="110" height="32" rx="16" fill="#142B4A" />
    <Rect x="62" y="66" width="110" height="14" fill="#142B4A" />
    <Circle cx="80" cy="64" r="5" fill="#60A5FA" />
    <Line x1="92" y1="64" x2="146" y2="64" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />

    {/* Evidence content lines */}
    <Rect x="78" y="96" width="78" height="34" rx="8" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth={1.5} />
    <Circle cx="94" cy="113" r="8" fill="#2563EB" fillOpacity={0.18} />
    <Path d="M90 115L93 111L96 114L99 110L102 115H90Z" fill="#2563EB" />
    <Line x1="109" y1="108" x2="145" y2="108" stroke="#142B4A" strokeWidth={2.8} strokeLinecap="round" />
    <Line x1="109" y1="117" x2="136" y2="117" stroke="#60A5FA" strokeWidth={2.4} strokeLinecap="round" />

    <Line x1="78" y1="145" x2="152" y2="145" stroke="#142B4A" strokeWidth={2.8} strokeLinecap="round" strokeOpacity={0.75} />
    <Line x1="78" y1="157" x2="138" y2="157" stroke="#93C5FD" strokeWidth={2.8} strokeLinecap="round" />
    <Line x1="78" y1="169" x2="122" y2="169" stroke="#CBD5E1" strokeWidth={2.8} strokeLinecap="round" />

    {/* Floating Camera Capture Badge (left) */}
    <Circle cx="52" cy="148" r="24" fill="#2563EB" stroke="#FFFFFF" strokeWidth={4} />
    <Rect x="40" y="140" width="24" height="17" rx="4" fill="#FFFFFF" />
    <Circle cx="52" cy="148.5" r="4.8" fill="#142B4A" />
    <Rect x="46" y="137" width="12" height="4" rx="1.5" fill="#FFFFFF" />

    {/* Floating Integrity Lock Badge (right) */}
    <Circle cx="182" cy="158" r="26" fill="url(#eRoyal)" stroke="#FFFFFF" strokeWidth={4} />
    <Path d="M174 156V151C174 146.6 177.6 143 182 143C186.4 143 190 146.6 190 151V156" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
    <Rect x="171" y="155" width="22" height="16" rx="4" fill="#93C5FD" />
    <Circle cx="182" cy="163" r="2.6" fill="#142B4A" />

    {/* Accent sparkles */}
    <Circle cx="192" cy="64" r="6" fill="#2563EB" fillOpacity={0.25} />
    <Circle cx="44" cy="72" r="5" fill="#60A5FA" />
  </Svg>
);

/**
 * Slide 3 — Learn and Protect Yourself
 * Awareness shield + quiz trophy + red-flag radar motif.
 */
export const ProtectIllustration: React.FC<IllustrationProps> = ({ size = 240 }) => (
  <Svg width={size} height={size} viewBox="0 0 240 240" fill="none">
    <Defs>
      <LinearGradient id="pBg" x1="20" y1="20" x2="220" y2="220" gradientUnits="userSpaceOnUse">
        <Stop offset="0%" stopColor="#EFF6FF" />
        <Stop offset="100%" stopColor="#DBEAFE" />
      </LinearGradient>
      <LinearGradient id="pCard" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0%" stopColor="#2563EB" />
        <Stop offset="100%" stopColor="#142B4A" />
      </LinearGradient>
    </Defs>

    <Circle cx="120" cy="120" r="102" fill="url(#pBg)" />
    <Circle cx="120" cy="120" r="78" fill="#FFFFFF" fillOpacity={0.65} />

    {/* Learning Progress Card */}
    <Rect x="52" y="64" width="136" height="118" rx="20" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth={2} />
    <Rect x="68" y="82" width="104" height="32" rx="10" fill="url(#pCard)" />
    <Circle cx="86" cy="98" r="8" fill="#FFFFFF" fillOpacity={0.22} />
    <Path d="M82.5 98L85 100.5L90 95.5" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    <Line x1="100" y1="94" x2="152" y2="94" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" />
    <Line x1="100" y1="103" x2="136" y2="103" stroke="#93C5FD" strokeWidth={2.4} strokeLinecap="round" />

    {/* Progress bars */}
    <Line x1="68" y1="133" x2="118" y2="133" stroke="#142B4A" strokeWidth={3} strokeLinecap="round" />
    <Rect x="68" y="142" width="104" height="9" rx="4.5" fill="#DBEAFE" />
    <Rect x="68" y="142" width="82" height="9" rx="4.5" fill="#2563EB" />

    <Rect x="68" y="159" width="104" height="9" rx="4.5" fill="#DBEAFE" />
    <Rect x="68" y="159" width="60" height="9" rx="4.5" fill="#142B4A" />

    {/* Floating Trophy / Readiness Badge (top right) */}
    <Circle cx="182" cy="68" r="26" fill="#142B4A" stroke="#FFFFFF" strokeWidth={4} />
    <Path d="M172 60H192V67C192 72.5 187.5 77 182 77C176.5 77 172 72.5 172 67V60Z" fill="#60A5FA" />
    <Path d="M182 77V82M176 82H188" stroke="#FFFFFF" strokeWidth={2.8} strokeLinecap="round" />
    <Path d="M172 63H168C168 67 170 69.5 172.5 70" stroke="#93C5FD" strokeWidth={2.2} strokeLinecap="round" />
    <Path d="M192 63H196C196 67 194 69.5 191.5 70" stroke="#93C5FD" strokeWidth={2.2} strokeLinecap="round" />

    {/* Floating Check Shield (bottom left) */}
    <Path
      d="M58 148L36 157V176C36 191 45.5 204 58 209C70.5 204 80 191 80 176V157L58 148Z"
      fill="#2563EB"
      stroke="#FFFFFF"
      strokeWidth={3.5}
    />
    <Path d="M50 178L55.5 183.5L66.5 172.5" stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />

    {/* Accent dots */}
    <Circle cx="48" cy="70" r="6" fill="#93C5FD" />
    <Circle cx="196" cy="176" r="5" fill="#2563EB" fillOpacity={0.35} />
  </Svg>
);
