# Vita Track

A React Native mobile app starter built with Expo, TypeScript and NativeWind. It covers the app shell most mobile products need first: splash and onboarding, phone based sign in, a home screen, and settings with language and theme switching.

> Status: UI and app structure only. Authentication is mocked (no backend), so this is a base to build on, not a finished product.

## Features

- Splash screen and onboarding flow
- Sign in and sign up with a phone number input and a 6 digit verification code screen
- Mock auth context (`AuthContext`) with `sendVerificationCode`, `verifyCode` and `signOut`, ready to be wired to a real SMS or backend provider
- Settings screen with language selector (i18next) and light, dark or system theme switcher
- Global state with Zustand (language and theme stores) and persisted storage with AsyncStorage
- File based routing with Expo Router, styling with NativeWind (Tailwind CSS)
- Reusable components: Button, TextInput, PhoneInput, VerificationCodeInput, ThemeSwitcher, LanguageSelector

## Tech stack

| Area | Tools |
|---|---|
| Framework | Expo 53, React Native 0.79, React 19 |
| Language | TypeScript |
| Routing | Expo Router, React Navigation |
| Styling | NativeWind, Tailwind CSS |
| State | Zustand, AsyncStorage |
| i18n | i18next, react-i18next |

## Getting started

Requires Node.js 18+ and the Expo tooling.

```bash
git clone https://github.com/MuhammadMurtuzaZafar/vita-track.git
cd vita-track
npm install
npx expo start
```

Then press `a` for an Android emulator, `i` for the iOS simulator, or `w` for web. You can also scan the QR code with Expo Go.

### Demo sign in

Authentication is mocked. Enter any phone number and use the verification code `123456`.

## Project structure

```
app/                 Expo Router routes (auth, onboarding, home, settings)
src/core/            Auth context, i18n, stores, theme and storage helpers
src/presentation/    Screens and common UI components
components/          Shared themed components
constants/           Colors, icons and images
```

## Roadmap

- Replace the mock auth with a real phone verification provider
- Add the actual health tracking features behind the home screen
- Add more languages to the i18n resources

## Author

Muhammad Murtuza, Senior AI Engineer. [LinkedIn](https://www.linkedin.com/in/muhammad-murtuza/) | [GitHub](https://github.com/MuhammadMurtuzaZafar)
