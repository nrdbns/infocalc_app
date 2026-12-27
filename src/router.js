/**
 * Hash-based router (#/select, #/calc/<programId>[?sem=0|1], #/result/<programId>).
 */

export function parseHash(hashStr = window.location.hash) {
  const cleaned = (hashStr || '').replace(/^#/, '');
  const [pathPart, queryPart = ''] = cleaned.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  const route = parts[0] || '';
  const programId = parts[1] ? decodeURIComponent(parts[1]) : null;

  const params = new URLSearchParams(queryPart);
  const semRaw = params.get('sem');
  const semIndex = semRaw !== null && /^\d+$/.test(semRaw) ? Number(semRaw) : null;

  if (route === 'calc' && programId) {
    return { view: 'calc', programId, semIndex };
  }
  if (route === 'result' && programId) {
    return { view: 'result', programId, semIndex: null };
  }
  if (route === 'select') {
    return { view: 'select', programId: null, semIndex: null };
  }
  return { view: null, programId: null, semIndex: null };
}

export function navigateTo(hash) {
  const normalized = hash.startsWith('#') ? hash : `#${hash}`;
  if (window.location.hash === normalized) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  } else {
    window.location.hash = normalized;
  }
}
