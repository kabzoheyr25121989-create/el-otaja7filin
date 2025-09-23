@echo off
echo 🚀 جاري رفع التغييرات إلى GitHub...

cd /d %~dp0   :: يروح لمكان السكربت (المجلد الحالي)

git add .
git commit -m "تحديث تلقائي"
git push origin main

echo ✅ تم رفع التغييرات بنجاح!
pause