export function getRevenueCatApiKey(platform: string): string | null {
  const key = platform === 'ios'
    ? process.env.EXPO_PUBLIC_RC_IOS_KEY
    : platform === 'android'
      ? process.env.EXPO_PUBLIC_RC_ANDROID_KEY
      : platform === 'web'
        ? process.env.EXPO_PUBLIC_RC_WEB_KEY
      : undefined;
  if (!key) return null;

  const expectedPrefix = platform === 'ios' ? 'appl_' : platform === 'android' ? 'goog_' : null;
  if (key.startsWith('sk_') || key.startsWith('test_') || (expectedPrefix && !key.startsWith(expectedPrefix))) {
    throw new Error(
      `Invalid RevenueCat ${platform} SDK key. Expected a ${expectedPrefix || 'web billing'} public app key; secret and test keys are not allowed.`
    );
  }
  return key;
}
