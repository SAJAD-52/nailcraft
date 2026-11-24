// Subtle tactile feedback helper for web & mobile (Capacitor/PWA)
export function triggerTactile(durationMs = 8): void {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(durationMs);
    } catch {
      // Ignore unsupported environments
    }
  }
}
