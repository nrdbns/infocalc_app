import { APP_VERSION } from '../version.js';
import { loadLastSeenVersion, saveLastSeenVersion } from '../store.js';
import { evaluateWhatsNew, checkForGitHubUpdate, isNativeAndroidApp } from './updater.js';
import { showUpdateAvailableModal, showWhatsNewModal } from '../ui/updateModal.js';

/**
 * Runs non-blocking startup update & "What's New" checks after initial UI mount.
 * - "What's New" runs once when upgrading from an older recorded version (never on fresh install).
 * - GitHub Release check runs only in the native Android APK; the hosted PWA auto-updates via Workbox.
 */
export function initStartupUpdates({
  currentVersion = APP_VERSION,
  isNative = isNativeAndroidApp(),
  fetchFn = globalThis.fetch,
} = {}) {
  const whatsNew = evaluateWhatsNew({
    currentVersion,
    lastSeenVersion: loadLastSeenVersion(),
    saveLastSeenVersion,
  });

  let pendingUpdate = null;
  let whatsNewOpen = false;

  if (whatsNew.show) {
    whatsNewOpen = true;
    showWhatsNewModal({
      version: whatsNew.version,
      entries: whatsNew.entries,
      onClose: () => {
        whatsNewOpen = false;
        if (pendingUpdate) {
          const updateToShow = pendingUpdate;
          pendingUpdate = null;
          showUpdateAvailableModal(updateToShow);
        }
      },
    });
  }

  if (!isNative) {
    return;
  }

  void checkForGitHubUpdate({ currentVersion, fetchFn }).then((update) => {
    if (!update) return;
    if (whatsNewOpen) {
      pendingUpdate = update;
      return;
    }
    showUpdateAvailableModal(update);
  });
}
