/**
 * Material Design 3 Component Utilities
 * Clean, professional design system for EdTech platform
 */

// Card Variants - Material Design 3 Style
export const materialCard = {
  elevated: "rounded-xl bg-surface-1 shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)]",
  outlined: "rounded-xl bg-surface-1 border border-surface-4",
  filled: "rounded-xl bg-surface-2",
  hover: "hover:shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_2px_6px_2px_rgba(60,64,67,0.04)] transition-shadow duration-200",
}

// Button Variants - Material Design 3 Style
export const materialButton = {
  contained: "rounded-lg bg-primary text-white px-6 py-3 font-medium hover:bg-primary-600 active:bg-primary-700 shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)] hover:shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_2px_6px_2px_rgba(60,64,67,0.04)] transition-all duration-200",
  
  outlined: "rounded-lg border-2 border-primary text-primary px-6 py-3 font-medium hover:bg-primary-50 active:bg-primary-100 transition-all duration-200",
  
  text: "rounded-lg text-primary px-4 py-2 font-medium hover:bg-primary-50 active:bg-primary-100 transition-all duration-200",
  
  tonal: "rounded-lg bg-primary-100 text-primary-700 px-6 py-3 font-medium hover:bg-primary-200 active:bg-primary-300 transition-all duration-200",
}

// Icon Containers - Material Design 3 Style
export const materialIcon = {
  small: "w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center",
  medium: "w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center",
  large: "w-14 h-14 rounded-full bg-primary-100 flex items-center justify-center",
  contained: "w-12 h-12 rounded-full bg-primary flex items-center justify-center",
}

// Surface Elevations - Material Design 3
export const materialElevation = {
  0: "shadow-none",
  1: "shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)]",
  2: "shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_2px_6px_2px_rgba(60,64,67,0.04)]",
  3: "shadow-[0px_1px_3px_0px_rgba(60,64,67,0.08),0px_4px_8px_3px_rgba(60,64,67,0.04)]",
  4: "shadow-[0px_2px_3px_0px_rgba(60,64,67,0.08),0px_6px_10px_4px_rgba(60,64,67,0.04)]",
  5: "shadow-[0px_4px_4px_0px_rgba(60,64,67,0.08),0px_8px_12px_6px_rgba(60,64,67,0.04)]",
}

// Shape (Border Radius) - Material Design 3
export const materialShape = {
  none: "rounded-none",
  xs: "rounded-sm",
  sm: "rounded-lg",
  md: "rounded-xl",
  lg: "rounded-2xl",
  xl: "rounded-3xl",
  full: "rounded-full",
}

// Status Colors - Material Design 3
export const materialStatus = {
  error: "text-error bg-red-50",
  warning: "text-warning bg-amber-50",
  success: "text-success bg-green-50",
  info: "text-info bg-blue-50",
}

// Typography - Material Design 3 Scale
export const materialTypography = {
  displayLarge: "text-6xl font-normal tracking-tight",
  displayMedium: "text-5xl font-normal tracking-tight",
  displaySmall: "text-4xl font-normal tracking-tight",
  
  headlineLarge: "text-3xl font-medium tracking-tight",
  headlineMedium: "text-2xl font-medium tracking-tight",
  headlineSmall: "text-xl font-medium tracking-tight",
  
  titleLarge: "text-lg font-medium",
  titleMedium: "text-base font-medium",
  titleSmall: "text-sm font-medium",
  
  bodyLarge: "text-base font-normal",
  bodyMedium: "text-sm font-normal",
  bodySmall: "text-xs font-normal",
  
  labelLarge: "text-sm font-medium",
  labelMedium: "text-xs font-medium",
  labelSmall: "text-[10px] font-medium tracking-wide uppercase",
}

// Combined Components for Landing Page
export const landingComponents = {
  // Hero section
  heroCard: "rounded-2xl bg-white shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_2px_6px_2px_rgba(60,64,67,0.04)]",
  heroBadge: "rounded-full bg-primary text-white px-4 py-2 text-sm font-medium shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)]",
  
  // Feature cards
  featureCard: "rounded-xl bg-white shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)] hover:shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_2px_6px_2px_rgba(60,64,67,0.04)] transition-shadow duration-200",
  featureIcon: "w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center",
  
  // Stats
  statCard: "rounded-xl bg-surface-1 shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)] p-6",
  statNumber: "text-3xl font-medium text-primary",
  
  // Testimonials
  testimonialCard: "rounded-xl bg-surface-1 shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)] p-6",
  
  // CTA Section
  ctaCard: "rounded-2xl bg-gradient-to-br from-primary to-primary-600 text-white shadow-[0px_4px_4px_0px_rgba(60,64,67,0.08),0px_8px_12px_6px_rgba(60,64,67,0.04)]",
  
  // Trust badges
  trustBadge: "w-14 h-14 rounded-full bg-surface-2 flex items-center justify-center shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)]",
}

// Dashboard Components
export const dashboardComponents = {
  // Stats cards
  statCard: "rounded-xl bg-white shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)] p-6",
  statIcon: "w-12 h-12 rounded-full bg-primary-100 flex items-center justify-center",
  
  // Quick actions
  actionCard: "rounded-xl bg-white shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_1px_3px_1px_rgba(60,64,67,0.04)] hover:shadow-[0px_1px_2px_0px_rgba(60,64,67,0.08),0px_2px_6px_2px_rgba(60,64,67,0.04)] transition-shadow duration-200 p-6",
  
  // Activity items
  activityItem: "rounded-lg bg-surface-2 p-3 hover:bg-surface-3 transition-colors duration-200",
  
  // Navigation
  navItem: "rounded-lg px-4 py-2 font-medium transition-colors duration-200",
  navItemActive: "bg-primary-100 text-primary",
  navItemInactive: "text-surface-foreground hover:bg-surface-2",
}
