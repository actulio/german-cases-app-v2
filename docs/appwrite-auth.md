# Appwrite login (removed)

Until December 2026 the app required a Google login through [Appwrite](https://appwrite.io/) before you could
practice. It was removed; this page records how it worked and how to bring it back.

## Why it was there

It was a learning exercise: getting to know Appwrite (a hosted backend: auth, database, storage) and OAuth in
React Native. It was never connected to the app's data.

## How it worked

- **Sign-in** (`app/signIn.tsx` → `lib/appwrite.ts#login`): `account.createOAuth2Token(OAuthProvider.Google, redirectUri)`
  produced a Google OAuth URL. `expo-web-browser`'s `openAuthSessionAsync` opened it and returned to the app's deep
  link (`gca-v2://`) with `userId` and `secret` query params. `account.createSession(userId, secret)` turned those
  into an Appwrite session stored by the SDK.
- **Gate** (`context/authContext.tsx` + `hooks/useAppwrite.ts`): on launch `account.get()` asked Appwrite who was
  logged in. `app/(root)/_layout.tsx` redirected to `/signIn` when there was no user.
- **Profile**: showed the user's name and an initials avatar from `avatars.getInitials(name)`, plus a Logout button
  (`account.deleteSession('current')`).
- **Config**: `EXPO_PUBLIC_APPWRITE_ENDPOINT` and `EXPO_PUBLIC_APPWRITE_PROJECT_ID` env vars, platform id
  `com.tcaldas-gavb.gcav2`, Google enabled as an OAuth provider in the Appwrite console.

## Why it was removed

Progress was only ever stored on the phone (MMKV / AsyncStorage), never in Appwrite. So the login protected nothing
and synced nothing, while it made the app need internet to start and break whenever the Appwrite project or env
vars were missing.

## How to bring it back

The last version with the login is tagged `appwrite-auth`:

```bash
git show appwrite-auth --stat
git checkout appwrite-auth -- lib/appwrite.ts context/authContext.tsx hooks/useAppwrite.ts app/signIn.tsx constants/images.ts assets/images
npm install react-native-appwrite react-native-url-polyfill
```

Then re-add `<AuthProvider>` in `app/_layout.tsx`, the redirect in `app/(root)/_layout.tsx`, and create a `.env`
with the two env vars. To make it useful this time, sync progress to an Appwrite database collection.
