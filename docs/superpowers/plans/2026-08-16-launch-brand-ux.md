# MSCW Launch Brand and UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn MSCW into one coherent, differentiated, accessible productivity product with a polished core journey, consistent marketing, and verified App Store and Play Store launch assets.

**Architecture:** Preserve the existing Expo Router application, Zustand data model, Firebase/RevenueCat integrations, and working routes. Establish a single brand source of truth, apply it through shared tokens and focused UI primitives, then refine the highest-value journey in controlled passes: onboarding → capture/triage → daily plan → Zen execution → review/upgrade. Treat the static landing site and store listing as downstream consumers of the same positioning and visual system.

**Tech Stack:** Expo SDK 55, Expo Router, React Native 0.83, React 19, TypeScript, NativeWind/Tailwind, Zustand, Jest/Jest Expo, Firebase, RevenueCat, static HTML/CSS/JS marketing site.

---

## Scope boundaries

- Keep existing task behavior, synchronization, purchases, integrations, and route structure unless audit evidence shows a launch-blocking problem.
- Do not add broad new features before launch. Improve comprehension, activation, trust, conversion, accessibility, and finish.
- Keep core planning usable without an account. Authentication remains an optional sync benefit.
- Preserve both light and dark appearance, reduced-motion behavior, safe areas, and phone-first layouts.
- Use one public product name everywhere. The current `MSCW`/`FocusMust` split must be resolved before visual implementation.
- Do not implement a visual redesign until three current-app-grounded concepts have been generated and one has been selected.
- Before writing Expo code, read the exact Expo SDK 55 documentation at `https://docs.expo.dev/versions/v55.0.0/` for every Expo API touched.

## Intended launch outcome

The memorable product idea is **a daily capacity boundary that protects focus**. A new user should understand the 8-point constraint in under 30 seconds, create and size a real task during onboarding, see a credible daily plan immediately, and enter focused execution without learning Agile jargon first.

## File responsibility map

| Area | Files | Responsibility |
| --- | --- | --- |
| Brand source of truth | `docs/brand/brand-brief.md`, `docs/brand/voice-and-copy.md`, `docs/brand/launch-messaging.md` | Naming, positioning, promise, voice, terminology, approved copy |
| Visual tokens | `src/constants/theme.ts`, `src/global.css`, `global.css`, `tailwind.config.js`, `src/hooks/useAccentTheme.ts` | Color, typography, spacing, radius, elevation, motion, semantic priorities |
| Shared UI | `src/components/ui/AdaptiveGlass.tsx`, `src/components/ui/AmbientBackground.tsx`, new focused primitives under `src/components/ui/` | Reusable accessible surfaces and feedback patterns |
| App shell | `src/app/_layout.tsx`, `src/components/SafeScreen.tsx` | Navigation hierarchy, safe areas, tab behavior, app-wide themes |
| Activation | `src/app/onboarding.tsx`, `src/app/auth.tsx` | First-run education, first task, capacity setup, optional account path |
| Core journey | `src/app/index.tsx`, `src/app/backlog.tsx`, `src/app/triage.tsx`, `src/app/zen.tsx`, `src/app/sprint.tsx` | Capture, prioritize, commit, focus, and reflect |
| Monetization/trust | `src/app/paywall.tsx`, `src/app/explore.tsx`, `src/constants/legal.ts` | Pro value, purchase confidence, restore and policy access |
| Marketing | `landing/index.html`, `landing/styles.css`, `landing/script.js` | Product promise, proof, conversion path, responsive launch site |
| Product identity | `app.json`, `assets/images/`, `landing/assets/` | Display name, icon, splash, screenshots, social preview |
| Launch proof | `src/__tests__/`, `docs/STORE_SUBMISSION.md`, `docs/PRODUCTION_SETUP.md`, `scripts/validate-production-config.js` | Regression tests, store checklist, configuration validation |

---

### Task 1: Capture and audit the current launch journey

**Files:**
- Create: `docs/design-audit/launch-journey.md`
- Create: `docs/design-audit/screenshots/01-onboarding.png`
- Create: `docs/design-audit/screenshots/02-today-empty.png`
- Create: `docs/design-audit/screenshots/03-task-created.png`
- Create: `docs/design-audit/screenshots/04-triage.png`
- Create: `docs/design-audit/screenshots/05-daily-plan.png`
- Create: `docs/design-audit/screenshots/06-zen.png`
- Create: `docs/design-audit/screenshots/07-paywall.png`
- Create: `docs/design-audit/screenshots/08-analytics.png`

- [ ] **Step 1: Establish a clean test state**

Use a development account or local-only state with no personal data. Record the viewport/device, color scheme, and content fixture at the top of `docs/design-audit/launch-journey.md`.

- [ ] **Step 2: Run the app and capture the complete core flow**

Run:

```bash
npm run web
```

Capture every named step above at a consistent phone viewport. Inspect each saved screenshot and reject loading, cropped, blank, or wrong-state images.

- [ ] **Step 3: Audit each step against launch criteria**

For every screenshot, document:

- the user goal;
- what is immediately clear;
- the largest UX friction;
- visible accessibility risks such as contrast, target size, labeling, or hierarchy;
- trust/conversion risks;
- the smallest high-impact correction.

- [ ] **Step 4: Rank findings**

Use four levels: launch blocker, activation risk, conversion risk, polish. Prioritize structural changes before typography and surface styling.

- [ ] **Step 5: Commit the audit evidence**

```bash
git add docs/design-audit
git commit -m "docs: audit the launch user journey"
```

---

### Task 2: Resolve positioning and select the visual direction

**Files:**
- Create: `docs/brand/brand-brief.md`
- Create: `docs/brand/voice-and-copy.md`
- Create: `docs/brand/launch-messaging.md`
- Create: `docs/brand/concepts/`

- [ ] **Step 1: Decide the public product name**

Evaluate `MSCW` and `FocusMust` against memorability, pronunciation, searchability, legal/store collision risk, and connection to the 8-point capacity promise. Record one public name and, if needed, keep the other only as an internal methodology label.

- [ ] **Step 2: Lock positioning**

Write the following exact sections in `docs/brand/brand-brief.md`:

```markdown
## Audience
Independent professionals and overloaded knowledge workers who routinely plan more work than they can finish.

## Problem
Infinite task lists hide capacity and create guilt instead of a realistic commitment.

## Promise
Choose what matters, fit it to your real capacity, and finish the day with a credible win.

## Product mechanism
MoSCoW priority plus Fibonacci effort inside a deliberate daily point limit.

## Differentiator
The product makes saying “not today” a first-class planning action.

## Personality
Calm, decisive, candid, protective, and quietly energizing.
```

- [ ] **Step 3: Define terminology and voice**

In `docs/brand/voice-and-copy.md`, map internal methodology to plain user language. Use “daily capacity” before “Fibonacci estimation,” “priority” before “MoSCoW,” and explain specialist terms only when they improve a decision.

- [ ] **Step 4: Generate exactly three grounded mobile concepts**

Use the accepted screenshots from Task 1 as attached references. Generate three independent 390×844 concepts for the Today/daily-plan screen, each preserving the 8-point constraint, primary action, real task data, and phone-only presentation.

- [ ] **Step 5: Pause for visual selection**

Do not edit app UI until the user selects one generated concept or requests a refinement. Save the selected image in `docs/brand/concepts/selected-today.png`.

- [ ] **Step 6: Derive launch messaging from the approved direction**

Create a message hierarchy in `docs/brand/launch-messaging.md`: one-line promise, 3 benefit pillars, onboarding headlines, paywall value proposition, store subtitle, short description, long-description outline, and landing-page hero.

- [ ] **Step 7: Commit the approved brand foundation**

```bash
git add docs/brand
git commit -m "docs: define launch brand and positioning"
```

---

### Task 3: Build the brand system into shared tokens

**Files:**
- Modify: `src/constants/theme.ts`
- Modify: `src/hooks/useAccentTheme.ts`
- Modify: `src/global.css`
- Modify: `global.css`
- Modify: `tailwind.config.js`
- Create: `src/constants/motion.ts`
- Test: `src/__tests__/theme.test.ts`

- [ ] **Step 1: Write failing token tests**

Test that light/dark themes expose semantic background, surface, text, muted text, border, primary, success, warning, and destructive colors; that spacing and radius scales are monotonic; and that every accent theme provides readable light/dark values.

- [ ] **Step 2: Run the focused test and confirm failure**

```bash
npx jest src/__tests__/theme.test.ts --runInBand
```

Expected: FAIL because the complete semantic token contract and motion tokens do not yet exist.

- [ ] **Step 3: Implement the selected system**

Move literal app-shell colors from `src/app/_layout.tsx` into `src/constants/theme.ts`. Define semantic roles instead of screen-specific color names. Keep MoSCoW priority colors distinct from the configurable accent so task meaning never changes with personalization.

- [ ] **Step 4: Define restrained motion**

Export `MotionDuration`, `MotionEasing`, and reduced-motion-safe defaults from `src/constants/motion.ts`. Reserve celebratory motion for completed focus work and major milestones.

- [ ] **Step 5: Run the tests and lint**

```bash
npx jest src/__tests__/theme.test.ts --runInBand
npm run lint
```

Expected: PASS with no new lint errors.

- [ ] **Step 6: Commit the token system**

```bash
git add src/constants/theme.ts src/constants/motion.ts src/hooks/useAccentTheme.ts src/global.css global.css tailwind.config.js src/__tests__/theme.test.ts
git commit -m "feat: establish the launch design system"
```

---

### Task 4: Refine shared UI primitives and app navigation

**Files:**
- Modify: `src/components/ui/AdaptiveGlass.tsx`
- Modify: `src/components/ui/AmbientBackground.tsx`
- Create: `src/components/ui/PrimaryButton.tsx`
- Create: `src/components/ui/SectionHeader.tsx`
- Create: `src/components/ui/CapacityMeter.tsx`
- Modify: `src/components/SafeScreen.tsx`
- Modify: `src/app/_layout.tsx`
- Test: `src/__tests__/uiPrimitives.test.tsx`

- [ ] **Step 1: Write failing interaction and accessibility tests**

Cover button role/label/disabled state, capacity-meter value text, reduced-motion behavior, and selected navigation state.

- [ ] **Step 2: Verify the tests fail**

```bash
npx jest src/__tests__/uiPrimitives.test.tsx --runInBand
```

- [ ] **Step 3: Implement focused primitives**

Use React Native components and the existing icon library. Do not draw icons or brand assets with ad hoc SVG/CSS. Keep minimum interactive targets at 44×44 points and expose state via accessible labels and values.

- [ ] **Step 4: Simplify navigation hierarchy**

Keep Today, Sprint, Backlog, and Calendar as first-class destinations. Move lower-frequency destinations behind contextual links or overflow if the audit confirms five visible tabs compete for attention. Preserve hidden Zen, archive, onboarding, paywall, auth, analytics, and explore routes.

- [ ] **Step 5: Verify at narrow and wide phone widths**

Check at 320, 390, and 430 CSS pixels, in light and dark mode, with large text where supported.

- [ ] **Step 6: Commit shared UI**

```bash
git add src/components/ui src/components/SafeScreen.tsx src/app/_layout.tsx src/__tests__/uiPrimitives.test.tsx
git commit -m "feat: refine shared UI and navigation"
```

---

### Task 5: Rebuild onboarding around first value

**Files:**
- Modify: `src/app/onboarding.tsx`
- Modify: `src/app/auth.tsx`
- Test: `src/__tests__/onboarding.test.tsx`

- [ ] **Step 1: Write failing activation tests**

Test that a user can understand the capacity limit, choose capacity, enter a first real task, finish without signing in, and land on Today with that task visible. Test that terms acceptance remains explicit and that optional sign-in does not block completion.

- [ ] **Step 2: Confirm test failure**

```bash
npx jest src/__tests__/onboarding.test.tsx --runInBand
```

- [ ] **Step 3: Reduce the onboarding sequence**

Replace the current concept-heavy five-step sequence with no more than three purposeful stages: promise, capacity/first task, ready state. Introduce MoSCoW/Fibonacci vocabulary contextually instead of requiring it before the first outcome.

- [ ] **Step 4: Improve completion confidence**

Show a clear step indicator, back behavior, input recovery, terms status, and a final preview of what will appear on Today. Keep Sign In secondary and explain its benefit as sync/backup.

- [ ] **Step 5: Run tests and visually verify**

```bash
npx jest src/__tests__/onboarding.test.tsx --runInBand
npm run lint
```

Capture fresh onboarding screenshots at 320×568 and 390×844 and verify no clipped copy or keyboard-obscured controls.

- [ ] **Step 6: Commit onboarding**

```bash
git add src/app/onboarding.tsx src/app/auth.tsx src/__tests__/onboarding.test.tsx
git commit -m "feat: accelerate first-run activation"
```

---

### Task 6: Polish the core plan-and-focus journey

**Files:**
- Modify: `src/app/index.tsx`
- Modify: `src/app/backlog.tsx`
- Modify: `src/app/triage.tsx`
- Modify: `src/app/zen.tsx`
- Modify: `src/app/sprint.tsx`
- Modify: `src/components/SwipeableCard.tsx`
- Modify: `src/components/AITriageDrawer.tsx`
- Modify: `src/components/AISprintArchitectDrawer.tsx`
- Test: `src/__tests__/launchJourney.test.tsx`

- [ ] **Step 1: Write a failing core-journey test**

Cover capture → assign points/priority → commit within capacity → start Zen → complete → see progress. Include over-capacity and empty-state recovery.

- [ ] **Step 2: Confirm failure**

```bash
npx jest src/__tests__/launchJourney.test.tsx --runInBand
```

- [ ] **Step 3: Stabilize screen geometry**

Lock safe-area behavior, content width, bottom-tab clearance, sticky actions, and keyboard behavior before styling. Preserve current route and store contracts.

- [ ] **Step 4: Apply the selected visual hierarchy**

Make remaining daily capacity the primary status, the next meaningful action obvious, and task priority/effort scannable. Avoid nested cards and decorative blur where spacing or a divider is enough.

- [ ] **Step 5: Make gestures discoverable and recoverable**

Keep swipe shortcuts only with visible alternatives. Add undo for destructive/archive actions where existing store behavior permits it, and ensure buttons expose accessible names.

- [ ] **Step 6: Strengthen empty, loading, success, and limit states**

Every core screen must tell the user what happened and what to do next. Over-capacity messaging should feel protective, not punitive.

- [ ] **Step 7: Verify behavior**

```bash
npx jest src/__tests__/launchJourney.test.tsx --runInBand
npx jest src/__tests__/taskGestureSwipe.test.tsx src/__tests__/triage.test.ts src/__tests__/zenDashboard.test.tsx --runInBand
npm run lint
```

- [ ] **Step 8: Commit the core journey**

```bash
git add src/app/index.tsx src/app/backlog.tsx src/app/triage.tsx src/app/zen.tsx src/app/sprint.tsx src/components/SwipeableCard.tsx src/components/AITriageDrawer.tsx src/components/AISprintArchitectDrawer.tsx src/__tests__/launchJourney.test.tsx
git commit -m "feat: polish the core planning journey"
```

---

### Task 7: Improve monetization, trust, and retention surfaces

**Files:**
- Modify: `src/app/paywall.tsx`
- Modify: `src/app/explore.tsx`
- Modify: `src/app/analytics.tsx`
- Modify: `src/components/DailyRetroModal.tsx`
- Modify: `src/components/SprintScorecardModal.tsx`
- Modify: `src/components/FeedbackPrompt.tsx`
- Test: `src/__tests__/paywallUX.test.tsx`

- [ ] **Step 1: Write failing paywall and trust tests**

Cover localized prices, package selection, restore, close behavior, entitlement value labels, policy links, and purchase error recovery.

- [ ] **Step 2: Reframe the paywall around outcomes**

Lead with expanded planning power, sync, and integrations; clearly distinguish free core planning from Pro benefits. Remove feature-list inflation, retain transparent billing language, and keep restore/policies visible.

- [ ] **Step 3: Turn analytics into reinforcement**

Prioritize capacity accuracy, Must-Have completion, and sustainable consistency over vanity metrics. Ensure retrospective prompts are short, optional, and useful immediately.

- [ ] **Step 4: Run tests**

```bash
npx jest src/__tests__/paywallUX.test.tsx src/__tests__/purchasesConfig.test.ts src/__tests__/feedbackPrompt.test.tsx src/__tests__/sprintRetroShare.test.tsx --runInBand
```

- [ ] **Step 5: Commit monetization and retention polish**

```bash
git add src/app/paywall.tsx src/app/explore.tsx src/app/analytics.tsx src/components/DailyRetroModal.tsx src/components/SprintScorecardModal.tsx src/components/FeedbackPrompt.tsx src/__tests__/paywallUX.test.tsx
git commit -m "feat: clarify pro value and progress feedback"
```

---

### Task 8: Align the marketing site with the product

**Files:**
- Modify: `landing/index.html`
- Modify: `landing/styles.css`
- Modify: `landing/script.js`
- Create or replace: `landing/assets/og-launch.png`
- Create or replace: `landing/assets/app-home.png`
- Create: `landing/accessibility-smoke.test.js`

- [ ] **Step 1: Remove launch-risk claims**

Remove unsupported ratings, user counts, pseudo-testimonials, and unverifiable “science” claims. Replace them with product evidence: the capacity mechanism, real screenshots, privacy posture, and transparent pricing.

- [ ] **Step 2: Apply the approved name and message hierarchy**

Use the exact public name and copy from `docs/brand/launch-messaging.md` in title tags, metadata, JSON-LD, navigation, hero, feature sections, pricing, and footer.

- [ ] **Step 3: Rebuild the landing hierarchy**

Use one primary download/join CTA, a focused product visual, a three-step “capture → constrain → focus” explanation, feature proof, pricing, FAQ, and trust links. Replace literal Markdown `**` in HTML copy with semantic `<strong>` elements.

- [ ] **Step 4: Create real launch imagery**

Use accepted app screenshots or generated brand assets fitted to their exact slots. Do not use fake dashboards, CSS drawings, or unverified UI.

- [ ] **Step 5: Verify responsive and keyboard behavior**

Run the site locally and check 320, 768, and 1440 pixel widths, visible focus, menu keyboard behavior, heading order, form labels, contrast, reduced motion, and no horizontal overflow.

- [ ] **Step 6: Commit marketing alignment**

```bash
git add landing
git commit -m "feat: align marketing with the launch brand"
```

---

### Task 9: Produce app identity and store assets

**Files:**
- Modify: `app.json`
- Replace: `assets/images/icon.png`
- Replace: `assets/images/splash-icon.png`
- Create: `assets/store/ios/`
- Create: `assets/store/android/`
- Modify: `docs/STORE_SUBMISSION.md`

- [ ] **Step 1: Verify identity configuration**

Confirm display name, slug, bundle/package ID, URL scheme, version, build numbers, orientation, tablet support, permissions, privacy manifests, and notification copy match the final product.

- [ ] **Step 2: Generate and inspect production identity assets**

Create the icon, adaptive icon layers, splash art, and social preview from the approved brand direction. Inspect every exported raster at native size; verify safe-zone crops and legibility at small sizes.

- [ ] **Step 3: Capture the minimum store screenshot story**

Use production-candidate builds and realistic non-personal data. Capture onboarding/value, Today capacity, triage, Zen focus, and analytics. Write one benefit-led caption per screenshot using launch messaging.

- [ ] **Step 4: Update store copy**

Make the app name, subtitle, descriptions, keywords, support URLs, privacy disclosures, and review notes consistent with actual behavior and the chosen public name.

- [ ] **Step 5: Commit identity and store assets**

```bash
git add app.json assets docs/STORE_SUBMISSION.md
git commit -m "chore: prepare launch identity and store assets"
```

---

### Task 10: Run launch hardening and release gates

**Files:**
- Modify: `docs/PRODUCTION_SETUP.md`
- Modify: `docs/STORE_SUBMISSION.md`
- Modify: `scripts/validate-production-config.js`
- Create: `docs/launch/qa-matrix.md`
- Create: `docs/launch/release-scorecard.md`

- [ ] **Step 1: Run automated verification**

```bash
npm test -- --runInBand
npm run lint
npm run validate:production
npx expo export --platform web
```

Expected: all tests pass, lint has no errors, production configuration validates, and Expo export completes.

- [ ] **Step 2: Run platform configuration checks**

```bash
npx expo-doctor
npx expo config --type public
```

Resolve SDK/version/config warnings against the exact Expo SDK 55 documentation.

- [ ] **Step 3: Complete the physical-device QA matrix**

On at least one supported iPhone and one supported Android phone, verify fresh install, onboarding, large text, dark/light mode, task lifecycle, notifications, haptics, calendar permissions, offline use, sign-in/out, sync, purchase, restore, cancellation/error handling, account deletion, and app relaunch persistence.

- [ ] **Step 4: Re-audit the final visual journey**

Capture the same eight states from Task 1. Compare before/after at identical viewport and content state. Record fixed, remaining, and intentionally deferred findings in `docs/launch/release-scorecard.md`.

- [ ] **Step 5: Verify public launch surfaces**

Confirm privacy, terms, support, and account-deletion URLs return HTTP 200; metadata and social preview are correct; store copy matches in-app behavior; all support contact paths are monitored.

- [ ] **Step 6: Build release candidates**

```bash
eas build --platform ios --profile production
eas build --platform android --profile production
```

Expected: signed production artifacts complete successfully and install through TestFlight/Internal Testing.

- [ ] **Step 7: Define go/no-go criteria**

Release only when there are zero launch blockers, zero broken core-journey tests, no purchase/restore/account-deletion failures, no inaccessible primary actions, no unsupported marketing claims, and all required store/privacy metadata is complete.

- [ ] **Step 8: Commit release documentation**

```bash
git add docs/PRODUCTION_SETUP.md docs/STORE_SUBMISSION.md docs/launch scripts/validate-production-config.js
git commit -m "chore: complete launch readiness gates"
```

---

## Recommended execution order and checkpoints

1. **Evidence checkpoint:** complete Task 1 and review the ranked audit.
2. **Direction checkpoint:** complete Task 2 and select exactly one visual concept.
3. **System checkpoint:** complete Tasks 3–4 and verify shared tokens/primitives before screen work.
4. **Activation checkpoint:** complete Tasks 5–6 and measure whether a new user can reach first value without help.
5. **Market checkpoint:** complete Tasks 7–9 and ensure app, site, store, and paywall tell the same story.
6. **Release checkpoint:** complete Task 10; ship only after the go/no-go gate passes.

## Success measures

- New users can explain the daily-capacity idea after onboarding.
- A first task is created and committed during the first session.
- The next primary action is visually clear on every core screen.
- Naming, promise, palette, typography, and screenshots are consistent across app, landing page, paywall, and store listing.
- Core planning remains available without sign-in or purchase.
- Primary actions meet target-size, labeling, contrast, and reduced-motion expectations.
- Purchase, restore, sync, permissions, notifications, and account deletion pass real-device QA.
- Marketing contains no unsupported adoption, rating, testimonial, or scientific claims.

## Self-review

- Spec coverage: branding, UX optimization, marketability, app-store readiness, accessibility, monetization, marketing, and release QA are each owned by a task.
- Dependency order: visual implementation is gated by audit evidence and user concept selection; store/marketing work consumes the same approved brand source.
- Scope control: feature expansion is explicitly deferred; existing routing, state, sync, and purchases remain intact.
- Verification: every implementation workstream has focused tests plus a final cross-platform release gate.

