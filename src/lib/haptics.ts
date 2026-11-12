// APPLE HIG & MATERIAL 3 MULTIMODAL HAPTICS ENGINE
// Immediate Sensory Touch Feedback for Floor Terminals, Tablets, & Mobile
// Jayon Surgical Systems MES Enterprise Platform

export type HapticType = "light" | "medium" | "heavy" | "selection" | "success" | "warning";

export function triggerHaptic(type: HapticType = "light"): void {
  if (typeof window === "undefined" || typeof navigator === "undefined" || !("vibrate" in navigator)) {
    return;
  }

  try {
    switch (type) {
      case "selection":
        navigator.vibrate(6);
        break;
      case "light":
        navigator.vibrate(10);
        break;
      case "medium":
        navigator.vibrate(22);
        break;
      case "heavy":
        navigator.vibrate(35);
        break;
      case "success":
        navigator.vibrate([12, 40, 16]);
        break;
      case "warning":
        navigator.vibrate([25, 50, 25]);
        break;
      default:
        navigator.vibrate(10);
    }
  } catch {
    // Graceful fallback on non-vibrating devices
  }
}
