---
title: Push notifications people accept
slug: push-notifications
objective: Configure push notifications with expo-notifications, asking for permission at the right time, with channels, valid tokens, and safe deep-link opening.
minutes: 50
---

## The real-world situation

You are a mobile developer at an online pharmacy with 420,000 installs. The "your order is ready for pickup" notification is the feature that most reduces calls to the support center, but the numbers are poor: only **31%** of iOS users granted permission, **18%** of sends fail with a `DeviceNotRegistered` error, and when someone taps the notification while the app is closed, the home screen opens instead of the order. On top of that, legal found that a test notification showed a medication name on the lock screen. You are asked to redesign the whole flow before the winter campaign.

## The concept

A push notification travels through a chain of five links, and each one can break on its own:

1. **Permission.** iOS shows the system dialog **only once**; if the person declines, they can only turn it back on in Settings. Android 13 and later require the `POST_NOTIFICATIONS` runtime permission, and on those versions the dialog does not appear until at least one notification **channel** exists.
2. **Token.** The device gets an APNs token (iOS) or an FCM token (Android). With `expo-notifications`, `getExpoPushTokenAsync({ projectId })` wraps it in an `ExponentPushToken[...]` token that the Expo push service knows how to route. Tokens change when the app is reinstalled or a device is restored.
3. **Registration in your backend.** You store the token **per device**, not per user, and refresh it on every launch.
4. **Sending.** The Expo push service accepts at most 100 messages per request and returns a *ticket* per message. Later you check the **receipts**: `DeviceNotRegistered` means you must stop sending to that token; `MessageTooBig` means you exceeded the 4 KB payload limit.
5. **Receiving.** In the foreground, `setNotificationHandler` decides what to show; when the notification is tapped, a response listener reacts; and if the app was closed, the response is recovered at launch.

Since SDK 53, Expo Go on Android no longer supports remote push notifications: you test them with a development build.

## Worked example

**Step 1. Ask for permission when it adds value.** Instead of asking the first time the app opens, you show your own screen right after the first order: "Want us to tell you when it is ready for pickup?". Only if the person says yes do you trigger the system dialog.

**Step 2. Register the channel, permission, and token:**

```ts
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export async function registerForPush(): Promise<string | null> {
  if (!Device.isDevice) return null; // test push on physical devices
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('orders', {
      name: 'Order status',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  const result = current.granted ? current : await Notifications.requestPermissionsAsync();
  if (!result.granted) return null;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  return data;
}
```

The token is sent to the API with the device identifier and upserted into a `push_devices(user_id, device_id, token, updated_at)` table.

**Step 3. Open the right screen, including on cold start.** The notification carries a route such as `/orders/48213` in `data`. The app validates it against a list of allowed patterns before navigating, both in the listener and at launch:

```tsx
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

const ALLOWED_ROUTE = /^\/orders\/\d{1,10}$/;

export function useNotificationNavigation() {
  const last = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = last?.notification.request.content.data?.url;
    if (typeof url === 'string' && ALLOWED_ROUTE.test(url)) router.push(url);
  }, [last]);
}
```

**Step 4. Send and clean up from the server.** The backend groups messages into batches of 100, stores the tickets, and a few minutes later checks the receipts: it deletes tokens with `DeviceNotRegistered` and raises an alert if `MessageRateExceeded` or `MessageTooBig` appear.

**Step 5. Protect the lock screen.** The visible text is generic ("Your order is ready for pickup"), and the details load inside the app, behind the session.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Asking for permission on first launch | Low opt-in rate, and no second chance on iOS | Your own screen at the moment of value, and the system dialog only after a "yes" |
| Not creating a channel before asking on Android 13+ | The dialog never appears on those devices | Create the channel with `setNotificationChannelAsync` before requesting |
| Storing a single token per user | Notifications reach the iPad but not the phone | A devices table with an upsert on every launch |
| Ignoring receipts | Growing cost and an 18% error rate | Delete tokens with `DeviceNotRegistered` after every batch |
| Sensitive data in the body | The text shows on the lock screen | A generic message, with details inside the authenticated app |
| Navigating to `data.url` without validation | A misconfigured marketing tool opens internal routes | An allowlist of route patterns before `router.push` |

## Professional judgment

- **Push, in-app inbox, or email.** Use push for what is urgent and actionable (order ready, payment declined). Informational updates can wait in an in-app inbox; anything that needs a formal record goes by email.
- **Transactional versus marketing.** Promotions require separate consent in many markets and belong in a separate channel the person can mute without losing order updates.
- **Frequency and timing.** Cap promotional sends per week and respect time zones: a promotion at 3 a.m. is the fastest route to an uninstall.
- **Expo's service, direct APNs and FCM, or a vendor.** Expo's service simplifies credential management and is enough for most apps. Integrate APNs and FCM directly when you need advanced features or volumes that justify the maintenance; a messaging vendor adds segmentation and analytics in exchange for cost and dependency.
- **Data-only notifications are not a sync system.** iOS throttles them based on battery and usage; critical data syncs when the app opens.

## Checklist

- [ ] Permission is requested at a moment of value, with your own screen before the system dialog.
- [ ] On Android, at least one channel exists before requesting permission, and promotions use a separate channel.
- [ ] Tokens are stored per device and refreshed on every launch.
- [ ] The backend processes receipts and removes tokens with `DeviceNotRegistered`.
- [ ] Every notification route is validated before navigating, including on cold start.
- [ ] No sensitive data appears in the visible notification text.

:::callout[Key idea]{type="key"}
A push notification only works if all five links hold: permission asked at the moment of value, a valid channel and token, sends whose receipts you process, and validated opening of the right screen.
:::
