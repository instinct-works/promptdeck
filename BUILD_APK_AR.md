# تعمل الـAPK إزاي

المشروع كامل، والملفات اللي الأندرويد محتاجها جوه فولدر `android` جاهزة ومتزامنة مع الويب. ناقص بس تبني الـAPK من على جهازك، لأن الـAndroid SDK مش متسطب على الجهاز اللي بنيت عليه.

## 1. نزّل Android Studio

- افتح `developer.android.com/studio` ونزّل نسخة Windows.
- ثبّتها Next لحد الآخر، وافتحها مرة واحدة وسيب الـSetup Wizard يخلص (بينزّل معاه الـJDK والـSDK).

## 2. افتح المشروع

- حط فولدر `promptdeck` على الجهاز.
- من Android Studio: **File → Open**، واختار فولدر `android` اللي جوه `promptdeck` (مش الفولدر الكبير).
- استنى شريط الـ**Gradle Sync** اللي تحت يخلص. أول مرة بياخد شوية وقت وبينزّل حاجات.

## 3. ابني الـAPK

- من القايمة فوق: **Build → Build App Bundle(s) / APK(s) → Build APK(s)**.
- لما يخلص هتطلع رسالة فيها **locate**، دوس عليها.

## 4. لاقي الملف

المسار:

```
promptdeck/android/app/build/outputs/apk/debug/app-debug.apk
```

## 5. نزّله على الموبايل

- انقل الملف بكابل USB أو واتساب (ابعت لنفسك) أو Google Drive.
- افتحه من **Files** على الموبايل.
- لو ظهرت رسالة إن التثبيت من مصدر غير معروف، دوس **Settings** واسمح لمدير الملفات، وبعدين **Install**.
- افتح التطبيق.

## 6. اتأكد إنه أوفلاين

- شغّل **وضع الطيران**، وافتح التطبيق.
- كل الشاشات لازم تفتح، والبريسيتات تتضاف وتتعدل، والصورة تتختار، ونسخ البرومبت والمشاركة يشتغلوا.

## لو حصلت مشكلة

- **JDK غلط:** Settings → Build, Execution, Deployment → Build Tools → Gradle، واختار الـJDK اللي جوه Android Studio (بيكون اسمه jbr).
- **Sync فشل:** File → Invalidate Caches / Restart، وبعدها Sync تاني.
- **مفيش SDK:** Tools → SDK Manager، نزّل Android 15 (API 35) أو أحدث.
- **عايز نسخة موقعة للتوزيع:** Build → Generate Signed Bundle / APK، واعمل keystore جديد.

## لو غيّرت حاجة في كود الويب

محتاج Node 20 أو أحدث على الجهاز، وبعدها من فولدر `promptdeck`:

```
npm install
npm run build
npx cap sync android
```

وبعد كده ابني الـAPK زي الخطوة 3.
