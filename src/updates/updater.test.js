// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  parseSemver,
  compareSemver,
  evaluateWhatsNew,
  checkForGitHubUpdate,
  summarizeReleaseBody,
} from './updater.js';
import { initStartupUpdates } from './startupUpdates.js';
import { setLang } from '../i18n/i18n.js';
import {
  saveLang,
  loadLang,
  saveTheme,
  loadTheme,
  saveLastProgram,
  loadLastProgram,
  saveProgramState,
  loadProgramState,
  loadLastSeenVersion,
} from '../store.js';

describe('Semantic versioning & changelog evaluation', () => {
  it('parses and compares semantic versions', () => {
    expect(parseSemver('v1.2.3')?.normalized).toBe('1.2.3');
    expect(parseSemver('invalid')).toBeNull();

    expect(compareSemver('1.2.0', '1.1.0')).toBe(1);
    expect(compareSemver('v1.1.0', '1.1.0')).toBe(0);
    expect(compareSemver('1.0.9', '1.1.0')).toBe(-1);
    expect(compareSemver('1.2.0', '1.2.0-rc.1')).toBe(1);
  });

  it('does not show What’s New on fresh install, shows once on upgrade', () => {
    let saved = null;
    const save = (v) => {
      saved = v;
    };

    const fresh = evaluateWhatsNew({
      currentVersion: '1.1.0',
      lastSeenVersion: null,
      saveLastSeenVersion: save,
      lang: 'en',
    });
    expect(fresh.show).toBe(false);
    expect(saved).toBe('1.1.0');

    const upgraded = evaluateWhatsNew({
      currentVersion: '1.1.0',
      lastSeenVersion: '1.0.0',
      saveLastSeenVersion: save,
      lang: 'en',
    });
    expect(upgraded.show).toBe(true);
    expect(upgraded.entries.length).toBe(1);
    expect(upgraded.entries[0].version).toBe('1.1.0');

    const nextLaunch = evaluateWhatsNew({
      currentVersion: '1.1.0',
      lastSeenVersion: saved,
      saveLastSeenVersion: save,
      lang: 'en',
    });
    expect(nextLaunch.show).toBe(false);
  });
});

describe('GitHub Release update check', () => {
  it('returns newer release info without using any auth token', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        tag_name: 'v1.2.0',
        html_url: 'https://github.com/nrdbns/infocalc_app/releases/tag/v1.2.0',
        body: '## Highlights\n- Added Master M2 SI\n- Faster PDF export',
        draft: false,
        prerelease: false,
      }),
    });

    const update = await checkForGitHubUpdate({
      currentVersion: '1.1.0',
      fetchFn: fetchMock,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, options] = fetchMock.mock.calls[0];
    expect(options.headers.Authorization).toBeUndefined();
    expect(update).toEqual({
      version: '1.2.0',
      tagName: 'v1.2.0',
      summary: 'Highlights Added Master M2 SI Faster PDF export',
      releaseUrl: 'https://github.com/nrdbns/infocalc_app/releases/tag/v1.2.0',
    });
  });

  it('fails silently on equal version, HTTP 403 rate limit, network error, or offline', async () => {
    const sameFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        tag_name: 'v1.1.0',
        html_url: 'https://github.com/nrdbns/infocalc_app/releases/tag/v1.1.0',
        body: 'Same release',
      }),
    });
    expect(await checkForGitHubUpdate({ currentVersion: '1.1.0', fetchFn: sameFetch })).toBeNull();

    const rateLimitedFetch = vi.fn().mockResolvedValue({ ok: false, status: 403 });
    expect(
      await checkForGitHubUpdate({ currentVersion: '1.1.0', fetchFn: rateLimitedFetch })
    ).toBeNull();

    const errorFetch = vi.fn().mockRejectedValue(new Error('Network down'));
    expect(await checkForGitHubUpdate({ currentVersion: '1.1.0', fetchFn: errorFetch })).toBeNull();

    expect(summarizeReleaseBody('   ')).toBe('');
  });
});

describe('Startup update flows & user data preservation', () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"></div>';
    window.localStorage.clear();
    setLang('en');
  });

  it('preserves saved grades/settings, shows What’s New once after upgrade, and opens Update modal on Android', async () => {
    // Seed existing user grades & preferences from version 1.0.0
    saveLang('ar');
    saveTheme('light');
    saveLastProgram('informatique-licence-L2');
    saveProgramState('informatique-licence-L2', {
      grades: { algo3: { ex: '14.5', td: '15' } },
      tpEnabled: {},
    });
    window.localStorage.setItem('infocalc.lastSeenVersion', '1.0.0');
    setLang('en');

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        tag_name: 'v1.2.0',
        html_url: 'https://github.com/nrdbns/infocalc_app/releases/tag/v1.2.0',
        body: 'Bug fixes and new curricula.',
      }),
    });

    initStartupUpdates({
      currentVersion: '1.1.0',
      isNative: true,
      fetchFn: fetchMock,
    });

    // Wait for background fetch promise to resolve
    await new Promise((r) => setTimeout(r, 0));

    // "What's New" should be shown first (queued update modal waits until dismissed)
    const modal = document.getElementById('infocalc-update-modal');
    expect(modal).not.toBeNull();
    expect(modal.textContent).toContain("What's New");
    expect(modal.textContent).toContain('Master Computer Science');
    expect(loadLastSeenVersion()).toBe('1.1.0');

    // Dismissing "What's New" displays the queued GitHub "Update" popup
    document.getElementById('whats-new-close-btn').click();
    const updateModal = document.getElementById('infocalc-update-modal');
    expect(updateModal).not.toBeNull();
    expect(updateModal.textContent).toContain('1.2.0');
    expect(updateModal.textContent).toContain('Bug fixes and new curricula.');
    const updateLink = document.getElementById('update-now-link');
    expect(updateLink.getAttribute('href')).toBe(
      'https://github.com/nrdbns/infocalc_app/releases/tag/v1.2.0'
    );

    // Clicking "Later" closes modal
    document.getElementById('update-later-btn').click();
    expect(document.getElementById('infocalc-update-modal')).toBeNull();

    // Re-running startup on web (hosted PWA) does not re-show What's New and skips GitHub Release fetch
    const webFetchMock = vi.fn();
    initStartupUpdates({
      currentVersion: '1.1.0',
      isNative: false,
      fetchFn: webFetchMock,
    });
    expect(document.getElementById('infocalc-update-modal')).toBeNull();
    expect(webFetchMock).not.toHaveBeenCalled();

    // All user data & settings remain intact
    expect(loadLang()).toBe('ar');
    expect(loadTheme()).toBe('light');
    expect(loadLastProgram()).toBe('informatique-licence-L2');
    expect(loadProgramState('informatique-licence-L2')).toEqual({
      grades: { algo3: { ex: '14.5', td: '15' } },
      tpEnabled: {},
    });
  });
});
