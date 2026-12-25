# Lithe launch-readiness audit — 2026-08-17

## Scope

Combined UX, accessibility, security, cost, and release-readiness review of the public landing page, native onboarding, cloud synchronization, reminders, feedback collection, hosting configuration, and Expo production setup.

## User goal and accessibility target

Help an overwhelmed user understand Lithe quickly, begin planning without an account, and use optional cloud, reminder, and purchase features without surprise permissions or hidden data handling. Visual checks target responsive reflow, clear hierarchy, keyboard access, reduced motion, and safe-area behavior; screenshots alone do not establish WCAG conformance.

## Flow evidence

1. **Previous landing page — needs attention.** The running `:4173` preview was stale and retained the old dark visual system. Evidence: [01-landing-desktop.png](./01-landing-desktop.png).
2. **Refreshed landing page, desktop — healthy.** The live source now matches the app's cream/crimson system, keeps one dominant promise, and presents the product screenshot without overpowering the copy. Evidence: [02-landing-refreshed-desktop.png](./02-landing-refreshed-desktop.png).
3. **Refreshed landing page, mobile — healthy.** Hero copy, calls to action, and mockup reflow without clipping at 390 × 844. The menu exposes expanded state and the page includes a keyboard skip link. Evidence: [03-landing-refreshed-mobile.png](./03-landing-refreshed-mobile.png).
4. **Native onboarding, iPhone 17 Pro — healthy with development-only overlay.** Actions remain below the Dynamic Island and the primary path is clear. The gray gear is Expo Dev Client chrome and is not part of a production build. Evidence: [04-native-onboarding.png](./04-native-onboarding.png).

## Implemented improvements

- Daily reminders now ask permission only after the user enables them, avoid duplicate schedules, and cancel only Lithe's recurring reminders.
- Cloud updates are debounced by 1.2 seconds so a burst of local edits becomes one Firestore write.
- Firestore user documents are owner-only, limited to the expected top-level schema, and capped at 250 tasks.
- Feedback writes require an authenticated owner and enforce field and text-length constraints; guests are routed to support instead of an open write endpoint.
- Firebase Hosting now sends a content security policy, clickjacking protection, MIME sniffing protection, a restrictive permissions policy, and a privacy-preserving referrer policy.
- Settings, Analytics, Archive, and Paywall no longer nest their primary vertical scroll view inside another vertical scroll view.
- Landing navigation and accordions expose expanded state, keyboard focus is visible, reduced-motion preferences are respected, and unsupported founder-benefit claims were removed.
- Expo SDK 55 dependencies were aligned to Expo Doctor's current compatible patch set.
- The production validator now rejects legacy public Gemini keys and non-HTTPS remote AI endpoints.

## Remaining release gates

1. Add production RevenueCat public client keys to the EAS production environment.
2. Re-download the iOS Firebase configuration after enabling Google Sign-In; it must contain `REVERSED_CLIENT_ID`.
3. Replace the legacy `support@focusmust.com` contact on public legal pages with the final monitored Lithe support address.
4. Deploy the hardened Firestore rules and Firebase Hosting configuration before external testing.
5. Run purchase, restore, account deletion, notification, calendar, and synchronization tests on physical iOS and Android devices.
6. Review the remaining npm advisories with the next Expo SDK patch. They are in Expo/Metro build tooling; npm's proposed forced fix downgrades Expo to SDK 53 and must not be used.

## Evidence limits

- No production credentials, store products, or external provider dashboards were changed.
- No physical-device biometric, push, purchase, calendar, or background-sync behavior was tested.
- Screen-reader announcements, dynamic type extremes, switch control, and full keyboard traversal still require device-level QA.
