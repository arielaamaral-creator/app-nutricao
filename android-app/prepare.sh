#!/usr/bin/env bash
# Ajusta o projeto Android gerado pelo Capacitor (rodado pelo GitHub Actions depois de `npx cap add android`).
set -euo pipefail
cd "$(dirname "$0")"
A=android/app
# Health Connect exige Android 8+.
sed -i 's/minSdkVersion = [0-9]*/minSdkVersion = 26/' android/variables.gradle
# Ícones, cor de fundo e ícone da notificação.
cp -r res/. $A/src/main/res/
find $A/src/main/res -name splash.png -exec cp splash.png {} \;
# Câmera (código de barras) e versão do app.
sed -i 's#<uses-permission android:name="android.permission.INTERNET" />#<uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.CAMERA" />#' $A/src/main/AndroidManifest.xml
VC="${VERSION_CODE:-1}"
sed -i "s/versionCode 1/versionCode $VC/; s/versionName \"1.0\"/versionName \"1.$VC\"/" $A/build.gradle
# Assinatura: usa a chave guardada nos segredos do GitHub (ANDROID_KEYSTORE_B64 + ANDROID_KEY_PASSWORD), se houver.
# Sem os segredos, cria uma chave descartável (instala normal, mas uma versão nova pede desinstalar a anterior).
: "${ANDROID_KEY_PASSWORD:?defina ANDROID_KEY_PASSWORD}"
if [ -n "${ANDROID_KEYSTORE_B64:-}" ]; then
  echo "$ANDROID_KEYSTORE_B64" | base64 -d > release.keystore
else
  keytool -genkeypair -keystore release.keystore -alias nutri -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$ANDROID_KEY_PASSWORD" -keypass "$ANDROID_KEY_PASSWORD" -dname "CN=Nutri de Bolso" >/dev/null 2>&1
fi
python3 - "$A/build.gradle" <<'PY'
import sys
p = sys.argv[1]; s = open(p).read()
sign = """    signingConfigs {
        release {
            storeFile file('../../release.keystore')
            storePassword System.getenv('ANDROID_KEY_PASSWORD')
            keyAlias 'nutri'
            keyPassword System.getenv('ANDROID_KEY_PASSWORD')
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
"""
s = s.replace("    buildTypes {\n        release {\n", sign, 1)
open(p, 'w').write(s)
PY
grep -n "signingConfig signingConfigs.release" $A/build.gradle >/dev/null
echo "Projeto Android preparado (versão $VC)."
