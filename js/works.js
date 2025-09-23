/*
works.js - نسخة محسّنة: تنتظر jQuery/DataTables قبل التهيئة
ضع رابط Google Sheet بصيغة CSV في SHEET_CSV_URL
*/

// كلمات المرور لكل زر
const PASSWORDS = [
  "zoheyr1989","zoheyr1990","zoheyr1991","zoheyr1992","zoheyr1993",
  "zoheyr1994","zoheyr1989_7","zoheyr1989_8","zoheyr1989_9","zoheyr1989_10"
];

// رابط CSV منشور من Google Sheets
const SHEET_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vQG9LWkSFtYssFJpKos9Dgmj9lCX_Tf3IbwEwXrvhZ4p_ViRI3kZEuNakg0XywJAKvItu6h5TjpqM7J/pub?output=csv";

// أي أعمدة تعرض لكل زر
const mapping = [
  [0,1],[2,3],[4,5],[6,7],[8,9],
  [10,11],[12,13],[14,15],[16,17],[18,19]
];

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  return lines.map(line => line.split(',').map(cell => cell.trim()));
}

async function fetchSheetData(){
  if(!SHEET_CSV_URL) throw new Error("الرجاء تحديد رابط CSV في works.js");
  const res = await fetch(SHEET_CSV_URL);
  if(!res.ok) throw new Error("فشل في الجلب: " + res.status + " " + res.statusText);
  const txt = await res.text();
  return parseCSV(txt);
}

function showPrompt(index){
  const pwd = prompt("ادخل الرقم السري لعرض هذا العمل:");
  if(pwd === null) return;
  if(pwd !== PASSWORDS[index]){
    alert("الرقم السري خاطئ.");
    return;
  }
  displayColumnsForIndex(index);
}

// دالة انتظار بسيطة لجافاسكربت (تكرر حتى تتوفر jQuery/DataTables)
function waitForLibraries(timeoutMs = 5000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    (function check(){
      if (window.jQuery && $.fn && $.fn.DataTable) return resolve();
      if (Date.now() - start > timeoutMs) return reject(new Error("jQuery/DataTables لم يتم تحميلهما من CDN"));
      setTimeout(check, 100);
    })();
  });
}

async function displayColumnsForIndex(index){
  const container = document.getElementById('result');
  container.innerHTML = "<em>جاري تحميل البيانات...</em>";
  try{
    const data = await fetchSheetData();
    const cols = mapping[index];
    if(!cols){ container.innerHTML = "خطأ في إعدادات الأعمدة."; return; }
    const [c1, c2] = cols;

    // بناء جدول HTML (مع CSS بسيط مدمج)
    let html = `
      <style>
        #worksTable { border-collapse: collapse; width: 100%; margin: 20px 0; font-family: Tahoma, sans-serif; font-size: 15px; box-shadow: 0 0 10px rgba(0,0,0,0.06); }
        #worksTable th, #worksTable td { padding: 10px 12px; border: 1px solid #e6eefb; text-align: center; }
        #worksTable th { background:#004080; color:#fff; }
        #worksTable tr:nth-child(even) { background:#f2f6ff; }
        #worksTable tr:hover { background:#e0ebff; }
      </style>
      <table id="worksTable" class="display" style="width:100%">
        <thead><tr><th>العمود ${c1+1}</th><th>العمود ${c2+1}</th></tr></thead>
        <tbody>
    `;
    for (let i=0; i<data.length; i++){
      const row = data[i];
      html += `<tr><td>${escapeHtml(row[c1] || "")}</td><td>${escapeHtml(row[c2] || "")}</td></tr>`;
    }
    html += "</tbody></table>";
    container.innerHTML = html;

    // الآن ننتظر تحميل jQuery/DataTables (مع مهلة) ثم نفعّل DataTable
    try {
      await waitForLibraries(5000); // انتظار حتى 5 ثواني
      // إذا وصلت هنا فالمكتبات جاهزة
      $('#worksTable').DataTable({
        paging: true,
        searching: true,
        ordering: true,
        responsive: true,
        pageLength: 5,
        lengthMenu: [[5,10,25,-1],[5,10,25,"الكل"]],
        language: { url: "//cdn.datatables.net/plug-ins/1.13.4/i18n/ar.json" }
      });
    } catch(libErr){
      // لو لم تُحمّل المكتبات — عرض الجدول العادي مع رسالة صغيرة
      console.warn(libErr);
      const warn = document.createElement('div');
      warn.style.color = '#b00';
      warn.style.marginTop = '8px';
      warn.textContent = 'ملاحظة: لم يتم تحميل مكتبة DataTables، الجدول يعرض بصيغة بسيطة.';
      container.insertBefore(warn, container.firstChild);
    }

  }catch(err){
    container.innerHTML = `<span style='color:#b00;'>خطأ: ${escapeHtml(err.message)}</span>`;
  }
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.work-btn').forEach(btn=>{
    btn.addEventListener('click', () => showPrompt(parseInt(btn.dataset.index,10)));
  });
});