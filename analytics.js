(() => {
  const loading = document.getElementById('loading');
  const game = document.getElementById('workshop-game');
  function showStartupError() {
    if (!loading.isConnected) return;
    loading.hidden = true;
    document.getElementById('bootError').hidden = false;
  }
  game.addEventListener('error', showStartupError);
  window.addEventListener('error', event => {
    if (event instanceof ErrorEvent && event.filename.startsWith(location.origin)) showStartupError();
  });

  if (location.protocol !== 'https:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;

  const measurementId = 'G-0C93CH87D7';
  const pageUrl = new URL(location.pathname, location.origin);
  const query = new URLSearchParams(location.search);
  for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const value = query.get(name);
    if (value && /^[a-z0-9_-]{1,80}$/i.test(value)) pageUrl.searchParams.set(name, value);
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  gtag('js', new Date());
  gtag('config', measurementId, {
    page_location: pageUrl.href,
    page_referrer: document.referrer ? new URL(document.referrer).origin : '',
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(tag);

  const idleAfter = 60_000;
  let started = false;
  let lastActivity = null;
  let measuredUntil = null;

  function record(sessions, activeMilliseconds) {
    gtag('event', 'bead_play', {
      play_sessions: sessions,
      active_play_seconds: Math.round(activeMilliseconds) / 1000,
    });
  }

  function flush(now, pause = false) {
    if (measuredUntil === null) return;
    const idleAt = lastActivity + idleAfter;
    const end = Math.min(now, idleAt);
    if (end > measuredUntil) record(0, end - measuredUntil);
    measuredUntil = pause || now >= idleAt ? null : end;
  }

  function activity() {
    if (document.visibilityState !== 'visible' || !document.hasFocus()) return;
    const now = performance.now();
    if (!started) {
      started = true;
      record(1, 0);
    }
    if (measuredUntil !== null && now >= lastActivity + idleAfter) flush(now);
    if (measuredUntil === null) measuredUntil = now;
    lastActivity = now;
  }

  function milestone(name) {
    gtag('event', name);
  }

  window.beadAnalytics = { activity, milestone };
  document.addEventListener('pointerdown', event => {
    if (started && event.isTrusted) activity();
  });
  document.addEventListener('pointermove', event => {
    if (started && event.isTrusted && event.buttons && performance.now() - lastActivity >= 250) activity();
  });
  document.addEventListener('keydown', event => {
    if (started && event.isTrusted && !event.repeat) activity();
  });

  setInterval(() => flush(performance.now()), 15_000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush(performance.now(), true);
  });
  window.addEventListener('blur', () => flush(performance.now(), true));
  window.addEventListener('pagehide', () => flush(performance.now(), true));
})();