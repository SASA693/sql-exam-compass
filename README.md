# ليلة امتحان SQL

موقع للمراجعة العملية بالعربي، فيه شرح وتمارين Northwind و UniversityDB ومحرر SQL وامتحان تجريبي.

## النشر على GitHub Pages

1. افتح Settings ثم Pages في المستودع.
2. اختار GitHub Actions كمصدر للنشر.
3. افتح Actions وشغّل Deploy SQL study site to Pages من Run workflow إذا لم يبدأ تلقائيًا.
4. بعد نجاح النشر، يظهر رابط الموقع في Settings → Pages.

ملفات الموقع موجودة في public. أي تعديل على الفرع main يشغّل النشر تلقائيًا.

## ملاحظات المحرك

الموقع يعمل داخل المتصفح باستخدام SQLite عبر WebAssembly، مع ترجمة مبسطة لبعض أوامر T-SQL مثل TOP و ISNULL و GETDATE. لا يحتاج إلى خادم SQL أو تشغيل جهازك. الأوامر الخاصة بـ SQL Server مثل CREATE DATABASE و USE تحتاج SSMS، ويتخطاها تدريب إنشاء الجداول داخل الموقع.

بيانات Northwind من ملف SQL المقدم، وأسماء جداول UniversityDB من ملف المراجعة. التقدم محفوظ في متصفح كل مستخدم.
