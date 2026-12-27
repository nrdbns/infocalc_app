import { BUNDLED_CHANGELOG } from './changelog.js';
import { getLang } from '../i18n/i18n.js';

export const GITHUB_REPO = 'nrdbns/infocalc_app';

/**
 * Parses a semantic version string (e.g. "v1.2.3" or "1.2.3-beta.1") into numeric components.
 */
export function parseSemver(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().replace(/^v/i, '');
  const match = cleaned.match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ?? null,
    normalized: `${Number(match[1])}.${Number(match[2])}.${Number(match[3])}${match[4] ? `-${match[4]}` : ''}`,
  };
}

/**
 * Compares two semantic version strings. Returns 1 if a > b, -1 if a < b, 0 if equal (or invalid).
 */
export function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb) return 0;

  for (const field of ['major', 'minor', 'patch']) {
    if (pa[field] > pb[field]) return 1;
    if (pa[field] < pb[field]) return -1;
  }

  if (pa.prerelease === pb.prerelease) return 0;
  if (pa.prerelease === null) return 1;
  if (pb.prerelease === null) return -1;
  return pa.prerelease > pb.prerelease ? 1 : -1;
}

/**
 * Returns bundled changelog entries newer than `previousVersion` up to `currentVersion`.
 */
export function getWhatsNewEntries(
  previousVersion,
  currentVersion,
  changelog = BUNDLED_CHANGELOG,
  lang = getLang()
) {
  if (!previousVersion || !currentVersion) return [];
  if (compareSemver(currentVersion, previousVersion) <= 0) return [];

  return changelog
    .filter(
      (entry) =>
        compareSemver(entry.version, previousVersion) > 0 &&
        compareSemver(entry.version, currentVersion) <= 0
    )
    .sort((a, b) => compareSemver(b.version, a.version))
    .map((entry) => ({
      version: entry.version,
      items: entry.notes?.[lang] ?? entry.notes?.fr ?? entry.notes?.en ?? [],
    }))
    .filter((entry) => entry.items.length > 0);
}

/**
 * Evaluates whether "What's New" should be shown once on startup after an update.
 * Never triggers on a fresh install (when lastSeenVersion is absent or invalid).
 */
export function evaluateWhatsNew({
  currentVersion,
  lastSeenVersion,
  saveLastSeenVersion,
  changelog = BUNDLED_CHANGELOG,
  lang = getLang(),
}) {
  if (!parseSemver(currentVersion)) {
    return { show: false, version: currentVersion, entries: [] };
  }

  if (!lastSeenVersion || !parseSemver(lastSeenVersion)) {
    saveLastSeenVersion?.(currentVersion);
    return { show: false, version: currentVersion, entries: [] };
  }

  const cmp = compareSemver(currentVersion, lastSeenVersion);
  if (cmp <= 0) {
    return { show: false, version: currentVersion, entries: [] };
  }

  const entries = getWhatsNewEntries(lastSeenVersion, currentVersion, changelog, lang);
  saveLastSeenVersion?.(currentVersion);

  return {
    show: entries.length > 0,
    version: currentVersion,
    entries,
  };
}

/**
 * Converts GitHub release markdown notes into a concise plain-text summary.
 */
export function summarizeReleaseBody(body, maxLength = 260) {
  if (typeof body !== 'string' || !body.trim()) return '';
  const plain = body
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength - 1).trimEnd()}…`;
}

export function isNativeAndroidApp() {
  return Boolean(typeof window !== 'undefined' && window.Capacitor?.isNativePlatform?.());
}

/**
 * Checks the latest GitHub Release without an auth token.
 * Designed to fail silently on offline, timeout, or rate-limit responses.
 */
export async function checkForGitHubUpdate({
  currentVersion,
  repo = GITHUB_REPO,
  fetchFn = globalThis.fetch,
  timeoutMs = 4500,
} = {}) {
  if (typeof fetchFn !== 'function' || !parseSemver(currentVersion)) {
    return null;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return null;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timerId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetchFn(`https://api.github.com/repos/${repo}/releases/latest`, {
      method: 'GET',
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller?.signal,
    });

    if (!response?.ok) {
      return null;
    }

    const data = await response.json();
    if (!data || data.draft || data.prerelease) {
      return null;
    }

    const parsedTag = parseSemver(data.tag_name);
    if (!parsedTag || compareSemver(parsedTag.normalized, currentVersion) <= 0) {
      return null;
    }

    const fallbackUrl = `https://github.com/${repo}/releases/latest`;
    const releaseUrl =
      typeof data.html_url === 'string' && data.html_url.startsWith('https://github.com/')
        ? data.html_url
        : fallbackUrl;

    return {
      version: parsedTag.normalized,
      tagName: data.tag_name,
      summary: summarizeReleaseBody(data.body),
      releaseUrl,
    };
  } catch {
    return null;
  } finally {
    if (timerId !== null) {
      clearTimeout(timerId);
    }
  }
}
