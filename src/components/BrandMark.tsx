import React from 'react';
import { BELDENT_INFO } from '../config/brand';

interface BrandMarkProps {
  className?: string;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ className = '' }) => {
  return (
    <img
      src={BELDENT_INFO.assets.logo}
      alt={BELDENT_INFO.name}
      decoding="async"
      className={`h-9 sm:h-10 w-auto object-contain shrink-0 ${className}`}
    />
  );
};
