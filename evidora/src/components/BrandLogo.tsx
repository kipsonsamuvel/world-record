import React from 'react';
import Svg, { Defs, LinearGradient, Path, Stop, Circle } from 'react-native-svg';

interface BrandLogoProps {
  size?: number;
  light?: boolean;
}

/**
 * EVIDORA Vector Emblem — Shield combined with an Eye/Check prism representing
 * legal protection, vigilant fraud awareness, and verified evidence integrity.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 56, light = false }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Defs>
        <LinearGradient id="shieldGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <Stop offset="0%" stopColor={light ? '#FFFFFF' : '#1D4ED8'} />
          <Stop offset="100%" stopColor={light ? '#BFDBFE' : '#0F2342'} />
        </LinearGradient>
      </Defs>
      <Path
        d="M32 4L10 13.5V29.5C10 43.8 19.4 55.9 32 60C44.6 55.9 54 43.8 54 29.5V13.5L32 4Z"
        fill="url(#shieldGrad)"
      />
      <Path
        d="M32 9L14.5 16.6V29.5C14.5 41.2 22 51.1 32 54.8C42 51.1 49.5 41.2 49.5 29.5V16.6L32 9Z"
        stroke={light ? '#1D4ED8' : '#93C5FD'}
        strokeOpacity={light ? 0.25 : 0.45}
        strokeWidth={1.5}
      />
      {/* Eye contour */}
      <Path
        d="M17.5 31C21.2 24.8 26.2 22 32 22C37.8 22 42.8 24.8 46.5 31C42.8 37.2 37.8 40 32 40C26.2 40 21.2 37.2 17.5 31Z"
        stroke={light ? '#0F2342' : '#FFFFFF'}
        strokeWidth={2.8}
        strokeLinejoin="round"
      />
      {/* Iris + verification glint */}
      <Circle cx={32} cy={31} r={5.4} fill={light ? '#1D4ED8' : '#93C5FD'} />
      <Circle cx={32} cy={31} r={2.2} fill={light ? '#FFFFFF' : '#0A1628'} />
    </Svg>
  );
};
