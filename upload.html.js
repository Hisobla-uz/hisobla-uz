
const file=document.getElementById("file");

file.addEventListener("change",()=>{
 document.getElementById("filename").innerText=
 file.files.length ? "Tanlangan: "+file.files[0].name :
 "Hali hujjat tanlanmagan.";
 document.getElementById("status").innerText="";
});

async function readDocument(){
 if(!file.files.length){
  alert("Avval hujjat tanlang.");
  return;
 }

 const button=document.getElementById("ocrButton");
 const status=document.getElementById("status");
 button.disabled=true;
 status.innerText="Hujjat o‘qilmoqda, kuting...";

 try{
  const form=new FormData();
  form.append("file",file.files[0]);

  const response=await fetch("http://127.0.0.1:5000/ocr",{
   method:"POST",
   body:form
  });

  const data=await response.json();

  if(!response.ok) throw new Error(data.error || "OCR xatosi");

  document.getElementById("ocrText").value=data.text || "";
  status.innerText=data.text ?
   "Hujjat matni o‘qildi. Natijani tekshiring." :
   "Matn topilmadi. Rasm sifatini tekshiring.";

 }catch(error){
  status.innerText="Xatolik: "+error.message;
 }finally{
  button.disabled=false;
 }
}

function copyText(){
 const text=document.getElementById("ocrText");
 if(!text.value){
  alert("Nusxalash uchun matn yo‘q.");
  return;
 }
 text.select();
 document.execCommand("copy");
 alert("Matn nusxalandi.");
}


function extractCredit(){
 const text=document.getElementById("ocrText").value;
 if(!text.trim()){
  alert("Avval hujjatni OCR orqali o‘qing.");
  return;
 }

 function findNumber(pattern){
  const match=text.match(pattern);
  if(!match) return null;
  return Number(match[1].replace(/[^\d,\.]/g,"").replace(",","."));
 }

 const amount=findNumber(/(?:kredit\s*(?:summasi|miqdori)|qarz\s*summasi|ajratilgan\s*mablag‘)\s*[:\-]?\s*([\d\s.,]+)/i);
 const rate=findNumber(/(?:yillik\s*(?:foiz|stavka)|foiz\s*stavkasi|foiz)\s*[:\-]?\s*([\d]+(?:[.,]\d+)?)\s*%?/i);
 const months=findNumber(/(?:kredit\s*muddati|muddat)\s*[:\-]?\s*(\d+)\s*(?:oy|oyga)/i);
 const grace=findNumber(/(?:imtiyozli\s*davr|imtiyozli\s*muddat)\s*[:\-]?\s*(\d+)\s*oy/i);

 let found=0;
 if(amount && amount>0){
  document.getElementById("amount").value=amount;
  found++;
 }
 if(rate!==null && rate>=0 && rate<=100){
  document.getElementById("rate").value=rate;
  found++;
 }
 if(months && months>0){
  document.getElementById("months").value=months;
  found++;
 }
 if(grace!==null && grace>=0){
  document.getElementById("grace").value=grace;
  found++;
 }

 document.getElementById("result").innerText=
 found ? found+" ta qiymat topildi. Hisoblashdan oldin ularni hujjat bilan solishtiring." :
 "Ma’lumotlar topilmadi. OCR matnini tekshiring yoki maydonlarni qo‘lda to‘ldiring.";
}


function goToCalculator(){
 const amount=Number(document.getElementById("amount").value);
 const rate=Number(document.getElementById("rate").value);
 const months=Number(document.getElementById("months").value);
 const grace=Number(document.getElementById("grace").value);

 if(!amount || amount<=0 || !months || months<=0 ||
    rate<0 || rate>100 || grace<0 ||
    grace>=months || !Number.isInteger(months) ||
    !Number.isInteger(grace)){
  alert("Kredit ma’lumotlarini tekshiring.");
  return;
 }

 const data={amount,rate,months,grace};
 localStorage.setItem("hisobla_credit_to_calculate",JSON.stringify(data));
 window.location.href="index.html?open=loan";
}

function saveCredit(){
 const amount=Number(document.getElementById("amount").value);
 const rate=Number(document.getElementById("rate").value);
 const months=Number(document.getElementById("months").value);
 const grace=Number(document.getElementById("grace").value);

 if(!amount || !months || rate<0 || !Number.isFinite(rate) ||
 grace<0 || grace>=months){
  document.getElementById("result").innerText=
  "Ma’lumotlarni tekshiring va qayta kiriting.";
  return;
 }

 const data={amount,rate,months,grace};
 localStorage.setItem("hisobla_credit",JSON.stringify(data));

 document.getElementById("result").innerText=
 "Ma’lumotlar muvaffaqiyatli saqlandi!";
}
