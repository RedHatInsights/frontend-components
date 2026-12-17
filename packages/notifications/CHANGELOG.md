## 6.12.4 (2026-12-17)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.15.4
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.25

## 6.12.3 (2026-12-16)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components-translations to 5.0.4
- Updated @redhat-cloud-services/frontend-components to 7.15.3
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.24

## 6.12.2 (2026-12-15)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components-translations to 5.0.3
- Updated @redhat-cloud-services/frontend-components to 7.15.2
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.23

## 6.12.1 (2026-12-14)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components-translations to 5.0.2
- Updated @redhat-cloud-services/frontend-components to 7.15.1
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.22

## 6.12.0 (2026-12-14)

### 🚀 Features

- **@redhat-cloud-services/frontend-components-advisor-components,@redhat-cloud-services/frontend-components-notifications,@redhat-cloud-services/frontend-components-remediations,@redhat-cloud-services/rule-components:** localize defaults ([#2496](https://github.com/RedHatInsights/frontend-components/pull/2496))

### ❤️ Thank You

- gpt-6.1-sol
- gpt-6.2-sol via EnMaaS
- Petr Šimon

## 6.11.30 (2026-12-11)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.15.0

## 6.11.29 (2026-12-10)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.14.0
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.21

## 6.11.28 (2026-12-07)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.13.0
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.20

## 6.11.27 (2026-12-02)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components-translations to 5.0.1
- Updated @redhat-cloud-services/frontend-components to 7.12.1
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.19

## 6.11.26 (2026-12-01)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.12.0

## 6.11.25 (2026-11-30)

### 🚀 Features

- ⚠️  **@redhat-cloud-services/frontend-components-translations:** load library catalogs on demand ([42c8524d](https://github.com/RedHatInsights/frontend-components/commit/42c8524d))

### ⚠️  Breaking Changes

- **@redhat-cloud-services/frontend-components-translations:** load library catalogs on demand  ([42c8524d](https://github.com/RedHatInsights/frontend-components/commit/42c8524d))
  remove the synchronous translatedMessages/translatedMessages deep export.
  Use IntlProvider for lazy bundled messages or supply your own messages prop.
  Remove the legacy bundled Czech catalog; caller-supplied Czech messages remain supported.

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components-translations to 5.0.0
- Updated @redhat-cloud-services/frontend-components to 7.11.1
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.18

### ❤️ Thank You

- gpt-6.1-sol
- Petr Šimon

## 6.11.24 (2026-11-23)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.11.0

## 6.11.23 (2026-11-18)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.21
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.17

## 6.11.22 (2026-11-18)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.20
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.16

## 6.11.21 (2026-11-12)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.19
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.15

## 6.11.20 (2026-11-12)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.18
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.14

## 6.11.19 (2026-11-04)

### 🩹 Fixes

- **notifications:** inert clipped notifications and drop the shared root id ([94e2d1de](https://github.com/RedHatInsights/frontend-components/commit/94e2d1de))
- **notifications:** pause auto-dismiss while a notification is out of view ([e509b15f](https://github.com/RedHatInsights/frontend-components/commit/e509b15f))
- **notifications:** let clicks pass through the shared root's margins ([72457077](https://github.com/RedHatInsights/frontend-components/commit/72457077))
- **notifications:** mark the shared root and clip its overflow ([6cb315e7](https://github.com/RedHatInsights/frontend-components/commit/6cb315e7))
- **notifications:** stack multiple portal instances in one shared root ([8cd9d1b0](https://github.com/RedHatInsights/frontend-components/commit/8cd9d1b0))

### ❤️ Thank You

- Riccardo Forina

## 6.11.18 (2026-10-23)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.17
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.13

## 6.11.17 (2026-10-23)

### 🩹 Fixes

- **deps:** update npm minor and patch dependencies ([#2451](https://github.com/RedHatInsights/frontend-components/pull/2451))

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.16
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.12

### ❤️ Thank You

- Charles Mulder @charlesmulder

## 6.11.16 (2026-10-20)

### 🩹 Fixes

- **@redhat-cloud-services/frontend-components-notifications:** break NotificationPortal circular import ([92d04d82](https://github.com/RedHatInsights/frontend-components/commit/92d04d82))

### ❤️ Thank You

- Petr Šimon

## 6.11.15 (2026-10-09)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.15
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.11

## 6.11.14 (2026-10-05)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.14
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.10

## 6.11.13 (2026-10-01)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.13
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.9

## 6.11.12 (2026-09-22)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.12
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.8

## 6.11.11 (2026-09-07)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.11
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.7

## 6.11.10 (2026-09-04)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.10
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.6

## 6.11.9 (2026-09-03)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.9
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.5

## 6.11.8 (2026-09-02)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.8

## 6.11.7 (2026-08-27)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.7

## 6.11.6 (2026-08-24)

### 🩹 Fixes

- **deps:** update npm minor and patch dependencies ([#2408](https://github.com/RedHatInsights/frontend-components/pull/2408))

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.6
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.4

### ❤️ Thank You

- Charles Mulder @charlesmulder

## 6.11.5 (2026-08-12)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.5
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.3

## 6.11.4 (2026-07-28)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.4
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.2

## 6.11.3 (2026-07-21)

### 🚀 Features

- **notifications:** add actionLinks prop ([#2386](https://github.com/RedHatInsights/frontend-components/pull/2386))

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.3

### ❤️ Thank You

- Claude Opus 4.6
- Řehoř

## 6.11.2 (2026-07-16)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.2

## 6.11.1 (2026-07-13)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.1
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.1

## 6.11.0 (2026-07-09)

### 🩹 Fixes

- **notifications:** remove React.FC type annotation ([a4d26d96](https://github.com/RedHatInsights/frontend-components/commit/a4d26d96))

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.10.0
- Updated @redhat-cloud-services/frontend-components-utilities to 7.5.0

### ❤️ Thank You

- Claude Opus 4.6
- platex-rehor-bot

## 6.9.1 (2026-05-29)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.7.1

## 6.9.0 (2026-05-29)

### 🚀 Features

- **eslint-config:** warn against React.FC and React.FunctionComponent usage ([#2324](https://github.com/RedHatInsights/frontend-components/pull/2324))

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.7.0
- Updated @redhat-cloud-services/frontend-components-utilities to 7.4.0

### ❤️ Thank You

- Charles Mulder
- platex-rehor-bot

## 6.8.0 (2026-05-26)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.6.0

## 6.7.0 (2026-05-26)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.5.0

## 6.6.4 (2026-05-26)

### 🩹 Fixes

- **RHINENG-24556:** fix remove after clearNotifications ([391b8bba](https://github.com/RedHatInsights/frontend-components/commit/391b8bba))

### ❤️ Thank You

- Anastasiia Surai

## 6.6.3 (2026-05-18)

### 🩹 Fixes

- **components:** update @scalprum packages and enforce Node 24/npm 11 requirements ([60db421d](https://github.com/RedHatInsights/frontend-components/commit/60db421d))

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.4.3
- Updated @redhat-cloud-services/frontend-components-utilities to 7.3.2

### ❤️ Thank You

- Charles Mulder

## 6.6.2 (2026-05-07)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.4.2

## 6.6.1 (2026-04-24)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.4.1
- Updated @redhat-cloud-services/frontend-components-utilities to 7.3.1

## 6.6.0 (2026-04-23)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.4.0
- Updated @redhat-cloud-services/frontend-components-utilities to 7.3.0

## 6.5.1 (2026-04-10)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.3.1
- Updated @redhat-cloud-services/frontend-components-utilities to 7.2.1

## 6.5.0 (2026-03-30)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.3.0
- Updated @redhat-cloud-services/frontend-components-utilities to 7.2.0

## 6.4.0 (2026-03-27)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.2.0

## 6.3.1 (2026-03-18)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.1.1
- Updated @redhat-cloud-services/frontend-components-utilities to 7.1.1

## 6.3.0 (2026-03-18)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.1.0
- Updated @redhat-cloud-services/frontend-components-utilities to 7.1.0

## 6.2.1 (2026-03-13)

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.0.45
- Updated @redhat-cloud-services/frontend-components-utilities to 7.0.40

## 6.2.0 (2026-03-13)

### 🚀 Features

- **notifications:** widen NotificationID from UUID template literal to string ([3077a130](https://github.com/RedHatInsights/frontend-components/commit/3077a130))
- **notifications:** add autoDismiss and dismissDelay to NotificationConfig type ([918a7da2](https://github.com/RedHatInsights/frontend-components/commit/918a7da2))

### 🧱 Updated Dependencies

- Updated @redhat-cloud-services/frontend-components to 7.0.44

### ❤️ Thank You

- Charles Mulder
- Claude Opus 4.6

# Changelog

This file was generated using [@jscutlery/semver](https://github.com/jscutlery/semver).

## [6.1.13](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.12...@redhat-cloud-services/frontend-components-notifications-6.1.13) (2025-10-07)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `7.0.9`
* `@redhat-cloud-services/frontend-components` updated to version `7.0.11`
## [6.1.12](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.11...@redhat-cloud-services/frontend-components-notifications-6.1.12) (2025-10-06)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `7.0.10`
## [6.1.11](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.10...@redhat-cloud-services/frontend-components-notifications-6.1.11) (2025-09-22)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `7.0.9`
## [6.1.10](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.9...@redhat-cloud-services/frontend-components-notifications-6.1.10) (2025-09-18)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `7.0.8`
* `@redhat-cloud-services/frontend-components` updated to version `7.0.8`
## [6.1.9](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.8...@redhat-cloud-services/frontend-components-notifications-6.1.9) (2025-09-16)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `7.0.7`
* `@redhat-cloud-services/frontend-components` updated to version `7.0.7`
## [6.1.8](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.7...@redhat-cloud-services/frontend-components-notifications-6.1.8) (2025-09-10)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `7.0.6`
* `@redhat-cloud-services/frontend-components` updated to version `7.0.6`
## [6.1.7](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.6...@redhat-cloud-services/frontend-components-notifications-6.1.7) (2025-09-03)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `7.0.5`
* `@redhat-cloud-services/frontend-components` updated to version `7.0.5`
## [6.1.6](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.5...@redhat-cloud-services/frontend-components-notifications-6.1.6) (2025-08-27)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `7.0.4`
* `@redhat-cloud-services/frontend-components` updated to version `7.0.4`
## [6.1.5](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.4...@redhat-cloud-services/frontend-components-notifications-6.1.5) (2025-08-07)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `7.0.3`
* `@redhat-cloud-services/frontend-components` updated to version `7.0.3`
## [6.1.4](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.3...@redhat-cloud-services/frontend-components-notifications-6.1.4) (2025-08-05)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `7.0.2`
* `@redhat-cloud-services/frontend-components` updated to version `7.0.2`
## [6.1.3](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.2...@redhat-cloud-services/frontend-components-notifications-6.1.3) (2025-08-04)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `7.0.1`
* `@redhat-cloud-services/frontend-components` updated to version `7.0.1`
## [6.1.2](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.1...@redhat-cloud-services/frontend-components-notifications-6.1.2) (2025-08-04)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `7.0.0`
* `@redhat-cloud-services/frontend-components` updated to version `7.0.0`
## [6.1.1](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.1.0...@redhat-cloud-services/frontend-components-notifications-6.1.1) (2025-07-23)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `6.1.1`
* `@redhat-cloud-services/frontend-components` updated to version `6.1.1`
## [6.1.0](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.0.2...@redhat-cloud-services/frontend-components-notifications-6.1.0) (2025-06-30)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `6.1.0`

### Features

* updating to patternfly 6.2.2 ([84fd736](https://github.com/RedHatInsights/frontend-components/commit/84fd73673b826a732267e5ed8f7eba87c2add683))

## [6.0.2](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.0.1...@redhat-cloud-services/frontend-components-notifications-6.0.2) (2025-06-24)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `6.0.9`
## [6.0.1](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-6.0.0...@redhat-cloud-services/frontend-components-notifications-6.0.1) (2025-06-19)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `6.1.0`
* `@redhat-cloud-services/frontend-components` updated to version `6.0.8`
## [6.0.0](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-5.0.7...@redhat-cloud-services/frontend-components-notifications-6.0.0) (2025-04-29)


### ⚠ BREAKING CHANGES

* **notifications:** remove redux dependency from notifications package

### Features

* **notifications:** remove redux dependency from notifications package ([bcb0074](https://github.com/RedHatInsights/frontend-components/commit/bcb0074fa81cf1b1ed64fa4fc619ed74de3cd1ab))

## [5.0.7](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-5.0.6...@redhat-cloud-services/frontend-components-notifications-5.0.7) (2025-04-28)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `6.0.5`
* `@redhat-cloud-services/frontend-components` updated to version `6.0.7`
## [5.0.6](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-5.0.5...@redhat-cloud-services/frontend-components-notifications-5.0.6) (2025-04-23)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `6.0.4`
* `@redhat-cloud-services/frontend-components` updated to version `6.0.6`
## [5.0.5](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-5.0.4...@redhat-cloud-services/frontend-components-notifications-5.0.5) (2025-04-22)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `6.0.3`
* `@redhat-cloud-services/frontend-components` updated to version `6.0.5`
## [5.0.4](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-5.0.3...@redhat-cloud-services/frontend-components-notifications-5.0.4) (2025-04-02)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `6.0.4`
## [5.0.3](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-5.0.2...@redhat-cloud-services/frontend-components-notifications-5.0.3) (2025-04-01)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `6.0.3`
## [5.0.2](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-5.0.1...@redhat-cloud-services/frontend-components-notifications-5.0.2) (2025-03-06)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `6.0.2`
* `@redhat-cloud-services/frontend-components` updated to version `6.0.2`
## [5.0.1](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-5.0.0...@redhat-cloud-services/frontend-components-notifications-5.0.1) (2025-03-05)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `6.0.1`
* `@redhat-cloud-services/frontend-components` updated to version `6.0.1`
## [5.0.0](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.23...@redhat-cloud-services/frontend-components-notifications-5.0.0) (2025-03-05)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `6.0.0`
* `@redhat-cloud-services/frontend-components` updated to version `6.0.0`

### ⚠ BREAKING CHANGES

* **deps:** upgrade PatternFly to v6

### Features

* **deps:** upgrade PatternFly to v6 ([bb48cda](https://github.com/RedHatInsights/frontend-components/commit/bb48cdabd98f05bd8bcd0e330ef27025a50b5274))

## [4.1.23](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.22...@redhat-cloud-services/frontend-components-notifications-4.1.23) (2025-02-28)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `5.0.13`
* `@redhat-cloud-services/frontend-components` updated to version `5.2.12`
## [4.1.22](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.21...@redhat-cloud-services/frontend-components-notifications-4.1.22) (2025-02-28)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `5.0.12`
* `@redhat-cloud-services/frontend-components` updated to version `5.2.11`
## [4.1.21](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.20...@redhat-cloud-services/frontend-components-notifications-4.1.21) (2025-02-27)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.2.10`
## [4.1.20](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.19...@redhat-cloud-services/frontend-components-notifications-4.1.20) (2025-02-19)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.2.9`
## [4.1.19](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.18...@redhat-cloud-services/frontend-components-notifications-4.1.19) (2025-02-14)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.2.8`
## [4.1.18](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.17...@redhat-cloud-services/frontend-components-notifications-4.1.18) (2025-02-14)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.2.7`
## [4.1.17](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.16...@redhat-cloud-services/frontend-components-notifications-4.1.17) (2025-02-11)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.2.6`
## [4.1.16](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.15...@redhat-cloud-services/frontend-components-notifications-4.1.16) (2025-02-10)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `5.0.11`
* `@redhat-cloud-services/frontend-components` updated to version `5.2.5`

### Bug Fixes

* add version ranges for react-redux 8.x.x and 9.x.x ([#2159](https://github.com/RedHatInsights/frontend-components/issues/2159)) ([5d32d44](https://github.com/RedHatInsights/frontend-components/commit/5d32d44ec06c723d0efaa8ab2cc4f6a9c73c7805))

## [4.1.15](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.14...@redhat-cloud-services/frontend-components-notifications-4.1.15) (2025-02-07)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.2.4`
## [4.1.14](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.13...@redhat-cloud-services/frontend-components-notifications-4.1.14) (2025-01-28)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `5.0.10`
* `@redhat-cloud-services/frontend-components` updated to version `5.2.3`
## [4.1.13](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.12...@redhat-cloud-services/frontend-components-notifications-4.1.13) (2025-01-28)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `5.0.9`
* `@redhat-cloud-services/frontend-components` updated to version `5.2.2`
## [4.1.12](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.11...@redhat-cloud-services/frontend-components-notifications-4.1.12) (2025-01-27)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `5.0.8`
* `@redhat-cloud-services/frontend-components` updated to version `5.2.1`

### Bug Fixes

* **build:** fix release postTarget nested dependencies ([4895cd2](https://github.com/RedHatInsights/frontend-components/commit/4895cd2eba32336a220ddec442916858400ebb3e))

## [4.1.11](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.10...@redhat-cloud-services/frontend-components-notifications-4.1.11) (2025-01-23)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.2.0`
## [4.1.10](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.9...@redhat-cloud-services/frontend-components-notifications-4.1.10) (2025-01-16)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.1.3`
## [4.1.9](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.8...@redhat-cloud-services/frontend-components-notifications-4.1.9) (2025-01-15)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `5.0.7`
* `@redhat-cloud-services/frontend-components` updated to version `5.1.2`
## [4.1.8](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.7...@redhat-cloud-services/frontend-components-notifications-4.1.8) (2025-01-14)


### Bug Fixes

* **notifications:** use latest version of fec packages ([241ba26](https://github.com/RedHatInsights/frontend-components/commit/241ba26231c2f2388507d64a9c0482eab3e73d84))

## [4.1.7](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.6...@redhat-cloud-services/frontend-components-notifications-4.1.7) (2025-01-14)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `5.0.6`
* `@redhat-cloud-services/frontend-components` updated to version `5.1.1`
## [4.1.6](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.5...@redhat-cloud-services/frontend-components-notifications-4.1.6) (2025-01-14)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.1.0`
## [4.1.5](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.4...@redhat-cloud-services/frontend-components-notifications-4.1.5) (2025-01-13)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `5.0.5`
* `@redhat-cloud-services/frontend-components` updated to version `5.0.5`
## [4.1.4](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.3...@redhat-cloud-services/frontend-components-notifications-4.1.4) (2024-12-17)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.0.4`
## [4.1.3](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.2...@redhat-cloud-services/frontend-components-notifications-4.1.3) (2024-12-13)

### Dependency Updates

* `@redhat-cloud-services/frontend-components` updated to version `5.0.3`
## [4.1.2](https://github.com/RedHatInsights/frontend-components/compare/@redhat-cloud-services/frontend-components-notifications-4.1.1...@redhat-cloud-services/frontend-components-notifications-4.1.2) (2024-12-02)

### Dependency Updates

* `@redhat-cloud-services/frontend-components-utilities` updated to version `5.0.4`
* `@redhat-cloud-services/frontend-components` updated to version `5.0.2`
