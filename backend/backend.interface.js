/**
 * ============================================================================
 *  BACKEND FACTORY (backend.interface.js)
 *  Config'e göre doğru backend adaptörünü döndürür.
 *  Böylece tüm modüller sadece `ctx.backend` arayüzünü kullanır.
 * ============================================================================
 */

import { createLocalAdapter } from './local.adapter.js';
import { createRestAdapter } from './rest.adapter.js';

export function createBackend(config) {
  const type = config?.backend?.adapter || 'local';

  if (type === 'rest') {
    return createRestAdapter(config.backend.restBaseUrl);
  }

  return createLocalAdapter();
}
