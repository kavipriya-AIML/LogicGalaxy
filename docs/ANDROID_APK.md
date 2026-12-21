# Android APK Packaging Guide (Trusted Web Activity)

LogicGalaxy uses **Trusted Web Activity (TWA)** via **Bubblewrap** so the deployed HTTPS Progressive Web App runs full-screen as an installable Android app.

## Local Environment Status
On the machine where this repository was generated:
- `java` (JDK 17+), `adb`, Android SDK, and `bubblewrap` CLI were **not installed**.
- Therefore, a compiled/signed `.apk` binary has **not** been generated yet. All TWA configuration and Digital Asset Links templates are prepared below.

## Prerequisites on Your Build Machine
1. **Deploy LogicGalaxy Frontend** to a public HTTPS URL (e.g. `https://logicgalaxy.netlify.app`) with `manifest.webmanifest` and `sw.js` active.
2. Install **JDK 17** and **Android SDK** (or Android Studio).
3. Install Bubblewrap CLI globally:
   ```bash
   npm install -g @bubblewrap/cli
   ```

## Step-by-Step APK Build

### 1. Update `android/twa-manifest.json`
Replace `your-deployed-domain.netlify.app` with your real HTTPS domain in `android/twa-manifest.json`.

### 2. Generate or Prepare a Release Signing Keystore
```bash
keytool -genkey -v -keystore android-release.keystore -alias logicgalaxy -keyalg RSA -keysize 2048 -validity 10000
```
Keep `android-release.keystore` and its passwords **outside git** (already ignored in `.gitignore`).

### 3. Extract Your SHA-256 Fingerprint & Configure Digital Asset Links
```bash
keytool -list -v -keystore android-release.keystore -alias logicgalaxy
```
Copy the `SHA256` fingerprint into `public/.well-known/assetlinks.json` (using `public/.well-known/assetlinks.json.example` as a template), then redeploy your website so `https://<your-domain>/.well-known/assetlinks.json` returns valid JSON with `Content-Type: application/json`.

### 4. Build the Signed APK / AAB
```bash
cd android
bubblewrap init --manifest="https://<your-domain>/manifest.webmanifest"
bubblewrap build
```
Bubblewrap outputs a signed `app-release-signed.apk` (for direct sideloading/testing) and `app-release-bundle.aab` (for Google Play Store).
