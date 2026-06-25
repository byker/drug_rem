/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import "@/global.css";

import { Platform } from "react-native";

export const Colors = {
  light: {
    text: "#1a1b1f",
    background: "#faf9fe",
    backgroundElement: "#ffffff",
    backgroundSelected: "#e3e2e7",
    textSecondary: "#414755",
    border: "#c1c6d7",
    primary: "#0058bc",
    onPrimary: "#ffffff",
    primaryContainer: "#0070eb",
    success: "#006e28",
    successContainer: "#72fe88",
    onSuccessContainer: "#002107",
    warning: "#894d00",
    warningContainer: "#ffdcbf",
    onWarningContainer: "#2d1600",
    danger: "#ba1a1a",
    dangerContainer: "#ffdad6",
    onDangerContainer: "#93000a",
  },
  dark: {
    text: "#f1f0f5",
    background: "#1a1b1f",
    backgroundElement: "#2f3034",
    backgroundSelected: "#414755",
    textSecondary: "#dad9df",
    border: "#717786",
    primary: "#adc6ff",
    onPrimary: "#001a41",
    primaryContainer: "#004493",
    success: "#53e16f",
    successContainer: "#00531c",
    onSuccessContainer: "#72fe88",
    warning: "#ffb874",
    warningContainer: "#6a3b00",
    onWarningContainer: "#ffdcbf",
    danger: "#ffb4ab",
    dangerContainer: "#93000a",
    onDangerContainer: "#ffdad6",
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: "system-ui",
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: "ui-serif",
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: "ui-rounded",
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "var(--font-display)",
    serif: "var(--font-serif)",
    rounded: "var(--font-rounded)",
    mono: "var(--font-mono)",
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
