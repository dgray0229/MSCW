# Lithe 1.0 store submission

## Listing copy

**Name:** Lithe: Daily Capacity Planner

**Apple subtitle:** A Lighter Daily Plan

**Google short description:** Carry less. Build a realistic day around the work that matters most.

**Primary category:** Productivity

**Secondary Apple category:** Utilities

**Apple keywords:** focus,tasks,planner,capacity,priority,backlog,timer,productivity,goals,daily

**Full description:**

Lithe turns an overwhelming backlog into a realistic daily plan.

Capture everything competing for your attention, weigh each task by impact and effort, then remove or defer what does not deserve today. Lithe helps you commit only what fits your actual capacity and protect time for focused execution.

Key features:

- Choose work by impact using Must, Should, Could, or Won’t
- Build a daily plan that fits your capacity
- Break large tasks into achievable steps
- Run focused work sessions with ambient sound
- Review sprint progress, streaks, and completion trends
- Sync tasks across signed-in devices
- Connect supported calendars and task services
- Upgrade to Lithe Pro for expanded planning and integration features

Core planning works without an account. Cloud sync, connected services, and purchases are optional.

Privacy policy: https://mscw-e2cee.web.app/privacy

Support: https://mscw-e2cee.web.app/support

## Product configuration

Create matching products in App Store Connect, Google Play Console, and RevenueCat:

| Product | Identifier | Type |
| --- | --- | --- |
| Monthly Pro | `com.devingray.mscw.pro.monthly` | Auto-renewing monthly subscription |
| Annual Pro | `com.devingray.mscw.pro.annual` | Auto-renewing annual subscription |
| Lifetime Pro | `com.devingray.mscw.pro.lifetime` | Non-consumable one-time purchase |

Attach all three products to the existing RevenueCat `MSCW Pro` entitlement and the current offering. This legacy internal identifier is preserved for purchase compatibility and is not shown to customers. The app selects packages by RevenueCat package type and displays the localized store price.

## Store URLs and review details

- Privacy policy: `https://mscw-e2cee.web.app/privacy`
- Terms of use: `https://mscw-e2cee.web.app/terms`
- Support: `https://mscw-e2cee.web.app/support`
- Account deletion: `https://mscw-e2cee.web.app/delete-account`
- Bundle ID / package: `com.devingray.mscw`
- Version: `1.0.0`
- Sign-in is optional for core features. Give reviewers a dedicated test account only if they need to inspect cloud synchronization.
- Tell Apple reviewers that account deletion is under Settings → Cloud Account → Delete Cloud Profile & Data.
- Tell reviewers that subscriptions can be restored from the Lithe Pro screen.

## Privacy and data-safety declarations

Confirm these answers against the production provider dashboards before submission:

| Data | Purpose | Linked to identity | Required |
| --- | --- | --- | --- |
| Email address, display name, user ID | Authentication and cloud account | Yes | Only for signed-in features |
| Tasks, goals, planning settings | App functionality and synchronization | Yes when signed in | No |
| Calendar events and task-service data | User-requested integration | Yes | No |
| Purchase and entitlement data | Purchases and subscription access | Yes | No |
| Feedback text and support metadata | Support and product improvement | Yes when signed in | No |
- Declare Firebase, RevenueCat, Apple, and Google as service providers.
- Declare encrypted transport and the in-app deletion mechanism.
- Select **No** for advertising and cross-app tracking unless production analytics or advertising behavior is added.
- Select **No** for selling user data.
- Complete Apple privacy nutrition labels and Google Data Safety with the same answers.

## Rating and content

- Productivity app; no ads, gambling, sexual content, violence, drugs, or unrestricted web browsing.
- Locally generated planning suggestions and user-authored task content do not make the app a social network.
- Answer the rating questionnaires from actual production behavior rather than relying on this draft.

## Assets

- Use `assets/images/icon.png` as the 1024×1024 store icon.
- Capture screenshots from the final production candidate on a supported phone.
- Minimum screenshot set: onboarding or home, triage, daily plan, focus mode, and analytics.
- Do not upload tablet screenshots; `supportsTablet` is disabled for the first iOS release.

## External release checklist

1. Confirm and monitor the support address shown on the support page.
2. Publish `landing/` to `mscw-e2cee.web.app` so all four public policy URLs return HTTP 200.
3. Create the app and products in both store consoles.
4. Enable Apple and Google providers in Firebase and authorize the production domains.
5. Enable Google Tasks and Google Calendar APIs for the production project.
6. Upload valid Firebase configuration files and RevenueCat public values to the EAS `production` environment.
7. Upload the Google Play service-account key to EAS and let EAS manage native signing credentials.
8. Deploy the updated Firestore rules before enabling account deletion in production.
9. Build and upload to TestFlight and Google Play internal testing.
10. Complete physical-device purchase, restore, permission, synchronization, and account-deletion tests before store review.
