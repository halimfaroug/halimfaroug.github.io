const fs=require('fs'),vm=require('vm'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['g3.js','g6.js','enrichment.js'])vm.runInContext(fs.readFileSync('skills-journey/data/'+f,'utf8'),ctx);
let n=0,bad=[],counts={};const clean=s=>String(s||'').replace(/[⁦-⁩]/g,'').trim(),num=s=>Number(clean(s).replace(/,/g,''));
for(const g of ctx.window.SJ_DATA)for(const s of g.subjects)for(const p of s.parts)for(const c of p.chapters)for(const l of c.lessons)for(const q of l.q){
 const p=clean(q.prompt), correct=clean(q.options.find(o=>o.id===q.correctOptionId)?.text);let m,expected,category;
 if(m=p.match(/^(?:ما )?(?:ناتج|احسب|أوجد ناتج)\s*:?\s*(\d[\d,]*(?:\.\d+)?)\s*([×÷−+])\s*(\d[\d,]*(?:\.\d+)?)\s*(?:=\s*(?:\?|؟|_+|…)?)?\s*(?:هو)?\s*[:؟?]?\s*$/)){let a=num(m[1]),b=num(m[3]);expected=m[2]==='×'?a*b:m[2]==='÷'?a/b:m[2]==='−'?a-b:a+b;category='arithmetic'}
 else if(m=p.match(/^ما العدد الناقص؟\s*(\d+|___)\s*([×÷−+])\s*(\d+|___)\s*=\s*(\d+|___)$/)){let [a,op,b,c]=m.slice(1);a=num(a);b=num(b);c=num(c);expected=Number.isNaN(a)?(op==='×'?c/b:op==='÷'?c*b:op==='−'?c+b:c-b):Number.isNaN(b)?(op==='×'?c/a:op==='÷'?a/c:op==='−'?a-c:c-a):(op==='×'?a*b:op==='÷'?a/b:op==='−'?a-b:a+b);category='missing'}
 else if(m=p.match(/^قرّب العدد\s+(\d+)\s+إلى أقرب (عشرة|مئة|ألف):$/)){let unit={'عشرة':10,'مئة':100,'ألف':1000}[m[2]];expected=Math.round(num(m[1])/unit)*unit;category='rounding'}
 else if(m=p.match(/^أكمل (?:نمط الضرب|النمط):\s*(\d+)\s*،\s*(\d+)\s*،\s*(\d+)\s*،\s*(\d+)\s*،\s*___$/)){let v=m.slice(1).map(Number),d=v[1]-v[0];if(v.every((x,i)=>!i||x-v[i-1]===d))expected=v[3]+d;category='sequence'}
 else if(m=p.match(/^ما (محيط|مساحة) مستطيل طوله (\d+) سم وعرضه (\d+) سم(?: \(بالسنتيمتر المربع\))؟$/)){expected=m[1]==='محيط'?2*(+m[2]+ +m[3]):m[2]*m[3];category='rectangle'}
 else if(m=p.match(/^ما مساحة (مثلث|متوازي أضلاع) طول قاعدته (\d+) سم وارتفاعه (\d+) سم؟ \(بالسنتيمتر المربع\)$/)){expected=+m[2]* +m[3]/(m[1]==='مثلث'?2:1);category='area'}
 else if(m=p.match(/^ما (حجم|مساحة سطح) متوازي مستطيلات أبعاده (\d+) سم و(\d+) سم و(\d+) سم؟ \(بالسنتيمتر (المكعب|المربع)\)$/)){let a=+m[2],b=+m[3],c=+m[4];expected=m[1]==='حجم'?a*b*c:2*(a*b+a*c+b*c);category='prism'}
 else if(m=p.match(/^في جدول نسب:\s*(\d+)\s+إلى\s+(\d+)\s+يساوي\s+(\d+)\s+إلى\s+___\s*\.\s*ما العدد الناقص؟$/)){expected=+m[2]* +m[3]/ +m[1];category='ratio'}
 else if(m=p.match(/^طبقة واحدة من المكعبات فيها (\d+) مكعبًا، وعدد الطبقات (\d+)\. كم مكعبًا في المجسم كله؟$/)){expected=+m[1]* +m[2];category='cubes'}
 else if(m=p.match(/^أوجد ناتج\s+(?:(\d+)\s+)?(\d+)\/(\d+)\s*([+−×÷])\s*(?:(\d+)\s+)?(\d+)\/(\d+)\s+في أبسط صورة:$/)){let a=+(m[1]||0)+ +m[2]/ +m[3],b=+(m[5]||0)+ +m[6]/ +m[7];expected=m[4]==='+'?a+b:m[4]==='−'?a-b:m[4]==='×'?a*b:a/b;category='fractions'}
 if(category==='fractions'){const frac=correct.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/);const actual=frac?+(frac[1]||0)+ +frac[2]/ +frac[3]:num(correct);if(Number.isFinite(expected)&&Number.isFinite(actual)){n++;counts[category]=(counts[category]||0)+1;if(Math.abs(expected-actual)>1e-8)bad.push({id:q.id,prompt:p,correct,expected,options:q.options});}continue;}
 if(Number.isFinite(expected)&&Number.isFinite(num(correct))){n++;counts[category]=(counts[category]||0)+1;if(Math.abs(expected-num(correct))>1e-8)bad.push({id:q.id,prompt:p,correct,expected,options:q.options});}
}
console.log(JSON.stringify({checked:n,counts,bad},null,2));if(bad.length)process.exitCode=1;
