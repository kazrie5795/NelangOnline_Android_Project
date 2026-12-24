NELANG ONLINE — ANDROID WRAPPER PROJECT (v0.15.0)

STATUS
- Ini projek sumber Android Studio/Gradle untuk membungkus build web NELANG ONLINE.
- Ini BUKAN fail APK dan belum diuji pada telefon sebenar.
- APK belum boleh dijana dalam sesi penyediaan ini kerana Android SDK dan Gradle tidak tersedia.

KANDUNGAN
- app/src/main/assets/www/ : game.html, index.html, model GLB dan aset web.
- app/src/main/java/.../MainActivity.java : Android WebView launcher.
- app/build.gradle : konfigurasi Android app.

CARA BUILD DI ANDROID STUDIO
1. Pasang Android Studio versi semasa.
2. Buka folder projek ini (folder yang mengandungi settings.gradle).
3. Benarkan Gradle sync dan pasang Android SDK Platform 35 jika diminta.
4. Pilih Build > Build Bundle(s) / APK(s) > Build APK(s).
5. APK debug biasanya berada di app/build/outputs/apk/debug/app-debug.apk.

NOTA PENTING
- applicationId ditetapkan kepada com.nelangonline.game berdasarkan ID aplikasi yang disenaraikan dalam manifest web.
- Untuk kemas kini yang boleh dipasang di atas APK lama, tandatangan/signing key asal mesti sama. Jika tiada key asal, nyahpasang APK lama sebelum memasang APK baharu; data setempat mungkin hilang.
- Game menggunakan WebGL/Three.js dan beberapa servis/font luaran. Sambungan internet diperlukan untuk servis yang tidak dibundel secara lokal.
- Build ini belum melalui ujian runtime WebView, prestasi GPU, login, audio atau penyimpanan data pada peranti Android.
