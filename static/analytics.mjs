// No third-party script, persistent consent, or user-supplied URLs.
const panel = document.querySelector('#usage');
if (panel && location.origin === 'https://raysynapse.com' && location.pathname === '/' &&
    navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl) {
  const button = panel.querySelector('button');
  const website = panel.dataset.website;
  let enabled = false;
  function send(name) {
    fetch('https://umami.coolify.georgekal.com/api/send', {
      method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer',
      keepalive: true, redirect: 'error', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({type: 'event', payload: {website, hostname: 'raysynapse.com', url: '/', name}})
    }).catch(() => {}); // Never interrupt a copy or navigation.
  }
  panel.hidden = false;
  button.addEventListener('click', () => {
    enabled = !enabled;
    button.textContent = enabled ? 'Stop analytics' : 'Allow analytics';
    if (enabled) send();
  });
  window.addEventListener('pagehide', () => {
    enabled = false;
    button.textContent = 'Allow analytics';
  });
  document.addEventListener('click', event => {
    if (!enabled) return;
    const target = event.target.closest('button, a');
    if (target?.matches('button.copy')) send('copy-click');
    else if (target?.matches('a[href="docs/starter/"]')) send('starter-click');
    else if (target?.matches('a[href="https://github.com/georgevibing/raysynapse"]')) send('github-click');
  });
}
