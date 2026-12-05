
let current='';
function showCalc(type){
current=type;
document.getElementById('calculator').style.display='block';
document.getElementById('result').innerText='';
let fields='';
if(type==='fuel'){
document.getElementById('calcTitle').innerText='🚗 Benzin kalkulyatori';
fields='<label>Masofa (km)</label><input id="a" type="number" placeholder="Masalan: 100"><label>100 km ga sarf (litr)</label><input id="b" type="number" placeholder="Masalan: 10"><label>1 litr benzin narxi (so‘m)</label><input id="c" type="number" placeholder="Masalan: 12000">';
}
if(type==='loan'){
document.getElementById('calcTitle').innerText='💰 Kredit kalkulyatori';
fields='<label>Kredit summasi (so‘m)</label><input id="a" type="number" placeholder="Masalan: 10000000"><label>Yillik foiz (%)</label><input id="b" type="number" placeholder="Masalan: 24"><label>Umumiy muddat (oy)</label><input id="c" type="number" placeholder="Masalan: 24"><label>Imtiyozli davr (oy)</label><input id="grace" type="number" min="0" value="0" placeholder="Masalan: 6"><label>Imtiyozli davr turi</label><select id="graceType" style="width:100%;padding:14px;margin:8px 0 16px;border:1px solid #d8deea;border-radius:9px;font-size:16px"><option value="interest">Faqat foiz to‘lash</option><option value="capital">To‘lov yo‘q, foiz qarzga qo‘shiladi</option><option value="free">Foizsiz imtiyozli davr</option></select><label>To‘lov usuli</label><select id="paymentType" style="width:100%;padding:14px;margin:8px 0 16px;border:1px solid #d8deea;border-radius:9px;font-size:16px"><option value="annuity">Bir xil to‘lov (annuitet)</option><option value="decreasing">Kamayuvchi to‘lov (differensial)</option></select>';
}
if(type==='wall'){
document.getElementById('calcTitle').innerText='🏠 Devor kalkulyatori';
fields='<label>Devor uzunligi (metr)</label><input id="a" type="number"><label>Devor balandligi (metr)</label><input id="b" type="number"><label>1 kvadrat metrga blok soni</label><input id="c" type="number" placeholder="Masalan: 12"><label>Eshik va derazalar umumiy maydoni (m²)</label><input id="openings" type="number" min="0" value="0" placeholder="Masalan: 5">';
}
document.getElementById('calcFields').innerHTML=fields;
document.getElementById('calculator').scrollIntoView({behavior:'smooth'});
}
function calculate(){
let a=Number(document.getElementById('a').value);
let b=Number(document.getElementById('b').value);
let c=Number(document.getElementById('c').value);
if(!a||!b||!c||a<0||b<0||c<0){document.getElementById('result').innerText='Barcha maydonlarni to‘g‘ri to‘ldiring.';return}
let r='';
if(current==='fuel'){
let liters=a*b/100;
r='Yoqilg‘i: '+liters.toFixed(2)+' litr | Xarajat: '+(liters*c).toLocaleString('uz-UZ')+' so‘m';
}
if(current==='loan'){
let grace=Number(document.getElementById('grace').value);
let type=document.getElementById('graceType').value;
let method=document.getElementById('paymentType').value;

if(!Number.isInteger(grace)||grace<0||grace>=c){
document.getElementById('result').innerText='Imtiyozli davr umumiy muddatdan kichik bo‘lishi kerak.';
return;
}

let rate=b/1200;
let balance=a;
let totalPaid=0;
let totalInterest=0;
let gracePaid=0;
let rows=[];
let chartData=[];

for(let i=1;i<=grace;i++){
let interest=type==='free'?0:balance*rate;
let payment=type==='interest'?interest:0;
if(type==='capital') balance+=interest;
totalPaid+=payment;
gracePaid+=payment;
totalInterest+=interest;
rows.push(i+'-oy | To‘lov: '+Math.round(payment).toLocaleString('uz-UZ')+' so‘m');
chartData.push({month:i,payment:payment,principal:0,interest:interest,balance:balance});
}

let remaining=c-grace;
let firstPayment=0;
let lastPayment=0;

if(method==='annuity'){
let payment=rate===0?balance/remaining:balance*rate/(1-Math.pow(1+rate,-remaining));

for(let i=1;i<=remaining;i++){
let interest=balance*rate;
let actual=i===remaining?balance+interest:payment;
let principal=actual-interest;
balance=Math.max(0,balance-principal);
totalPaid+=actual;
totalInterest+=interest;
if(i===1) firstPayment=actual;
lastPayment=actual;
rows.push((grace+i)+'-oy | Asosiy qarz: '+Math.round(principal).toLocaleString('uz-UZ')+' | Foiz: '+Math.round(interest).toLocaleString('uz-UZ')+' | To‘lov: '+Math.round(actual).toLocaleString('uz-UZ')+' | Qolgan qarz: '+Math.round(balance).toLocaleString('uz-UZ')+' so‘m');
chartData.push({month:grace+i,payment:actual,principal:principal,interest:interest,balance:balance});
}
}else{
let principalPart=balance/remaining;

for(let i=1;i<=remaining;i++){
let interest=balance*rate;
let principal=i===remaining?balance:principalPart;
let actual=principal+interest;
balance=Math.max(0,balance-principal);
totalPaid+=actual;
totalInterest+=interest;
if(i===1) firstPayment=actual;
lastPayment=actual;
rows.push((grace+i)+'-oy | Asosiy qarz: '+Math.round(principal).toLocaleString('uz-UZ')+' | Foiz: '+Math.round(interest).toLocaleString('uz-UZ')+' | To‘lov: '+Math.round(actual).toLocaleString('uz-UZ')+' | Qolgan qarz: '+Math.round(balance).toLocaleString('uz-UZ')+' so‘m');
chartData.push({month:grace+i,payment:actual,principal:principal,interest:interest,balance:balance});
}
}

window.loanChartData=chartData;
r='Imtiyozli davrdagi jami to‘lov: '+Math.round(gracePaid).toLocaleString('uz-UZ')+' so‘m\n'+
'Imtiyozdan keyingi birinchi to‘lov: '+Math.round(firstPayment).toLocaleString('uz-UZ')+' so‘m\n'+
'Oxirgi to‘lov: '+Math.round(lastPayment).toLocaleString('uz-UZ')+' so‘m\n'+
'Jami qaytariladigan pul: '+Math.round(totalPaid).toLocaleString('uz-UZ')+' so‘m\n'+
'Jami foiz: '+Math.round(totalInterest).toLocaleString('uz-UZ')+' so‘m\n\nTO‘LOV JADVALI\n'+rows.join('\n');
}
if(current==='wall'){
let openings=Number(document.getElementById('openings').value)||0;
let area=a*b-openings;
if(openings<0||area<=0){
document.getElementById('result').innerText='Eshik va derazalar maydonini tekshiring.';
return;
}
r='Sof devor maydoni: '+area.toFixed(2)+' m²\nKerakli bloklar: '+Math.ceil(area*c).toLocaleString('uz-UZ')+' dona';
}
const output=document.getElementById('result');
output.innerText=r;
if(current==='loan'){
let csv=document.createElement('button');
csv.textContent='Excel uchun yuklab olish';
csv.style.margin='12px 8px 8px 0';
csv.onclick=()=>{
let content='Hisobla.uz kredit hisoboti\n'+r;
let data='\ufeff'+content.split('\n').map(x=>'"'+x.replace(/"/g,'""')+'"').join('\r\n');
let blob=new Blob([data],{type:'text/csv;charset=utf-8'});
let url=URL.createObjectURL(blob);
let a=document.createElement('a');
a.href=url;
a.download='hisobla-kredit-jadvali.csv';
a.click();
URL.revokeObjectURL(url);
};

let pdf=document.createElement('button');
pdf.textContent='PDF sifatida saqlash';
pdf.style.margin='12px 0 8px';
pdf.onclick=()=>{
let w=window.open('','_blank');
if(!w){alert('Brauzer yangi oynani ochishga ruxsat bermadi.');return;}

let fmt=n=>Math.round(n).toLocaleString('uz-UZ')+' so‘m';
let graceName={
interest:'Faqat foiz to‘lash',
capital:'Foiz qarzga qo‘shiladi',
free:'Foizsiz imtiyozli davr'
};
let methodName={
annuity:'Bir xil to‘lov (annuitet)',
decreasing:'Kamayuvchi to‘lov (differensial)'
};

w.document.write(`
<html>
<head>
<meta charset="UTF-8">
<title>Hisobla.uz — Kredit hisoboti</title>
<style>
*{box-sizing:border-box}
body{font-family:Arial,sans-serif;padding:25px;color:#172033;line-height:1.5}
h1{color:#155eef;text-align:center;font-size:30px;margin-bottom:4px}
.brand{font-size:34px;font-weight:800;letter-spacing:-1px}.brand span{color:#172033}
.subtitle{text-align:center;color:#64748b;margin-bottom:25px}
h2{color:#155eef;border-bottom:2px solid #dbeafe;padding-bottom:8px}
h3{color:#334155}
.summary{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:20px 0}
.item{background:#f1f5ff;border:1px solid #dbeafe;border-radius:10px;padding:14px}
.item small{display:block;color:#64748b;font-size:11px;margin-bottom:5px}
.item strong{font-size:15px;color:#172033}
.total{background:#eaf2ff}
.chart{margin:20px 0;padding:12px;border:1px solid #dbeafe;border-radius:10px;page-break-inside:avoid}
.chart img{width:100%;height:auto}
pre{white-space:pre-wrap;overflow-wrap:anywhere;font-family:Arial;font-size:11px;line-height:1.6}
@page{size:A4;margin:15mm}
@page{ @bottom-right{content:"Sahifa " counter(page);font-size:10px;color:#64748b} }
.report-date{text-align:center;color:#64748b;font-size:12px;margin:0 0 20px}

@media print{.summary{break-inside:avoid}.chart{break-inside:avoid}}
</style>
</head>
<body>
<h1 class="brand">Hisobla<span>.uz</span></h1>
<div class="subtitle">Kredit hisob-kitobi bo‘yicha hisobot</div>
<div class="report-date">Hisobot sanasi: ${new Date().toLocaleDateString("uz-UZ")}</div>
<h2>Kredit ma’lumotlari</h2>
<div class="summary" id="summary"></div>
<h2>To‘lov jadvali</h2>
<pre id="report"></pre>
<h2>Kredit grafiklari</h2>
<div id="charts"></div>
</body>
</html>
`);

w.document.close();

let items=[
['Kredit summasi',fmt(a)],
['Yillik foiz',b+'%'],
['Umumiy muddat',c+' oy'],
['Imtiyozli davr',grace+' oy'],
['Imtiyozli davr turi',graceName[type]||type],
['To‘lov usuli',methodName[method]||method],
['Jami foiz',fmt(totalInterest)],
['Jami qaytariladigan pul',fmt(totalPaid)]
];

items.forEach((item,i)=>{
let box=w.document.createElement('div');
box.className='item'+(i>=6?' total':'');
let small=w.document.createElement('small');
small.textContent=item[0];
let strong=w.document.createElement('strong');
strong.textContent=item[1];
box.appendChild(small);
box.appendChild(strong);
w.document.getElementById('summary').appendChild(box);
});

let schedule=r.substring(r.indexOf('TO‘LOV JADVALI'));
w.document.getElementById('report').textContent=schedule;

[
['chartPayment','1. Oylik to‘lovlar'],
['chartParts','2. Asosiy qarz va foiz'],
['chartBalance','3. Har oy qolgan asosiy qarz']
].forEach(item=>{
let canvas=document.getElementById(item[0]);
if(canvas){
let box=w.document.createElement('div');
box.className='chart';
let title=w.document.createElement('h3');
title.textContent=item[1];
let img=w.document.createElement('img');
img.src=canvas.toDataURL('image/png');
box.appendChild(title);
box.appendChild(img);
w.document.getElementById('charts').appendChild(box);
}
});

setTimeout(()=>{
w.focus();
w.print();
},700);
};
output.appendChild(document.createElement('br'));
output.appendChild(csv);
output.appendChild(pdf);

let charts=document.createElement('div');
charts.style.cssText='margin-top:25px;padding:12px;background:#f4f7fc;border-radius:14px;color:#172033';
charts.innerHTML=`
<h2>📊 Kredit grafiklari</h2>
<div style="background:white;padding:12px;border-radius:12px;margin:12px 0">
<h3>1. Oylik to‘lovlar</h3>
<canvas id="chartPayment" style="width:100%;height:230px"></canvas>
</div>
<div style="background:white;padding:12px;border-radius:12px;margin:12px 0">
<h3>2. Asosiy qarz va foiz</h3>
<canvas id="chartParts" style="width:100%;height:230px"></canvas>
</div>
<div style="background:white;padding:12px;border-radius:12px;margin:12px 0">
<h3>3. Har oy qolgan asosiy qarz</h3>
<canvas id="chartBalance" style="width:100%;height:230px"></canvas>
</div>`;
output.appendChild(charts);

function drawChart(id,series,type){
let canvas=document.getElementById(id);
let data=window.loanChartData||[];
if(!data.length)return;
let w=900,h=300;
canvas.width=w;canvas.height=h;
let ctx=canvas.getContext('2d');
let max=Math.max(1,...data.flatMap(d=>series.map(x=>d[x]||0)))*1.15;
let left=75,right=20,top=25,bottom=45;
let cw=w-left-right,ch=h-top-bottom;
ctx.clearRect(0,0,w,h);
ctx.font='16px Arial';
ctx.fillStyle='#64748b';
ctx.strokeStyle='#e2e8f0';
for(let i=0;i<=4;i++){
let y=top+ch*i/4;
ctx.beginPath();ctx.moveTo(left,y);ctx.lineTo(w-right,y);ctx.stroke();
ctx.fillText(Math.round(max*(4-i)/4).toLocaleString('uz-UZ'),5,y+5);
}
if(type==='bar'){
let bw=Math.max(3,cw/data.length*0.65);
data.forEach((d,i)=>{
let x=left+(i+0.5)*cw/data.length;
let a=(d.principal||0)/max*ch;
let b=(d.interest||0)/max*ch;
ctx.fillStyle='#2563eb';
ctx.fillRect(x-bw/2,top+ch-a,bw,a);
ctx.fillStyle='#f59e0b';
ctx.fillRect(x-bw/2,top+ch-a-b,bw,b);
});
}else{
let colors=['#2563eb'];
series.forEach((key,j)=>{
ctx.beginPath();
ctx.strokeStyle=colors[j];
ctx.lineWidth=4;
data.forEach((d,i)=>{
let x=left+(data.length===1?0.5:(i/(data.length-1)))*cw;
let y=top+ch-(d[key]||0)/max*ch;
if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
});
ctx.stroke();
data.forEach((d,i)=>{
let x=left+(data.length===1?0.5:(i/(data.length-1)))*cw;
let y=top+ch-(d[key]||0)/max*ch;
ctx.beginPath();
ctx.arc(x,y,4,0,Math.PI*2);
ctx.fillStyle=colors[j];
ctx.fill();
});
});
}
ctx.fillStyle='#475569';
ctx.font='14px Arial';
[0,Math.floor((data.length-1)/2),data.length-1].forEach(i=>{
if(i>=0)ctx.fillText(data[i].month+'-oy',left+i*cw/Math.max(1,data.length-1)-15,h-12);
});
}
drawChart('chartPayment',['payment'],'line');
drawChart('chartParts',['principal','interest'],'bar');
drawChart('chartBalance',['balance'],'line');

}
}
function filterCards(){
let q=document.getElementById('search').value.toLowerCase();
document.querySelectorAll('.card').forEach(card=>{
card.style.display=card.innerText.toLowerCase().includes(q)?'block':'none';
});
}

window.addEventListener("DOMContentLoaded",()=>{
 const params=new URLSearchParams(window.location.search);
 if(params.get("open")!=="loan") return;

 const raw=localStorage.getItem("hisobla_credit_to_calculate");
 if(!raw) return;

 try{
  const data=JSON.parse(raw);
  showCalc("loan");

  document.getElementById("a").value=data.amount;
  document.getElementById("b").value=data.rate;
  document.getElementById("c").value=data.months;
  document.getElementById("grace").value=data.grace;

  localStorage.removeItem("hisobla_credit_to_calculate");
  document.getElementById("calculator").scrollIntoView({behavior:"smooth"});
 }catch(error){
  alert("Kredit ma’lumotlarini yuklashda xatolik.");
 }
});

