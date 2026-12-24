import React from 'react';
import {
  BatteryCharging,
  Gamepad2,
  Headphones,
  ShieldCheck,
  Smartphone,
  Speaker,
  Video,
  Watch,
  Wind,
} from 'lucide-react';
import { CategoryItem } from '../data/storeData';
import { useMediaImport } from './MediaImportContext';

interface CategoryIconProps {
  name: CategoryItem['iconName'];
  className?: string;
  strokeWidth?: number;
}

export function getCategoryIconStorageKey(name: CategoryItem['iconName']): string {
  return `icon-cat-${name}`;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  name,
  className = 'w-4 h-4',
  strokeWidth = 1.5,
}) => {
  const { customImages } = useMediaImport();
  const customSrc = customImages[getCategoryIconStorageKey(name)];

  if (customSrc) {
    return (
      <img
        src={customSrc}
        alt={name}
        className={`${className} object-contain shrink-0`}
      />
    );
  }

  switch (name) {
    case 'Smartphone':
      return <Smartphone className={className} strokeWidth={strokeWidth} />;
    case 'Speaker':
      return <Speaker className={className} strokeWidth={strokeWidth} />;
    case 'Headphones':
      return <Headphones className={className} strokeWidth={strokeWidth} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} strokeWidth={strokeWidth} />;
    case 'BatteryCharging':
      return <BatteryCharging className={className} strokeWidth={strokeWidth} />;
    case 'Watch':
      return <Watch className={className} strokeWidth={strokeWidth} />;
    case 'Video':
      return <Video className={className} strokeWidth={strokeWidth} />;
    case 'Gamepad2':
      return <Gamepad2 className={className} strokeWidth={strokeWidth} />;
    case 'Wind':
      return <Wind className={className} strokeWidth={strokeWidth} />;
    default:
      return <Smartphone className={className} strokeWidth={strokeWidth} />;
  }
};
