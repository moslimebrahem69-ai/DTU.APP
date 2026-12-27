# The Android app

A signed APK that opens the live site full screen, with no browser bar. It loads
`https://dtu-app.vercel.app/` at runtime, so **every deploy reaches the phone
without reinstalling**. A new APK is only needed when the icon, the name, the
package id or a permission changes.

- package: `app.dtu.hanaksh`
- version: 1.1 (versionCode 2)
- minSdk 24, targetSdk 34
- signing certificate SHA-256:
  `C3:E7:D2:54:25:40:3C:7C:7E:F6:B0:74:C6:82:78:E5:E7:4F:5D:E8:74:DD:28:53:68:04:F3:6B:27:82:22:86`

## Where the pieces live

| piece | where |
| --- | --- |
| signing keystore | `dtu-release-v2.keystore`, kept outside this repo |
| keystore password | the vault, item «DTU Android keystore» |
| asset links | `public/.well-known/assetlinks.json` in this repo |
| the built APK | `dtu-1.0.apk`, delivered by hand |

Losing the keystore means the next build is a different app to Android: it will
not install over the old one, and the phone has to uninstall first. Keep it.

## Rebuilding

No Android Studio and no Gradle. The toolchain is a JDK, `build-tools` and one
`android.jar`, all of which can be fetched as plain zips:

```bash
mkdir -p /tmp/and && cd /tmp/and
curl -sL -o jdk17.tar.gz "https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jdk/hotspot/normal/eclipse"
curl -sL -o bt.zip      "https://dl.google.com/android/repository/build-tools_r34-linux.zip"
curl -sL -o plat.zip    "https://dl.google.com/android/repository/platform-33_r02.zip"
tar xzf jdk17.tar.gz && unzip -q bt.zip && unzip -q plat.zip
export JAVA_HOME=$(ls -d /tmp/and/jdk-17*) && export PATH="$JAVA_HOME/bin:$PATH"
BT=/tmp/and/android-14          # build-tools: aapt2, d8, zipalign, apksigner
AJ=/tmp/and/android-13/android.jar
```

Then, from a directory holding `src/`, `res/` and `AndroidManifest.xml`:

```bash
javac -source 8 -target 8 -bootclasspath "$AJ" -classpath "$AJ" -d classes \
  src/app/dtu/hanaksh/MainActivity.java
"$BT/d8" --lib "$AJ" --min-api 23 --output dex classes/app/dtu/hanaksh/*.class

"$BT/aapt2" compile --dir res -o res.zip
"$BT/aapt2" link -o base.apk -I "$AJ" --manifest AndroidManifest.xml -R res.zip \
  --java gen --min-sdk-version 23 --target-sdk-version 33 --auto-add-overlay

cp base.apk unaligned.apk
(cd dex && zip -q -X ../unaligned.apk classes.dex)
"$BT/zipalign" -f -p 4 unaligned.apk aligned.apk

"$BT/apksigner" sign --ks dtu-release-v2.keystore --ks-key-alias dtu \
  --ks-pass pass:"$KEYSTORE_PASSWORD" --key-pass pass:"$KEYSTORE_PASSWORD" \
  --v1-signing-enabled true --v2-signing-enabled true --v3-signing-enabled true \
  --out dtu-1.1.apk aligned.apk

"$BT/apksigner" verify --print-certs dtu-1.1.apk
```

`$KEYSTORE_PASSWORD` comes from the vault. Never put it in a command that is
logged or in a file inside this repo.

## Shipping an update

1. Bump `android:versionCode` (must go up) and `android:versionName` in
   `AndroidManifest.xml`.
2. Run the block above. The certificate fingerprint stays the same, so the new
   APK installs straight over the old one.
3. Send the APK. Android asks to update, not to reinstall.

If the icon, the name, the package id or the permissions change, `assetlinks.json`
does not need touching unless the package id changes; if it does, update both the
package name and the fingerprint there and redeploy.

## Why a WebView shell and not a Trusted Web Activity

A TWA hands the page to Chrome and asks Chrome to hide its toolbar, and Chrome
only does that after it verifies the site's asset links against the app's signing
certificate on the device. When that verification fails the TWA opens with a
Chrome bar, which is exactly the thing the APK exists to avoid.

This shell owns its own WebView, so there is nothing to verify and no bar to
hide: it is full screen by construction. The cost is that it keeps its own
storage, separate from Chrome's, so the student profile is entered once inside
the app. `assetlinks.json` is still published with this app's package and
certificate, so a TWA build can be swapped in later without touching the domain.

## Build notes, learned the hard way

The first build, 1.0, was rejected by the installer on a realme C21Y
(RMX3269, Android 11) with the generic «فشل التثبيت». The artifact checked
clean on every point that matters: `aapt2 dump badging` parsed it,
`aapt2 dump xmltree` showed the launcher activity with `android:exported`,
`dexdump` read the dex header, `zipalign -c -p 4` reported it aligned,
`apksigner verify` passed v1, v2 and v3, and `resources.arsc` was stored
uncompressed and 4-byte aligned, which Android 11 requires.

So the second build removes everything unusual rather than guessing: an
adaptive icon at every density, `minSdk 24`, `targetSdk 34`, and v2 plus v3
signatures. A third, deliberately plain build is kept beside it for a device
that still refuses: `minSdk 21`, `targetSdk 30`, v1 and v2 and v3, plain PNG
icons and no adaptive icon, nothing in the manifest beyond the minimum.
