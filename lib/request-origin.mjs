export function isSameOrigin(request, onVercel = false) {
  try {
    const origin = new URL(request.headers.get('origin') || '');
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(origin.hostname);
    return origin.host === request.headers.get('host') &&
      (origin.protocol === 'https:' || (!onVercel && local && origin.protocol === 'http:'));
  } catch { return false; }
}
