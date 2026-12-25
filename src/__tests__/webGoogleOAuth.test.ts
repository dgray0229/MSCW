/** @jest-environment jsdom */

describe('Google Identity Services web OAuth', () => {
  beforeEach(() => {
    jest.resetModules();
    document.head.innerHTML = '';
    delete (window as any).google;
  });

  it('loads GIS, returns a live access token, caches granted scopes, and revokes it', async () => {
    let tokenCallback: ((response: any) => void) | undefined;
    const revoke = jest.fn();
    const appendChild = document.head.appendChild.bind(document.head);
    jest.spyOn(document.head, 'appendChild').mockImplementation((node: Node) => {
      const result = appendChild(node);
      (window as any).google = {
        accounts: {
          oauth2: {
            initTokenClient: (config: any) => {
              tokenCallback = config.callback;
              return {
                requestAccessToken: () => tokenCallback?.({
                  access_token: 'live-google-token',
                  expires_in: 3600,
                  scope: 'https://www.googleapis.com/auth/tasks',
                }),
              };
            },
            revoke,
          },
        },
      };
      node.dispatchEvent(new Event('load'));
      return result;
    });

    const oauth = require('../lib/webGoogleOAuth') as typeof import('../lib/webGoogleOAuth');
    const scope = 'https://www.googleapis.com/auth/tasks';
    await expect(oauth.requestGoogleWebAccessToken([scope])).resolves.toBe('live-google-token');
    expect(oauth.getCachedGoogleWebAccessToken([scope])).toBe('live-google-token');
    expect(oauth.getCachedGoogleWebAccessToken(['different-scope'])).toBeNull();

    oauth.revokeGoogleWebAccessToken();
    expect(revoke).toHaveBeenCalledWith('live-google-token');
    expect(oauth.getCachedGoogleWebAccessToken([scope])).toBeNull();
  });
});
