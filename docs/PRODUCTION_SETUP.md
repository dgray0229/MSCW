# Production configuration

The application builds without credentials, but live provider features require the following production configuration.

## EAS environment

Create these variables in the EAS `production` environment:

- `EXPO_PUBLIC_RC_IOS_KEY`: RevenueCat iOS public SDK key beginning with `appl_`.
- `EXPO_PUBLIC_RC_ANDROID_KEY`: RevenueCat Android public SDK key beginning with `goog_`.
- `EXPO_PUBLIC_RC_WEB_KEY`: RevenueCat Billing web public SDK key.
Version 1.0 uses deterministic local planning helpers and does not require or call a remote AI service.
Remove any legacy `EXPO_PUBLIC_GEMINI_API_KEY` before building. Expo public variables are bundled into the client and must never contain provider secrets.

## Firebase social authentication

- Enable Google and Apple providers in Firebase Authentication.
- Add every production web hostname to Firebase Authentication authorized domains and to the Google OAuth web client's authorized JavaScript origins.
- Enable Google Tasks API and Google Calendar API for the Google Cloud project.
- Enable Sign in with Google for the iOS Firebase app, download a new `GoogleService-Info.plist`, and confirm it contains `REVERSED_CLIENT_ID`.
- Store `GoogleService-Info.plist` and `google-services.json` as EAS file variables named `GOOGLE_SERVICE_INFO_PLIST` and `GOOGLE_SERVICES_JSON`. The existing EAS pre-install hook copies them into place.
- Configure Apple Services ID/web return URLs for Firebase's Apple OAuth handler.

## RevenueCat

- Configure the `MSCW Pro` entitlement and current offering with the monthly, annual, and lifetime products used by the paywall.
- Use `com.devingray.mscw.pro.monthly`, `com.devingray.mscw.pro.annual`, and `com.devingray.mscw.pro.lifetime` in both stores and RevenueCat.
- Never use RevenueCat `sk_` secret API keys in the application. Rotate any secret key that has previously appeared in a client environment or generated bundle.
- Configure a RevenueCat Billing app and its web products so browser purchases use the same `MSCW Pro` entitlement.
- The Firebase UID is used as the RevenueCat App User ID on every platform so entitlements follow the user across devices.

## Public release pages

- Publish `landing/` to `https://mscw-e2cee.web.app` before submitting either store listing.
- Verify `/privacy`, `/terms`, `/support`, and `/delete-account` return HTTP 200 over HTTPS.
- Confirm and monitor the support address shown on the support page.
- Deploy `firestore.rules` so signed-in users can delete feedback associated with their account.
- Use `docs/STORE_SUBMISSION.md` for listing copy, product identifiers, privacy disclosures, and reviewer notes.

## Release gates

Run these before production builds:

```sh
npm ci
npm run validate:production
npx expo-doctor
npx expo lint
npx tsc --noEmit
npm test -- --runInBand
npx expo export --platform web
npx expo export --platform ios --platform android
eas build --profile production --platform all
```
