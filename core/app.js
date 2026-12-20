/**
 * ============================================================================
 *  BOOTSTRAP (core/app.js)
 *  Tüm çekirdek parçaları birleştirir ve uygulamayı başlatır.
 * ============================================================================
 */

import { SITE_CONFIG } from '../config/site.config.js';
import { createBackend } from '../backend/backend.interface.js';
import { createEventBus } from './event-bus.js';
import { createThemeManager } from './theme-manager.js';
import { createModuleLoader } from './module-loader.js';
import { createShell } from './shell.js';

async function bootstrap() {
  const events = createEventBus();
  const themeManager = createThemeManager(SITE_CONFIG);
  themeManager.init();

  const backend = createBackend(SITE_CONFIG);
  const moduleLoader = createModuleLoader(SITE_CONFIG);
  await moduleLoader.loadAll();

  const shell = createShell({
    config: SITE_CONFIG,
    backend,
    themeManager,
    moduleLoader,
    events,
  });

  await shell.start();
}

bootstrap();
