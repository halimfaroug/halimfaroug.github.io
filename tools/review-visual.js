// تدقيق مستقل لمفاتيح أسئلة الرسوم المولّدة ذات البنية المعروفة؛ لا يقيم جودة العرض أو المحتوى كله.
const fs=require('fs'),vm=require('vm'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['g3.js','g6.js','enrichment.js'])vm.runInContext(fs.readFileSync('skills-journey/data/'+f,'utf8'),ctx);
const clean=x=>String(x||'').replace(/[⁦-⁩]/g,'').trim(), errors=[], counts={};let checked=0;
function verify(q,expected,type){if(expected===undefined)return;if(expected===null){errors.push({id:q.id,prompt:q.prompt,issue:'توجد قيمتان أو أكثر متساويتان في القيمة القصوى أو الدنيا'});return;}const answer=clean(q.options.find(o=>o.id===q.correctOptionId)?.text),want=String(expected);checked++;counts[type]=(counts[type]||0)+1;if(answer!==want)errors.push({id:q.id,prompt:q.prompt,answer,expected:want});}
function extreme(rows,maximum){const v=rows.map(x=>x[1]),best=maximum?Math.max(...v):Math.min(...v),found=rows.filter(x=>x[1]===best);return found.length===1?found[0][0]:null}
for(const g of ctx.window.SJ_DATA)for(const s of g.subjects)if(s.id==='ma')for(const p of s.parts)for(const c of p.chapters)for(const l of c.lessons)for(const q of l.q){
 const prompt=clean(q.prompt),parts=String(q.context||'').split(/<br\s*\/?>/i),header=parts[0],data=parts.slice(1);let m,rows;
 if(header.startsWith('التمثيل بالأعمدة')&&data.length===4){
  rows=data.map(r=>r.match(/^([^:]+):\s*(█+)\s*\((\d+)\)$/));if(rows.some(x=>!x))continue;
  for(const x of rows)if(x[2].length!==+x[3])errors.push({id:q.id,issue:'ارتفاع العمود لا يطابق الرقم'});
  rows=rows.map(x=>[x[1],+x[3]]);const map=Object.fromEntries(rows);
  if(prompt==='في أي يوم كان العدد أقل ما يمكن؟')verify(q,extreme(rows,false),'bars');
  else if(prompt==='في أي يوم كان العدد أكبر ما يمكن؟')verify(q,extreme(rows,true),'bars');
  else if(prompt==='ما مجموع الأعداد في الأيام الأربعة؟')verify(q,rows.reduce((sum,x)=>sum+x[1],0),'bars');
  else if(m=prompt.match(/^كم يزيد العدد في يوم (.+) على العدد في يوم (.+)؟$/)){if(map[m[1]]!==undefined&&map[m[2]]!==undefined)verify(q,map[m[1]]-map[m[2]],'bars')}
 }else if((m=header.match(/^الرسم بالرموز \(كل رمز يمثل (\d+) من الطلاب\)$/))&&data.length){
  const value=+m[1];rows=data.map(r=>r.match(/^([^:]+):\s*((?:🍎\s*)+)$/));if(rows.some(x=>!x))continue;rows=rows.map(x=>[x[1],(x[2].match(/🍎/g)||[]).length*value]);const map=Object.fromEntries(rows);
  if(prompt==='ما الفاكهة الأقل اختيارًا؟')verify(q,extreme(rows,false),'pictograms');
  else if(prompt==='ما الفاكهة الأكثر اختيارًا؟')verify(q,extreme(rows,true),'pictograms');
  else if(prompt==='كم طالبًا شاركوا في التصويت؟')verify(q,rows.reduce((sum,x)=>sum+x[1],0),'pictograms');
  else if(m=prompt.match(/^كم طالبًا اختار (.+)؟$/))verify(q,map[m[1]],'pictograms');
  else if(m=prompt.match(/^كم يزيد عدد من اختاروا (.+) على عدد من اختاروا (.+)؟$/)){if(map[m[1]]!==undefined&&map[m[2]]!==undefined)verify(q,map[m[1]]-map[m[2]],'pictograms')}
 }else if(header.startsWith('التمثيل بالنقاط')&&data.length){
  rows=data.map(r=>r.match(/^(\d+):\s*(✕+)\s*$/));if(rows.some(x=>!x))continue;rows=rows.map(x=>[+x[1],x[2].length]);
  if(m=prompt.match(/^كم عدد القيم التي تساوي (\d+)؟$/))verify(q,(rows.find(x=>x[0]===+m[1])||[0,0])[1],'dots');
  else if(prompt==='كم عدد القيم المسجلة في التمثيل؟')verify(q,rows.reduce((a,x)=>a+x[1],0),'dots');
  else if(prompt==='ما القيمة الأكثر تكرارًا؟')verify(q,extreme(rows,true),'dots');
  else if(prompt==='ما الفرق بين أكبر قيمة وأصغر قيمة؟')verify(q,Math.max(...rows.map(x=>x[0]))-Math.min(...rows.map(x=>x[0])),'dots');
 }else if(header==='نتائج استطلاع:'&&data.length===1){
  const colors=data[0].split('،').map(x=>x.trim()),map={};colors.forEach(x=>map[x]=(map[x]||0)+1);rows=Object.entries(map);
  if(prompt==='ما اللون الأكثر تكرارًا؟')verify(q,extreme(rows,true),'survey');
  else if(m=prompt.match(/^كم مرة تكرّر اللون (.+)؟$/))verify(q,map[m[1]]||0,'survey');
  else if(m=prompt.match(/^كم يزيد تكرار اللون (.+) على تكرار اللون (.+)؟$/))verify(q,(map[m[1]]||0)-(map[m[2]]||0),'survey');
 }else if(header==='سكان إحدى القرى (نسمة):'&&data.length){
  rows=data.map(r=>r.match(/^(\d+) هـ:\s*(\d+)$/));if(rows.some(x=>!x))continue;rows=rows.map(x=>[+x[1],+x[2]]);const map=Object.fromEntries(rows);
  if(m=prompt.match(/^كم كان التغيّر في عدد السكان من سنة (\d+) هـ إلى سنة (\d+) هـ؟/)){if(map[m[1]]!==undefined&&map[m[2]]!==undefined)verify(q,map[m[2]]-map[m[1]],'population')}
  else if(prompt==='في أي سنة كان عدد السكان أقل ما يمكن؟'){const x=extreme(rows,false);if(x!==null)verify(q,x+' هـ','population')}
  else if(prompt==='في أي سنة كان عدد السكان أكبر ما يمكن؟'){const x=extreme(rows,true);if(x!==null)verify(q,x+' هـ','population')}
 }
}
console.log(JSON.stringify({checked,counts,errors},null,2));if(errors.length)process.exitCode=1;
