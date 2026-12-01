# D1 · Disconnected native Mini test

The Android version opens Mini signed out. Its four entry journeys use fictional examples. The approved reference for Mini's interaction order, labels, palette and visual composition is `kimaniks001/mini@0650e8c2cba2ae6d57f22e093cdf666a6e18134d`. The native port records these source references.

| Reference at the reviewed Mini pin | D1 use |
| --- | --- |
| `src/mini/MiniExperience.tsx` and `src/mini/mini.css` | Phone-first Mini shell, heading, optional composer, four starting points and progressive disclosure. Native React Native controls and platform fonts. |
| `src/assets/brand/securepay/securepay-mark-green.png` | Exact asset copied to `assets/mini/securepay-mark-green.png`. |
| `src/mini/MiniExploreWithYourAi.tsx` | Exact public educational guide copied to `src/mini/publicAiGuide.ts`. Only that guide can be copied to the Android clipboard from D1. |
| `MiniBuyStore.tsx`, `MiniSellSomething.tsx`, `MiniPaySomeone.tsx`, collection entry in `MiniExperience.tsx` and `miniLanguages.ts` | Native walkthroughs for the approved entries, core language choices and separate review steps. Commercial authority and live dependencies remain in SecurePayAPI. |

`npm run typecheck`, `npm run check:ui-safety`, `npm run check:api-contract` and `node --experimental-strip-types --test scripts/check-d1-boundary.mjs` are local checks. The existing historical mobile routes and contract-check mappers are retained for W21. They are inaccessible from the D1 navigation stack. Both the runtime transport selection and the Android Internet permission are disabled in the disconnected package.

`scripts/build-d1-apk.sh` generates the Android project with a reviewed SDK 57 bare template, compiles the release variant, aligns it and signs with a fresh disposable key. It requires an approved separate application ID, JDK 17, the locked npm installation, Android SDK platform/build tools 36 and the NDK and Gradle versions documented in MasterOak. Each key is discarded after the build. A later build signed by another disposable key needs a fresh installation of the test package. Existing company signing and production package identity remain separate.
