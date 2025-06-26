
// Centralized breakpoint definitions for consistent responsive design
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

// Utility functions for responsive logic
export const getBreakpointValue = (breakpoint: Breakpoint): number => {
  return BREAKPOINTS[breakpoint];
};

// Media query helpers
export const mediaQueries = {
  sm: `(min-width: ${BREAKPOINTS.sm}px)`,
  md: `(min-width: ${BREAKPOINTS.md}px)`,
  lg: `(min-width: ${BREAKPOINTS.lg}px)`,
  xl: `(min-width: ${BREAKPOINTS.xl}px)`,
  '2xl': `(min-width: ${BREAKPOINTS['2xl']}px)`,
} as const;

// Responsive spacing utilities
export const spacing = {
  mobile: {
    xs: 'px-2 py-1',
    sm: 'px-3 py-2',
    md: 'px-4 py-3',
    lg: 'px-6 py-4',
    xl: 'px-8 py-6',
  },
  desktop: {
    xs: 'sm:px-3 sm:py-2',
    sm: 'sm:px-4 sm:py-3',
    md: 'sm:px-6 sm:py-4',
    lg: 'sm:px-8 sm:py-6',
    xl: 'sm:px-12 sm:py-8',
  },
} as const;

// Container utilities
export const containers = {
  mobile: 'max-w-full px-4',
  tablet: 'sm:max-w-3xl sm:px-6',
  desktop: 'lg:max-w-7xl lg:px-8',
  full: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
} as const;
