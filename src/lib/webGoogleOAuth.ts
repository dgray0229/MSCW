const GOOGLE_WEB_CLIENT_ID = '515447198418-rlde94lrm4vk6181sm8p7be8cd0u50a0.apps.googleusercontent.com';
const GOOGLE_IDENTITY_SCRIPT = 'https://accounts.google.com/gsi/client';

type GoogleTokenResponse = {
  access_token?: string;
  expires_in?: number;
  scope?: string;
  error?: string;
  error_description?: string;
};

type GoogleOAuthNamespace = {
  accounts: {
    oauth2: {
      initTokenClient(config: {
        client_id: string;
        scope: string;
        callback: (response: GoogleTokenResponse) => void;
        error_callback: (error: { type?: string }) => void;
      }): { requestAccessToken(config?: { prompt?: string }): void };
      revoke(token: string, callback?: () => void): void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleOAuthNamespace;
  }
}

let scriptPromise: Promise<void> | null = null;
let accessToken: string | null = null;
let accessTokenExpiresAt = 0;
let grantedScopes = new Set<string>();

function loadGoogleIdentityServices(): Promise<void> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return Promise.reject(new Error('Google browser authorization is only available on web.'));
  }
  if (window.google?.accounts?.oauth2) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_IDENTITY_SCRIPT}"]`);
    const script = existing || document.createElement('script');
    const onLoad = () => window.google?.accounts?.oauth2
      ? resolve()
      : reject(new Error('Google Identity Services loaded without the OAuth API.'));
    script.addEventListener('load', onLoad, { once: true });
    script.addEventListener('error', () => reject(new Error('Could not load Google Identity Services.')), { once: true });
    if (!existing) {
      script.src = GOOGLE_IDENTITY_SCRIPT;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }).catch((error) => {
    scriptPromise = null;
    throw error;
  });

  return scriptPromise!;
}

export async function requestGoogleWebAccessToken(scopes: string[]): Promise<string> {
  if (
    accessToken &&
    Date.now() < accessTokenExpiresAt - 60_000 &&
    scopes.every((scope) => grantedScopes.has(scope))
  ) return accessToken;
  await loadGoogleIdentityServices();

  return new Promise<string>((resolve, reject) => {
    const timeout = window.setTimeout(() => reject(new Error('Google authorization timed out or was closed.')), 120_000);
    const finish = (callback: () => void) => {
      window.clearTimeout(timeout);
      callback();
    };
    const client = window.google!.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_WEB_CLIENT_ID,
      scope: scopes.join(' '),
      callback: (response) => finish(() => {
        if (!response.access_token) {
          reject(new Error(response.error_description || response.error || 'Google did not return an access token.'));
          return;
        }
        accessToken = response.access_token;
        accessTokenExpiresAt = Date.now() + Math.max(0, response.expires_in || 3600) * 1000;
        grantedScopes = new Set((response.scope || scopes.join(' ')).split(/\s+/).filter(Boolean));
        resolve(response.access_token);
      }),
      error_callback: (error) => finish(() => reject(new Error(`Google authorization failed: ${error.type || 'popup error'}.`))),
    });
    client.requestAccessToken({ prompt: '' });
  });
}

export function getCachedGoogleWebAccessToken(scopes: string[] = []): string | null {
  return accessToken &&
    Date.now() < accessTokenExpiresAt - 60_000 &&
    scopes.every((scope) => grantedScopes.has(scope))
    ? accessToken
    : null;
}

export function revokeGoogleWebAccessToken(): void {
  const token = accessToken;
  accessToken = null;
  accessTokenExpiresAt = 0;
  grantedScopes = new Set();
  if (token && typeof window !== 'undefined' && window.google?.accounts?.oauth2) {
    window.google.accounts.oauth2.revoke(token);
  }
}
