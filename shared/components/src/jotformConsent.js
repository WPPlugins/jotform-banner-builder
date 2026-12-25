const publicOrigin = 'https://www.jotform.com';
const regionalOrigins = ['https://eu.jotform.com', 'https://hipaa.jotform.com'];

// Jotform sends a consent result to the opener. Only this popup and its expected issuer may complete the request.
export function requestJotformConsent(appName, company, usOnly, signal) {
  if (!window.isSecureContext) throw new Error('Open WordPress over HTTPS to connect your account.');
  const popup = window.open('about:blank', '_blank', 'popup,width=640,height=760');
  if (!popup) throw new Error('Allow pop-ups for this site and try again.');

  return new Promise((resolve, reject) => {
    let issuer = publicOrigin;
    let settled = false;
    const finish = (error, result) => {
      if (settled) return;
      settled = true;
      window.removeEventListener('message', receive);
      signal.removeEventListener('abort', cancel);
      clearInterval(closed);
      popup.close();
      if (error) reject(error);
      else resolve(result);
    };
    const cancel = () => finish(new Error('Sign-in was cancelled. Your draft is available.'));
    const receive = event => {
      if (event.source !== popup || (event.origin !== issuer
        && (company || usOnly || !regionalOrigins.includes(event.origin)))) return;
      if (event.data === false) return cancel();
      if (typeof event.data === 'string' && /^login:[a-zA-Z0-9_-]{16,256}$/.test(event.data)) {
        finish(null, { code: event.data.slice(6), domain: event.origin === publicOrigin ? '' : event.origin, company });
      }
    };
    const closed = setInterval(() => { if (popup.closed) cancel(); }, 350);
    signal.addEventListener('abort', cancel);
    window.addEventListener('message', receive);

    const navigate = async () => {
      if (company) {
        const lookup = new URL('https://api.jotform.com/enterprise/company-domain');
        lookup.searchParams.set('slug', company);
        const response = await fetch(lookup, { signal, credentials: 'omit' });
        const data = await response.json();
        const host = data?.content?.domain;
        if (!response.ok || typeof host !== 'string' || !/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i.test(host)) {
          throw new Error('Could not find that Jotform Enterprise account.');
        }
        issuer = 'https://' + host.toLowerCase();
      }
      if (signal.aborted || popup.closed) return;
      const url = new URL('/api/oauth.php', issuer);
      url.search = new URLSearchParams({
        registrationType: 'oauth', client_id: appName, access_type: 'full', auth_type: 'login',
        ref: window.location.origin, integration_auth: '1', isNewLoginFlow: '1', wpPlugin: '1'
      }).toString();
      if (company) {
        // Sign in in this window first so an Enterprise SSO login keeps the same opener.
        const login = new URL('/login/', issuer);
        login.searchParams.set('rp', url.href);
        popup.location.replace(login.href);
      } else {
        popup.location.replace(url.href);
      }
    };
    navigate().catch(error => finish(error));
  });
}
