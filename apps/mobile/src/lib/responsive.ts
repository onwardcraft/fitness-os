import { useWindowDimensions } from "react-native";
import { breakpoint, layout } from "./theme";

export interface Responsive {
  width: number;
  /** >= 768px — tablet and up. */
  isTablet: boolean;
  /** >= 1024px — desktop web. */
  isDesktop: boolean;
  /** Horizontal gutter to use for the current width. */
  gutter: number;
  /** Number of columns a card grid should use at the current width. */
  columns: number;
}

/**
 * Single source of truth for viewport-adaptive layout. Screens/components read
 * this instead of hardcoding widths so the "phone column on desktop" behaviour
 * stays consistent everywhere.
 */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  const isTablet = width >= breakpoint.md;
  const isDesktop = width >= breakpoint.lg;
  return {
    width,
    isTablet,
    isDesktop,
    gutter: isTablet ? layout.gutterWide : layout.gutterMobile,
    columns: isDesktop ? 3 : isTablet ? 2 : 1,
  };
}
