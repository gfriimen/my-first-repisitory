/**
 * ============================================================================
 *  EVENT BUS (event-bus.js)
 *  Modüller birbirini doğrudan import etmeden olaylar üzerinden haberleşir.
 *  Böylece bir modülü söktüğünde diğeri kırılmaz.
 * ============================================================================
 */

export function createEventBus() {
  const listeners = new Map();

  return {
    on(event, handler) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event).add(handler);
      return () => listeners.get(event)?.delete(handler);
    },

    emit(event, payload) {
      const set = listeners.get(event);
      if (!set) return;
      for (const handler of set) {
        try {
          handler(payload);
        } catch (err) {
          console.error(`[EventBus] "${event}" dinleyicisinde hata:`, err);
        }
      }
    },
  };
}
