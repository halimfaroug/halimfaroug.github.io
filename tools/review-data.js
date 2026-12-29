// مراجعة مستقلة: تعيد حساب إجابات الرسوم والجداول والترتيب والوسيط والكسور المتكافئة من نص السؤال نفسه.
// node tools/review-data.js
const fs=require('fs'),vm=require('vm'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['g3.js','g6.js'])vm.runInContext(fs.readFileSync(__dirname+'/../skills-journey/data/'+f,'utf8'),ctx);
const clean=s=>String(s||'').replace(/[⁦-⁩]/g,'').trim();let n=0,bad=[],left=[],dup=[];const seen={};
const val=s=>{s=s.trim();let m;if(m=s.match(/^(\d+) (\d+)\/(\d+)$/))return +m[1]+m[2]/m[3];if(m=s.match(/^(\d+)\/(\d+)$/))return m[1]/m[2];return +s.replace(/[ ,]/g,'')};
for(const g of ctx.window.SJ_DATA)for(const s of g.subjects)for(const p of s.parts)for(const c of p.chapters)for(const l of c.lessons)for(const q of l.q){
 const P=clean(q.prompt),C=clean(q.context),A=clean(q.options.find(o=>o.id===q.correctOptionId).text),O=q.options.map(o=>clean(o.text));let e,m;
 const norm=t=>clean(t).replace(/[ً-ْ]/g,'').replace(/\s+/g,' ');const key=[g.g,s.id,norm(C),norm(P),norm(A)].join('|');if(seen[key])dup.push([seen[key],q.id]);else seen[key]=q.id;
 if(s.id!=='ma')continue;
 const rows=C.split(/<br\s*\/?>/i);let T=null,k=1;
 if(/^الرسم بالرموز/.test(C)){k=+C.match(/كل رمز يمثل (\d+)/)?.[1]||({'طالبًا واحدًا':1,'طالبين':2}[C.match(/كل رمز يمثل (طالبًا واحدًا|طالبين)/)?.[1]]);T=rows.slice(1).map(r=>[r.split(':')[0].trim(),(r.match(/🍎/g)||[]).length*k])}
 else if(/^التمثيل بالأعمدة/.test(C))T=rows.slice(1).map(r=>{const w=(r.match(/█/g)||[]).length,v=+r.match(/\((\d+)\)/)[1];if(w!==v)bad.push([q.id,'عمود لا يطابق عدده']);return[r.split(':')[0].trim(),v]});
 else if(/^سكان إحدى/.test(C))T=rows.slice(1).map(r=>{const x=r.split(':');return[x[0].trim(),+x[1]]});
 else if(/^نتائج استطلاع/.test(C)){const f={};rows[1].split('،').forEach(x=>f[x.trim()]=(f[x.trim()]||0)+1);T=Object.entries(f)}
 else if(/^التمثيل بالنقاط/.test(C))T=rows.slice(1).map(r=>[r.split(':')[0].trim(),(r.match(/✕/g)||[]).length]);
 if(T){const V=Object.fromEntries(T),v=T.map(x=>x[1]),mx=Math.max(...v),mn=Math.min(...v),names=b=>T.filter(x=>x[1]===b).map(x=>x[0]);const bare=x=>x.replace(/^ال(?=أ|ل)/,'');const get=x=>V[x]??V[bare(x)];
  if(/أكبر عدد من الأصوات بالتساوي/.test(P))e=names(mx).join(' و');
  else if(/تساوتا في أقلّ/.test(P))e=names(mn).join(' و');
  else if(/الأكثر|أكبر ما يمكن/.test(P)){if(names(mx).length>1)bad.push([q.id,'تعادل']);e=names(mx)[0]}
  else if(/الأقل|أقل ما يمكن/.test(P)){if(names(mn).length>1)bad.push([q.id,'تعادل']);e=names(mn)[0]}
  else if(/بين أكبر قيمة وأصغر/.test(P))e=Math.max(...T.map(x=>+x[0]))-Math.min(...T.map(x=>+x[0]));
  else if(m=P.match(/يزيد (?:العدد في يوم|تكرار اللون|عدد من اختاروا) (\S+) على (?:العدد في يوم|تكرار اللون|عدد من اختاروا) ([^\s؟]+)/))e=get(m[1])-get(m[2]);
  else if(m=P.match(/من سنة (\d+ هـ) إلى سنة (\d+ هـ)/))e=V[m[2]]-V[m[1]];
  else if(/مجموع الأعداد|شاركوا في التصويت|كم عدد القيم المسجلة/.test(P))e=v.reduce((a,b)=>a+b);
  else if(m=P.match(/(?:طالبًا اختار|تكرّر اللون|التي تساوي) ([^\s؟]+)/))e=get(m[1]);
  else{left.push(q.id+' '+P);continue}}
 else if(m=P.match(/^رتّب (?:الأعداد|الكسور العشرية|الكسور) (.+) (من الأصغر إلى الأكبر|من الأكبر إلى الأصغر|تصاعديًا|تنازليًا)/)){const x=m[1].split('،').map(y=>y.trim()),d=/^من الأصغر|تصاعديًا/.test(m[2])?1:-1;e=x.sort((a,b)=>d*(val(a)-val(b))).join(' ، ')}
 else if(m=P.match(/^(?:أي رمز يصح؟|أي رمز يجعل الجملة صحيحة؟|قارن مستعملًا[^:]*:) (.+) ___ (.+)$/)){const a=val(m[1]),b=val(m[2]);e=Math.abs(a-b)<1e-9?'=':a<b?'<':'>'}
 else if(m=P.match(/^ما (الوسيط|المنوال|القيمة المتطرفة) (?:للبيانات|في البيانات) ([\d، ]+)؟/)){const x=m[2].split('،').map(Number).sort((a,b)=>a-b),h=x.length>>1;if(m[1]==='الوسيط')e=x.length%2?x[h]:(x[h-1]+x[h])/2;else if(m[1]==='المنوال'){const f={};x.forEach(y=>f[y]=(f[y]||0)+1);const b=Math.max(...Object.values(f)),w=Object.keys(f).filter(y=>f[y]===b);if(w.length>1)bad.push([q.id,'أكثر من منوال']);e=w[0]}else{const md=x[h];e=x.slice().sort((a,b)=>Math.abs(b-md)-Math.abs(a-md))[0]}}
 else if(m=P.match(/متكافئ(?:ة|ين)؟ (\d+)\/(\d+) = (\d+|___)\/(\d+|___)$/))e=m[3]==='___'?m[1]*m[4]/m[2]:m[2]*m[3]/m[1];
 else if(m=P.match(/^أي كسر يكافئ (\d+\/\d+)؟/)){const w=O.filter(o=>Math.abs(val(o)-val(m[1]))<1e-9);if(w.length!==1)bad.push([q.id,'ليس خيارًا وحيدًا']);e=w[0]}
 else if(m=P.match(/^حلّ التناسب (\d+)\/(\d+) = (\S+)\/(\S+)$/))e=/^\d+$/.test(m[3])?m[2]*m[3]/m[1]:m[1]*m[4]/m[2];
 else if(m=P.match(/^هل النسبتان (\S+) و(\S+) تشكلان/))e=Math.abs(val(m[1])-val(m[2]))<1e-9?'نعم':'لا';
 else if(m=P.match(/^اكتب (\d+ \d+\/\d+|\d+\/\d+) في صورة (عدد كسري|كسر غير فعلي):$/)){n++;if(Math.abs(val(m[1])-val(A))>1e-9||(m[2]==='عدد كسري')!==/ /.test(A))bad.push([q.id,A]);continue}
 else if(m=P.match(/^قرّب ([\d.]+) إلى أقرب (عدد كلي|جزء من عشرة|جزء من مئة|جزء من ألف):/)){const d={'عدد كلي':0,'جزء من عشرة':1,'جزء من مئة':2,'جزء من ألف':3}[m[2]];e=(Math.round((+m[1]+1e-9)*10**d)/10**d).toFixed(d)}
 else if(m=P.match(/^أوجد (?:قيمة|ناتج) ([\d+−×÷²³⁴ ()]+)$/)){const x=m[1].replace(/²/g,'**2').replace(/³/g,'**3').replace(/⁴/g,'**4').replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');e=vm.runInNewContext(x)}
 else if(m=P.match(/^كم مرة نطرح (\d+) من (\d+)/))e=m[2]/m[1];
 else if(m=P.match(/^إذا كان .* فإن (\d+) ÷ (\d+) =$/))e=m[1]/m[2];
 else if(m=P.match(/عدد ال\S+ في الصف الأول (\d+)، وعدد ال\S+ في الصف الثاني (\d+)/))e=+m[1]+ +m[2];
 else if(m=P.match(/^كان عدد ال\S+ في المخزن (\d+)، وبيع منها (\d+)/))e=m[1]-m[2];
 else if(m=P.match(/^فكّرت سمر في عدد، أضافت إليه (\d+) ثم طرحت (\d+) فصار الناتج (\d+)/))e=+m[3]+ +m[2]-m[1];
 else if(m=P.match(/^عددان مجموعهما (\d+) وحاصل ضربهما (\d+)/)){for(let i=1;i<=m[1];i++)if(i*(m[1]-i)==m[2])e=Math.max(i,m[1]-i)}
 else if(m=P.match(/^مع سعود (\d+) ريال ويوفّر (\d+) .* يوسف (\d+) ريال ويوفّر (\d+)/))e=(m[1]-m[3])/(m[4]-m[2]);
 else if(m=P.match(/^مساحة مثلث (\d+) سم² وطول قاعدته (\d+)/))e=2*m[1]/m[2];
 else if(m=P.match(/^مساحة متوازي أضلاع (\d+) سم² وارتفاعه (\d+)/))e=m[1]/m[2];
 else if(m=P.match(/^ما أصغر عدد أولي أكبر من (\d+)/)){let i=+m[1]+1;for(;[...Array(i).keys()].slice(2).some(d=>i%d===0);i++);e=i}
 else if(m=P.match(/أصغر مضاعف موجب مشترك للعددين (\d+) و(\d+)/)){e=+m[1];while(e%m[2])e+=+m[1]}
 else continue;
 n++;const nx=t=>/^-?[\d. ]+$/.test(String(t))?String(+String(t).replace(/ /g,'')):String(t);
 if(nx(e)!==nx(A))bad.push([q.id,P,'المعتمد: '+A,'المحسوب: '+e]);
}
console.log(`أُعيد حساب ${n} سؤالًا · أخطاء: ${bad.length} · مكرر: ${dup.length}`);left.forEach(x=>console.log('يحتاج قراءة:',x));bad.forEach(x=>console.log('✗',x.join(' | ')));
if(bad.length||dup.length)process.exitCode=1;
