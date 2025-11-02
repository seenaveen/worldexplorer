import React from 'react';
import Svg, { Path } from 'react-native-svg';
import paths from '../assets/country_paths.json';

export function CountryShape({ iso, color = '#0f766e' }: { iso: string; color?: string }) {
  const d = (paths as Record<string, string>)[iso] || 'M20 20 L100 30 L95 95 L25 100 Z';
  return (
    <Svg viewBox="0 0 120 120" width="100%" height={180}>
      <Path d={d} stroke={color} strokeWidth={3} fill="none" />
    </Svg>
  );
}
