'use client';

import { forwardRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import * as Icons from '@hugeicons/core-free-icons';
import styles from './Icon.module.css';

// Icon name mapping to Hugeicons
const ICON_NAME_MAP: Record<string, keyof typeof Icons> = {
  // Engagement icons
  'thumbs-up': 'ThumbsUpIcon',
  'thumbs-down': 'ThumbsDownIcon',
  'check-verified': 'CheckmarkCircle01Icon',
  'question-circle': 'HelpCircleIcon',
  'heart': 'FavouriteIcon',
  
  // Navigation and UI icons
  'search': 'Search01Icon',
  'x': 'Cancel01Icon',
  'eye': 'ViewIcon',
  'share': 'Share08Icon',
  'bookmark': 'Bookmark01Icon',
  'bookmark-outline': 'Bookmark01Icon',
  
  // Theme icons
  'sun': 'Sun03Icon',
  'moon': 'Moon02Icon',
  
  // Notification icons
  'bell': 'Notification02Icon',
  'alert-triangle': 'Alert02Icon',
  'trending-up': 'ArrowUpRight01Icon',
  'refresh': 'Loading03Icon',
  'newspaper': 'News01Icon',
  
  // Reading icons
  'book-open': 'Book02Icon',
  'clock': 'Clock01Icon',
};

export type IconSize = 16 | 20 | 24 | 32 | 48 | number;
export type IconVariant = 'stroke' | 'solid' | 'duotone' | 'twotone' | 'bulk';

export interface IconProps {
  name: string;
  size?: IconSize;
  color?: string;
  variant?: IconVariant;
  className?: string;
  'aria-label'?: string;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
}

const Icon = forwardRef<HTMLDivElement, IconProps>(({
  name,
  size = 24,
  color,
  variant = 'stroke',
  className = '',
  'aria-label': ariaLabel,
  onClick,
  disabled = false,
  loading = false,
  ...props
}, ref) => {
  // Get the Hugeicons icon
  const iconName = ICON_NAME_MAP[name];
  const iconData = iconName ? Icons[iconName] : null;
  
  if (!iconData) {
    // Fallback for missing icons
    console.warn(`Icon "${name}" not found in Hugeicons mapping`);
    const alertIcon = Icons.Alert02Icon;
    return (
      <div 
        ref={ref}
        className={`${styles.icon} ${styles.size24} ${styles.error} ${className}`}
        aria-label={ariaLabel || `Missing icon: ${name}`}
        role="img"
        {...props}
      >
        <HugeiconsIcon 
          icon={alertIcon}
          size={size}
          color={color || 'currentColor'}
        />
      </div>
    );
  }

  // Build CSS classes
  const sizeClass = typeof size === 'number' && size in { 16: 1, 20: 1, 24: 1, 32: 1, 48: 1 }
    ? styles[`size${size}` as keyof typeof styles]
    : '';

  const colorClass = color && styles[color as keyof typeof styles] 
    ? styles[color as keyof typeof styles] 
    : '';

  const classes = [
    styles.icon,
    sizeClass,
    colorClass,
    onClick && !disabled ? styles.interactive : '',
    disabled ? styles.disabled : '',
    loading ? styles.loading : '',
    className
  ].filter(Boolean).join(' ');

  // Custom size handling for non-standard sizes
  const customStyle = typeof size === 'number' && !sizeClass
    ? { width: `${size}px`, height: `${size}px`, color }
    : { color };

  return (
    <div
      ref={ref}
      className={classes}
      style={customStyle}
      onClick={disabled ? undefined : onClick}
      aria-label={ariaLabel || name.replace('-', ' ')}
      role={onClick ? 'button' : 'img'}
      tabIndex={onClick && !disabled ? 0 : undefined}
      onKeyDown={onClick && !disabled ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      } : undefined}
      {...props}
    >
      <HugeiconsIcon 
        icon={iconData}
        size={size}
        color={color || 'currentColor'}
      />
    </div>
  );
});

Icon.displayName = 'Icon';

export default Icon;
