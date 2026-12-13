# CampusPulse Mobile (Flutter)

A native Flutter companion app for the **CampusPulse · KIIT University** platform, focused on **real-time campus notifications and scheduled deadline alerts**.

## Features

- **Deadline Alert Engine**: Automatically schedules local push notifications **24 hours**, **1 hour**, and **15 minutes** before every upcoming registration or academic deadline using `flutter_local_notifications` + `timezone`.
- **Notification Center**: Live unread badge, unread-only filter, mark as read, mark all read, deduplicated background polling, AI Smart Reminders trigger, and a **Test Alert** button.
- **Campus Events**: Search, category filter chips, event detail sheet, one-click Register/Unregister, and Bookmarks synced with the CampusPulse Express API.
- **Notice Board & Timeline**: Expandable official notices with priority indicators and your chronological activity timeline.
- **Campus AI Assistant & Profile**: Ask questions against your CampusPulse data and customize push/email notification preferences.

## Running the App

1. **Start the CampusPulse backend** in the repository root:
   ```bash
   npm run server
   ```
2. **Generate platform runner folders (if not already present)** and fetch packages inside `flutter_app/`:
   ```bash
   cd flutter_app
   flutter create .
   flutter pub get
   ```
   *(Note: `android/app/src/main/AndroidManifest.xml` and `ios/Runner/Info.plist` are already pre-configured with notification and exact alarm permissions.)*
3. **Run on Android Emulator / Device or iOS Simulator**:
   ```bash
   flutter run
   ```
   - On Android Emulator, the default Server URL `http://10.0.2.2:3001` connects directly to your host machine's Express server.
   - On a physical phone, enter your computer's LAN IP (e.g. `http://192.168.1.10:3001`) in the **CampusPulse Server URL** field on the login screen.

## Testing

```bash
cd flutter_app
flutter test
```
