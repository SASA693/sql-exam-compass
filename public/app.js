const app=document.querySelector('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let done={};try{done=JSON.parse(localStorage.getItem('sql-night-progress')||'{}')}catch{}
function save(){try{localStorage.setItem('sql-night-progress',JSON.stringify(done))}catch{}}
let schema={};fetch('schema.json').then(r=>r.json()).then(s=>schema=s).catch(()=>{});
let worker,seq=0;const pending=new Map();
function startWorker(){
 worker=new Worker('worker.js');
 worker.onmessage=({data})=>{const p=pending.get(data.id);if(p){clearTimeout(p.timer);pending.delete(data.id);p.resolve(data)}};
 worker.onerror=()=>restart('تعذر تشغيل محرك SQL. افتح الموقع من رابط خادم أو شغّل start.cjs.');
}
function restart(message){worker?.terminate();for(const p of pending.values()){clearTimeout(p.timer);p.resolve({error:message})}pending.clear();startWorker()}
function ask(data){return new Promise(resolve=>{
 const id=++seq;const timer=setTimeout(()=>restart('الاستعلام استغرق وقت طويل. جرّب استعلام أبسط.'),15000);
 pending.set(id,{resolve,timer});worker.postMessage({...data,id});
})}
startWorker();
function progress(){return Object.keys(done).length}
function home(){
 const total=lessons.length+north.length;
 app.innerHTML=`<section class="hero"><div class="eyebrow">T-SQL · SQL Server · مراجعة العملي</div>
 <h1>ليلة امتحان SQL</h1><p>راجع المنهج بالمصري، جرّب الكويري بنفسك، وحل تمارين على بيانات Northwind و UniversityDB مع تصحيح فوري.</p>
 <div class="actions"><a class="btn primary" href="#lesson/0">ابدأ المذاكرة ←</a><a class="btn" href="#exam">امتحان تجريبي</a></div>
 <div style="margin-top:24px" class="status">تم حل ${progress()} من ${total} تمرين<div class="progress"><i style="width:${Math.min(100,progress()/total*100)}%"></i></div></div></section>
 <h2 class="section-title">أقسام المنهج</h2><div class="grid">${lessons.map((l,i)=>`<a class="card" href="#lesson/${i}"><span class="num">${i+1}</span><div class="tag">${esc(l.en)}</div><h3>${esc(l.title)}</h3><p>${esc(l.desc)}</p><div class="status">${done['l'+i]?'✓ تم الحل':'شرح وتمرين عملي'}</div></a>`).join('')}</div>
 <h2 class="section-title">تدريب إضافي</h2><div class="grid"><a class="card" href="#north"><span class="tag">Northwind</span><h3>تمارين قاعدة البيانات</h3><p>${north.length} تمرين على البيانات الأصلية.</p></a><a class="card" href="#lab"><span class="tag">UniversityDB</span><h3>تطبيق عملي من الصفر</h3><p>أنشئ الجداول واربطها وجرّب قيودها.</p></a><a class="card" href="#exam"><span class="tag">Practice</span><h3>امتحان تجريبي</h3><p>اختبر نفسك في مجموعة من أسئلة المنهج.</p></a></div>`;
}
function side(active){return `<aside class="box side"><h3>الأقسام</h3>${lessons.map((l,i)=>`<a class="${active===i?'active':''}" href="#lesson/${i}">${i+1} · ${esc(l.title)}</a>`).join('')}<a href="#north">Northwind</a><a href="#exam">امتحان تجريبي</a></aside>`}
function practice(item,key){
 return `<section class="box"><div class="tag">جرّب بنفسك</div><h3>${esc(item.task)}</h3>
 <textarea id="query" spellcheck="false" aria-label="SQL editor" placeholder="-- اكتب استعلام SQL هنا">SELECT </textarea>
 <div class="actions"><button class="primary" id="run">▶ تشغيل</button><button id="check">صحّح إجابتي</button></div>
 <div id="output" aria-live="polite"></div><details><summary>تلميح</summary><p>${esc(item.hint)}</p></details>
 <details><summary>عرض الحل</summary><pre>${esc(item.answer)}</pre></details></section>`;
}
function bind(item,key){
 const q=document.querySelector('#query'),out=document.querySelector('#output');
 async function execute(check){
  const sql=q.value.trim();if(!sql){out.innerHTML='<p class="bad">اكتب استعلام الأول.</p>';return}
  const buttons=[document.querySelector('#run'),document.querySelector('#check')];buttons.forEach(b=>b.disabled=true);
  out.innerHTML='<p class="muted">جاري التشغيل…</p>';
  const r=await ask({sql,answer:check?item.answer:undefined,ordered:/ORDER BY/i.test(item.answer)});
  buttons.forEach(b=>b.disabled=false);
  if(r.error){out.innerHTML=`<p class="bad" dir="ltr">${esc(r.error)}</p>`;return}
  let msg='';
  if(check){msg=r.correct?'✓ إجابتك مطابقة للنتيجة المطلوبة.':'النتيجة مختلفة. راجع الأعمدة والشروط وحاول تاني.';
   if(r.correct&&!key.startsWith('e')){done[key]=true;save()}}
  out.innerHTML=(msg?`<p class="${r.correct?'good':'bad'}">${msg}</p>`:'')+
   (r.results.length?r.results.map(t=>`<div class="results"><table><thead><tr>${t.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.values.map(row=>`<tr>${row.map(v=>`<td>${esc(v===null?'NULL':v instanceof Uint8Array?'[binary]':v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join(''):'<p class="good">تم التنفيذ. مفيش صفوف للعرض.</p>');
 }
 document.querySelector('#run').onclick=()=>execute(false);document.querySelector('#check').onclick=()=>execute(true);
 q.addEventListener('keydown',e=>{if(e.key==='Tab'){e.preventDefault();q.setRangeText('  ',q.selectionStart,q.selectionEnd,'end')}});
}
function lesson(i){
 const l=lessons[i];if(!l)return home();
 app.innerHTML=`<a class="back" href="#home">← كل الأقسام</a><h1>${esc(l.title)}</h1><div class="layout"><article>
 <section class="box"><div class="tag">${esc(l.en)}</div><h2>الفكرة الأساسية</h2><p>${esc(l.rule)}</p><pre>${esc(l.code)}</pre></section>
 ${practice(l,'l'+i)}<div class="actions">${i<lessons.length-1?`<a class="btn" href="#lesson/${i+1}">القسم اللي بعده ←</a>`:'<a class="btn" href="#north">تدريب Northwind</a>'}</div>
 </article>${side(i)}</div>`;bind(l,'l'+i);
}
function northPage(i){
 if(i===undefined){app.innerHTML=`<a class="back" href="#home">← الرئيسية</a><h1>تمارين Northwind</h1><p class="muted">اختار سؤال وجرّب الاستعلام على بيانات الملف.</p><div class="grid">${north.map((n,j)=>`<a class="card" href="#north/${j}"><span class="num">${j+1}</span><h3>${esc(n.task)}</h3><span class="status">${done['n'+j]?'✓ تم الحل':'ابدأ الحل'}</span></a>`).join('')}</div>`;return}
 const n=north[i];if(!n)return northPage();
 app.innerHTML=`<a class="back" href="#north">← كل تمارين Northwind</a><h1>تمرين ${i+1}</h1>${practice(n,'n'+i)}<details class="box"><summary>أسماء الجداول والأعمدة</summary><div id="schema"></div></details>${i<north.length-1?`<a class="btn" href="#north/${i+1}">السؤال التالي ←</a>`:''}`;bind(n,'n'+i);
 const el=document.querySelector('#schema');for(const [name,cols] of Object.entries(schema)){el.innerHTML+=`<pre>${esc(name)}\n${esc(cols.join(', '))}</pre>`}
}
let examIndex=0,examResults=[];
function exam(){
 const list=[lessons[1],lessons[3],lessons[4],lessons[5],lessons[6],north[2],north[9],lessons[7]];
 if(examIndex>=list.length){app.innerHTML=`<section class="hero"><h1>خلصت الامتحان</h1><p>النتيجة ${examResults.filter(Boolean).length} من ${list.length}</p><button class="primary" id="again">ابدأ من جديد</button></section>`;document.querySelector('#again').onclick=()=>{examIndex=0;examResults=[];exam()};return}
 const item=list[examIndex];
 app.innerHTML=`<a class="back" href="#home">← الرئيسية</a><h1>امتحان تجريبي</h1><p class="muted">سؤال ${examIndex+1} من ${list.length}</p><div class="progress"><i style="width:${examIndex/list.length*100}%"></i></div>${practice(item,'e'+examIndex)}<button id="next">السؤال التالي ←</button>`;
 bind(item,'e'+examIndex);
 document.querySelector('#next').onclick=async()=>{const sql=document.querySelector('#query').value.trim();const r=await ask({sql,answer:item.answer,ordered:/ORDER BY/i.test(item.answer)});examResults.push(!!r.correct);examIndex++;exam();};
}
function lab(){
 app.innerHTML=`<a class="back" href="#home">← الرئيسية</a><h1>تطبيق UniversityDB من الصفر</h1>
 <section class="box"><h2>المطلوب</h2><p>اعمل Departments و Students و Courses. حدد مفتاح أساسي لكل جدول، واربط الطلاب والكورسات بالأقسام باستخدام FOREIGN KEY. أضف بيانات تجريبية واكتب استعلام ربط.</p>
 <p class="muted">التدريب يبدأ بقاعدة فاضية في كل تشغيل. أوامر CREATE DATABASE و USE و GO بتتخطى هنا، وتقدر تكتبها في SSMS.</p>
 <textarea id="labquery" spellcheck="false" aria-label="SQL lab">-- اكتب أوامر إنشاء الجداول هنا</textarea>
 <div class="actions"><button class="primary" id="labrun">تشغيل وفحص الجداول</button></div><div id="labout" aria-live="polite"></div>
 <details><summary>مثال للحل</summary><pre>CREATE TABLE Departments (
  DeptID INT PRIMARY KEY,
  DeptName NVARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE Students (
  StudentID INT PRIMARY KEY,
  FirstName NVARCHAR(30) NOT NULL,
  DeptID INT REFERENCES Departments(DeptID)
);
CREATE TABLE Courses (
  CourseID INT PRIMARY KEY,
  CourseName NVARCHAR(50) NOT NULL,
  DeptID INT NOT NULL REFERENCES Departments(DeptID)
);
INSERT INTO Departments VALUES (1, 'Computer Science');
INSERT INTO Students VALUES (101, 'Ahmed', 1);
INSERT INTO Courses VALUES (201, 'Database', 1);
SELECT s.FirstName, d.DeptName
FROM Students s JOIN Departments d ON s.DeptID = d.DeptID;</pre></details></section>`;
 document.querySelector('#labrun').onclick=async()=>{
  const out=document.querySelector('#labout');out.textContent='جاري التشغيل…';
  const r=await ask({type:'lab',sql:document.querySelector('#labquery').value});
  out.innerHTML=r.error?`<p class="bad" dir="ltr">${esc(r.error)}</p>`:(r.checks||[]).map(c=>`<div class="${c.ok?'good':'bad'}">${c.ok?'✓':'○'} ${esc(c.label)}</div>`).join('')+
  (r.results||[]).map(t=>`<div class="results"><table><thead><tr>${t.columns.map(c=>`<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.values.map(row=>`<tr>${row.map(v=>`<td>${esc(v??'NULL')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
 };
}
function route(){const [page,id]=location.hash.slice(1).split('/');window.scrollTo(0,0);if(page==='lesson')lesson(Number(id));else if(page==='north')northPage(id===undefined?undefined:Number(id));else if(page==='exam')exam();else if(page==='lab')lab();else home()}
window.addEventListener('hashchange',route);route();
