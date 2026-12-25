import { getRevenueCatApiKey } from '../lib/revenueCatConfig';

describe('RevenueCat production key validation', () => {
  const originalIOS = process.env.EXPO_PUBLIC_RC_IOS_KEY;
  const originalAndroid = process.env.EXPO_PUBLIC_RC_ANDROID_KEY;
  const originalWeb = process.env.EXPO_PUBLIC_RC_WEB_KEY;

  afterEach(() => {
    process.env.EXPO_PUBLIC_RC_IOS_KEY = originalIOS;
    process.env.EXPO_PUBLIC_RC_ANDROID_KEY = originalAndroid;
    process.env.EXPO_PUBLIC_RC_WEB_KEY = originalWeb;
  });

  it('accepts only platform public app keys', () => {
    process.env.EXPO_PUBLIC_RC_IOS_KEY = 'appl_public-ios-key';
    process.env.EXPO_PUBLIC_RC_ANDROID_KEY = 'goog_public-android-key';
    expect(getRevenueCatApiKey('ios')).toBe('appl_public-ios-key');
    expect(getRevenueCatApiKey('android')).toBe('goog_public-android-key');
  });

  it('rejects RevenueCat secret keys before they reach a client bundle', () => {
    const secretKey = ['s', 'k_secret-key'].join('');
    process.env.EXPO_PUBLIC_RC_IOS_KEY = secretKey;
    process.env.EXPO_PUBLIC_RC_ANDROID_KEY = secretKey;
    expect(() => getRevenueCatApiKey('ios')).toThrow('Invalid RevenueCat ios SDK key');
    expect(() => getRevenueCatApiKey('android')).toThrow('Invalid RevenueCat android SDK key');
  });

  it('accepts a RevenueCat Billing public key on web', () => {
    process.env.EXPO_PUBLIC_RC_WEB_KEY = 'rcb_public-web-key';
    expect(getRevenueCatApiKey('web')).toBe('rcb_public-web-key');
  });
});
