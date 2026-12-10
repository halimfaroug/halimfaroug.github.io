const fs=require('fs'),vm=require('vm'),ctx={window:{}};vm.createContext(ctx);
for(const f of ['g3.js','g6.js','enrichment.js'])vm.runInContext(fs.readFileSync('skills-journey/data/'+f,'utf8'),ctx);
let n=0,bad=[],counts={};const clean=s=>String(s||'').replace(/[⁦-⁩]/g,'').trim(),num=s=>{const value=clean(s).replace(/,/g,'').replace(/°$/,'');return value?Number(value):NaN;};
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
 else if(m=p.match(/^وُزّع عدد البطاقات\s+(\d+)\s+بالتساوي على\s+(?:(\d+)\s+طلاب|طالبين)\. ما عدد البطاقات التي يأخذها كل طالب؟$/)){expected=+m[1]/(m[2]?+m[2]:2);category='sharing'}
 else if(m=p.match(/^في كل صندوق\s+(\d+)\s+كرات، وعدد الصناديق\s+(\d+)\.\s+ما عدد الكرات كلها؟$/)){expected=+m[1]* +m[2];category='groups'}
 else if(m=p.match(/^يوضع في كل صندوق\s+(\d+)\s+من العناصر نفسها، وعدد العناصر كلها\s+(\d+)\. ما عدد الصناديق اللازمة؟$/)){expected=+m[2]/ +m[1];category='groups'}
 else if(m=p.match(/^يقدّم مطعم\s+(\d+)\s+أنواع من الشطائر و(\d+)\s+أنواع من العصائر\. كم وجبة مختلفة يمكن تكوينها باختيار شطيرة وعصير؟$/)){expected=+m[1]* +m[2];category='combinations'}
 else if(m=p.match(/^قدّر ناتج\s*(\d+(?:\.\d+)?)\s*([+−])\s*(\d+(?:\.\d+)?)\s*بتقريب كل عدد إلى أقرب (عشرة|مئة|عدد كلي):$/)){let unit=m[4]==='عشرة'?10:m[4]==='مئة'?100:1,a=Math.round(+m[1]/unit)*unit,b=Math.round(+m[3]/unit)*unit;expected=m[2]==='+'?a+b:a-b;category='estimation'}
 else if(m=p.match(/^ما محيط مثلث أطوال أضلاعه (\d+) سم و(\d+) سم و(\d+) سم؟$/)){expected=+m[1]+ +m[2]+ +m[3];category='perimeter'}
 else if(m=p.match(/^ما محيط دائرة (نصف قطرها|قطرها) (\d+) سم؟ \(استعمل ط ≈ (\d+\.\d+)\)$/)){expected=+m[2]* +m[3]*(m[1]==='نصف قطرها'?2:1);category='circle'}
 else if(m=p.match(/^في مثلث قياس زاويتين فيه (\d+)° و(\d+)°. ما قياس الزاوية الثالثة؟$/)){expected=180- +m[1]- +m[2];category='angles'}
 else if(m=p.match(/^في شكل رباعي قياسات ثلاث زوايا فيه (\d+)° ، (\d+)° ، (\d+)°. ما قياس الزاوية الرابعة؟$/)){expected=360- +m[1]- +m[2]- +m[3];category='angles'}
 else if(m=p.match(/^سياج مستقيم طوله (\d+) م تُوضع فيه أعمدة كل (\d+) م، ويبدأ بعمود وينتهي بعمود\. كم عمودًا نحتاج؟$/)){expected=+m[1]/ +m[2]+1;category='fence'}
 else if(m=p.match(/^ما (المدى|المتوسط الحسابي) (?:للبيانات|للأعداد)\s+([\d\s،]+)؟$/)){const v=m[2].split('،').map(x=>+x.trim());expected=m[1]==='المدى'?Math.max(...v)-Math.min(...v):v.reduce((a,b)=>a+b,0)/v.length;category='statistics'}
 else if(m=p.match(/^إذا صافح كل شخص من (\d+) أشخاص كل شخص آخر مرة واحدة، فكم مصافحة تحدث؟$/)){expected=+m[1]*(+m[1]-1)/2;category='combinations'}
 else if(m=p.match(/^كم (مليلترًا في (\d+) لترات|جرامًا في (\d+) كيلوجرامات)؟$/)){expected=+(m[2]||m[3])*1000;category='units'}
 else if(m=p.match(/^حجم متوازي مستطيلات (\d+) سم³، وطوله (\d+) سم وعرضه (\d+) سم\. ما ارتفاعه؟$/)){expected=+m[1]/(+m[2]* +m[3]);category='prism'}
 else if(m=p.match(/^يقفز سعد (\d+) أمتار إلى الأمام، ثم يعود نصف متر إلى الخلف بعد كل قفزة\. يتوقف فور وصوله إلى مسافة (\d+) أمتار من نقطة البداية أو تجاوزها\. كم قفزة إلى الأمام يحتاج؟$/)){const length=+m[1],target=+m[2];let position=0,jumps=0;while(position<target&&jumps<100){position+=length;jumps++;if(position<target)position-=0.5}expected=jumps;category='multi-step'}
 else if(m=p.match(/^ثمن تذكرة الكبير (\d+) ريالات وثمن تذكرة الصغير (\d+) ريالات\. دفع الداخلون (\d+) ريالًا وكان عددهم (\d+)\. كم عدد الكبار؟$/)){expected=(+m[3]- +m[2]* +m[4])/(+m[1]- +m[2]);category='multi-step'}
 else if(m=p.match(/^ما القاسم المشترك الأكبر \(ق\.م\.أ\) للأعداد\s+([\d\s،]+)؟$/)){const v=m[1].split('،').map(Number),gcd=(a,b)=>b?gcd(b,a%b):a;expected=v.reduce(gcd);category='factors'}
 else if(m=p.match(/^ما المضاعف المشترك الأصغر \(م\.م\.أ\) للأعداد\s+([\d\s،]+)؟$/)){const v=m[1].split('،').map(Number),gcd=(a,b)=>b?gcd(b,a%b):a;expected=v.reduce((a,b)=>a*b/gcd(a,b));category='factors'}
 else if(m=p.match(/^إذا كان للمربع الواحد (\d+) رؤوس، فكم رأسًا لـ (\d+) مربعات منفصلة؟$/)){expected=+m[1]* +m[2];category='groups'}
 else if(m=p.match(/^منشور مبني من مكعبات: طوله (\d+) مكعبات وعرضه (\d+) وارتفاعه (\d+)\. كم مكعبًا فيه؟$/)){expected=+m[1]* +m[2]* +m[3];category='prism'}
 else if(m=p.match(/^أوجد قيمة \((\d+) \+ (\d+)\) × (\d+)$/)){expected=(+m[1]+ +m[2])* +m[3];category='arithmetic'}
 else if(m=p.match(/^سياج حديقة على شكل مضلع منتظم له (\d+) أضلاع، ويتطلب كل ضلع بناء (\d+) أعمدة \(تُحسب أعمدة الزوايا\)\. ما عدد الأعمدة كلها إذا اشترك ضلعان متجاوران في عمود الزاوية؟$/)){expected=+m[1]*(+m[2]-1);category='fence'}
 else if(m=p.match(/^أكمل: (\d+(?:\.\d+)?) (ل|مل|م) = ___ (مل|ل|ملم)$/)){const a=+m[1],from=m[2],to=m[3];if(from==='ل'&&to==='مل')expected=a*1000;else if(from==='مل'&&to==='ل')expected=a/1000;else if(from==='م'&&to==='ملم')expected=a*1000;category='units'}
 else if(m=p.match(/^ما الكسر الذي يمثل (\d+) من (\d+) أجزاء متساوية؟$/)){expected=+m[1]/ +m[2];category='fraction-conversion'}
 else if(m=p.match(/^في صندوق (\d+) كرات، منها (\d+) (زرقاء|خضراء|حمراء)\. ما الكسر الذي يمثل الكرات (الزرقاء|الخضراء|الحمراء)؟$/)){expected=+m[2]/ +m[1];category='fraction-conversion'}
 else if(m=p.match(/^قُسمت كعكة إلى (\d+) قطع متساوية، وأكل علي (\d+) منها\. ما الكسر الذي يمثل ما (تبقّى|أكله علي)؟$/)){expected=(m[3]==='تبقّى'?+m[1]- +m[2]:+m[2])/ +m[1];category='fraction-conversion'}
 else if(m=p.match(/^اكتب (\d+)\/(\d+) في أبسط صورة:$/)){expected=+m[1]/ +m[2];category='fraction-conversion'}
 else if(m=p.match(/^اكتب (\d+\.\d+) في صورة كسر اعتيادي في أبسط صورة:$/)){expected=+m[1];category='fraction-conversion'}
 else if(m=p.match(/^اكتب (\d+)\/(\d+) في صورة كسر عشري:$/)){expected=+m[1]/ +m[2];category='fraction-conversion'}
 else if(m=p.match(/^اكتب (\d+(?:\.\d+)?)% في صورة كسر (?:في أبسط صورة|عشري):$/)){expected=+m[1]/100;category='fraction-conversion'}
 else if(m=p.match(/^اكتب (\d+)\/(\d+) في صورة نسبة مئوية:$/)){expected=100* +m[1]/ +m[2];category='percent-conversion'}
 else if(m=p.match(/^اكتب (\d+\.\d+) في صورة نسبة مئوية:$/)){expected=100* +m[1];category='percent-conversion'}
 else if(m=p.match(/^ما مقلوب (\d+)\/(\d+)؟$/)){expected=+m[2]/ +m[1];category='fraction-conversion'}
 else if(m=p.match(/^قرّب (?:(\d+)\s+)?(\d+)\/(\d+) إلى أقرب نصف:$/)){expected=Math.round((+(m[1]||0)+ +m[2]/ +m[3])*2)/2;category='fraction-conversion'}
 else if(p==='كل مربع في الشكل مساحته وحدة مربعة واحدة. ما مساحة الشكل؟'){const squares=(String(q.context||'').match(/🟦/g)||[]).length;if(squares){expected=squares;category='visual-area'}}
 else if(p==='ما الكسر الذي يمثل الجزء الملوّن من الشكل؟'){const context=String(q.context||''),blue=(context.match(/🟦/g)||[]).length,white=(context.match(/⬜/g)||[]).length;if(blue&&white){expected=blue/(blue+white);category='fraction-conversion'}}
 else if(p==='كم عدد القيم المسجلة في التمثيل؟'){const rows=String(q.context||'').split(/<br\s*\/?>/i).slice(1);if(rows.length&&rows.every(row=>/^\d+:\s*✕+\s*$/.test(row))){expected=rows.reduce((n,row)=>n+(row.match(/✕/g)||[]).length,0);category='visual-statistics'}}
 else if(m=p.match(/^أوجد ناتج\s+(?:(\d+)\s+)?(\d+)\/(\d+)\s*([+−×÷])\s*(?:(\d+)\s+)?(\d+)\/(\d+)\s+في أبسط صورة:$/)){let a=+(m[1]||0)+ +m[2]/ +m[3],b=+(m[5]||0)+ +m[6]/ +m[7];expected=m[4]==='+'?a+b:m[4]==='−'?a-b:m[4]==='×'?a*b:a/b;category='fractions'}
 if(['fractions','fraction-conversion','percent-conversion'].includes(category)){const frac=correct.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/);const actual=frac?+(frac[1]||0)+ +frac[2]/ +frac[3]:num(correct.replace(/%$/,''));if(Number.isFinite(expected)&&Number.isFinite(actual)){n++;counts[category]=(counts[category]||0)+1;if(Math.abs(expected-actual)>1e-8)bad.push({id:q.id,prompt:p,correct,expected,options:q.options});}continue;}
 if(Number.isFinite(expected)&&Number.isFinite(num(correct))){n++;counts[category]=(counts[category]||0)+1;if(Math.abs(expected-num(correct))>1e-8)bad.push({id:q.id,prompt:p,correct,expected,options:q.options});}
}
console.log(JSON.stringify({checked:n,counts,bad},null,2));if(bad.length)process.exitCode=1;
