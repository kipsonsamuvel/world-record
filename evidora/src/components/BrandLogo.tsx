import React from 'react';
import Svg, { Defs, LinearGradient, Path, Rect, Stop, Circle, Line } from 'react-native-svg';

interface BrandLogoProps {
  size?: number;
  light?: boolean;
}

/**
 * EVIDORA Shield & Document Vector Emblem — crisp white legal shield
 * enclosing a structured evidence document with folded corner and verification seal.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 56, light = false }) => {
  const shieldFill = light ? '#FFFFFF' : 'url(#evidoraShieldGrad)';
  const docFill = light ? '#142B4A' : '#FFFFFF';
  const lineColor = light ? '#DBEAFE' : '#2563EB';
  const sealBg = '#2563EB';
  const sealCheck = '#FFFFFF';

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      accessibilityLabel="EVIDORA shield and document logo"
    >
      <Defs>
        <LinearGradient id="evidoraShieldGrad" x1="12" y1="6" x2="68" y2="74" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor="#2563EB" />
          <Stop offset="100%" stopColor="#142B4A" />
        </LinearGradient>
      </Defs>

      {/* Outer Shield */}
      <Path
        d="M40 5L12 16.5V37.2C12 54.5 23.8 69.8 40 75C56.2 69.8 68 54.5 68 37.2V16.5L40 5Z"
        fill={shieldFill}
      />

      {/* Inner subtle shield outline */}
      <Path
        d="M40 10.2L17 19.7V37.2C17 51.4 26.6 64 40 68.8C53.4 64 63 51.4 63 37.2V19.7L40 10.2Z"
        stroke={light ? '#BFDBFE' : '#93C5FD'}
        strokeOpacity={light ? 0.65 : 0.45}
        strokeWidth={1.6}
      />

      {/* Document Body (with top-right folded corner) */}
      <Path
        d="M27.5 22.5H45.5L52.5 29.5V54C52.5 55.66 51.16 57 49.5 57H27.5C25.84 57 24.5 55.66 24.5 54V25.5C24.5 23.84 25.84 22.5 27.5 22.5Z"
        fill={docFill}
      />

      {/* Document Folded Corner */}
      <Path
        d="M45.5 22.5V27.8C45.5 28.74 46.26 29.5 47.2 29.5H52.5L45.5 22.5Z"
        fill={light ? '#3B82F6' : '#BFDBFE'}
      />

      {/* Document Evidence Lines */}
      <Line x1="30" y1="34.5" x2="46.5" y2="34.5" stroke={lineColor} strokeWidth={2.5} strokeLinecap="round" />
      <Line x1="30" y1="41" x2="44" y2="41" stroke={lineColor} strokeWidth={2.5} strokeLinecap="round" strokeOpacity={0.85} />
      <Line x1="30" y1="47.5" x2="39.5" y2="47.5" stroke={lineColor} strokeWidth={2.5} strokeLinecap="round" strokeOpacity={0.7} />

      {/* Subtle top mini-header bar */}
      <Rect x="30" y="27.5" width="11" height="2.6" rx="1.3" fill={light ? '#60A5FA' : '#93C5FD'} />

      {/* Verification Checkmark Seal */}
      <Circle cx="49" cy="52" r="9.5" fill={sealBg} stroke={shieldFill === '#FFFFFF' ? '#FFFFFF' : '#142B4A'} strokeWidth={2.4} />
      <Path
        d="M45 52.1L47.7 54.8L53.2 49.3"
        stroke={sealCheck}
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};
