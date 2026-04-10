// Admin Access Logic
const params = new URLSearchParams(window.location.search);
const adminKey = params.get('admin');

// Jab page load ho tab ye check karega
window.addEventListener('DOMContentLoaded', () => {
    if (adminKey === 'biotrust2025') {
        document.getElementById('admin-view').style.display = 'block';
        document.getElementById('user-view').style.display = 'none';
        console.log("Admin Panel Active");
    }
});
// ===== PRICE DATA =====
const prices=[
  {name:"CBC – Complete Blood Count",cat:"blood",home:true,price:150},
  {name:"Blood Sugar – Fasting",cat:"blood",home:true,price:60},
  {name:"Blood Sugar – PP (Post Prandial)",cat:"blood",home:true,price:60},
  {name:"HbA1c (Diabetes Control)",cat:"blood",home:true,price:250},
  {name:"Thyroid Profile (T3/T4/TSH)",cat:"blood",home:true,price:350},
  {name:"Lipid Profile",cat:"blood",home:true,price:300},
  {name:"Liver Function Test (LFT)",cat:"blood",home:true,price:400},
  {name:"Kidney Function Test (KFT)",cat:"blood",home:true,price:400},
  {name:"Urine Routine Examination",cat:"blood",home:true,price:80},
  {name:"Vitamin D",cat:"blood",home:true,price:700},
  {name:"Vitamin B12",cat:"blood",home:true,price:500},
  {name:"Dengue NS1 Antigen",cat:"blood",home:true,price:450},
  {name:"Complete Blood Package",cat:"blood",home:true,price:999},
  {name:"ECG",cat:"cardiac",home:false,price:150},
  {name:"ECHO (Echocardiography)",cat:"cardiac",home:false,price:1200},
  {name:"X-Ray – Chest (PA View)",cat:"imaging",home:false,price:200},
  {name:"X-Ray – Any Part",cat:"imaging",home:false,price:250},
  {name:"Ultrasound – Abdomen",cat:"imaging",home:false,price:500},
  {name:"Ultrasound – Pelvis",cat:"imaging",home:false,price:500},
  {name:"Ultrasound – Whole Abdomen",cat:"imaging",home:false,price:700},
  {name:"Ultrasound – Obstetric",cat:"imaging",home:false,price:600},
  {name:"EEG",cat:"neuro",home:false,price:800},
];

let curFilter='all', curSearch='';

function renderPrices(){
  const tbody=document.getElementById('priceBody');
  let f=prices;
  if(curFilter!=='all') f=f.filter(p=>p.cat===curFilter);
  if(curSearch) f=f.filter(p=>p.name.toLowerCase().includes(curSearch.toLowerCase()));
  if(!f.length){tbody.innerHTML=`<tr><td colspan="5" style="text-align:center;padding:28px;color:var(--muted);">Koi test nahi mila 😔</td></tr>`;return;}
  tbody.innerHTML=f.map(p=>`<tr>
    <td><strong>${p.name}</strong></td>
    <td style="text-transform:capitalize;">${p.cat}</td>
    <td>${p.home?'<span class="badge-home">🏠 Home</span>':'<span class="badge-centre">🏥 Centre</span>'}</td>
    <td>₹${p.price}</td>
    <td><button class="book-test-btn" onclick="bookService('${p.name}')">Book</button></td>
  </tr>`).join('');
}

function filterPrices(cat,btn){
  curFilter=cat;
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  btn.classList.add('active');
  renderPrices();
}

function searchPrices(v){curSearch=v;renderPrices();}
renderPrices();

// ===== BOOKING =====
document.getElementById('fdate').min=new Date().toISOString().split('T')[0];

function toggleAddress(){
  const v=document.getElementById('fcollection').value;
  document.getElementById('addressGroup').style.display=v==='home'?'block':'none';
}

function bookService(name){
  document.getElementById('ftest').value=name;
  document.getElementById('booking').scrollIntoView({behavior:'smooth'});
  setTimeout(()=>document.getElementById('fname').focus(),600);
  showToast('✅ "'+name+'" select ho gaya – form fill karein!');
}

function validate(){
  let ok=true;
  [{id:'fname',err:'err-fname',fn:v=>v.trim().length>=2},
   {id:'fphone',err:'err-fphone',fn:v=>/^[6-9]\d{9}$/.test(v.trim())},
   {id:'ftest',err:'err-ftest',fn:v=>v!==''},
   {id:'fdate',err:'err-fdate',fn:v=>v!==''}
  ].forEach(({id,err,fn})=>{
    const el=document.getElementById(id);
    const er=document.getElementById(err);
    if(!fn(el.value)){el.classList.add('error');er.style.display='block';ok=false;}
    else{el.classList.remove('error');er.style.display='none';}
  });
  const coll=document.getElementById('fcollection').value;
  const addr=document.getElementById('faddress').value.trim();
  const addrEl=document.getElementById('faddress');
  const addrErr=document.getElementById('err-faddress');
  if(coll==='home'&&addr.length<10){addrEl.classList.add('error');addrErr.style.display='block';ok=false;}
  else{addrEl.classList.remove('error');addrErr.style.display='none';}
  return ok;
}

function submitBooking(){
  if(!validate()) return;
  const btn=document.getElementById('submitBtn');
  btn.disabled=true; btn.textContent='⏳ Processing...';
  setTimeout(()=>{
    const ref='BT'+Date.now().toString().slice(-6);
    const name=document.getElementById('fname').value.trim();
    const test=document.getElementById('ftest').value;
    const date=document.getElementById('fdate').value;
    const time=document.getElementById('ftime').value;
    const collEl=document.getElementById('fcollection');
    const coll=collEl.options[collEl.selectedIndex].text;
    const payEl=document.getElementById('fpayment');
    const pay=payEl.options[payEl.selectedIndex].text;
    document.getElementById('bookingRef').textContent='Booking ID: '+ref;
    document.getElementById('successDetails').innerHTML=
      `<strong>${name}</strong> ke liye <strong>${test}</strong> book ho gaya.<br/>
       Date: <strong>${date}</strong> | Time: <strong>${time}</strong><br/>
       Collection: ${coll}<br/>Payment: ${pay}`;
    document.getElementById('bookingForm').style.display='none';
    document.getElementById('bookingSuccess').style.display='block';
    btn.disabled=false; btn.textContent='📅 Booking Confirm Karein →';
    showToast('🎉 Booking confirmed! ID: '+ref);
  },1200);
}

function resetBooking(){
  document.getElementById('bookingForm').style.display='block';
  document.getElementById('bookingSuccess').style.display='none';
  document.getElementById('bookingForm').querySelectorAll('input,select,textarea').forEach(el=>{
    if(el.type==='date') el.value='';
    else if(el.tagName==='SELECT') el.selectedIndex=0;
    else el.value='';
    el.classList.remove('error');
  });
  document.querySelectorAll('.field-error').forEach(e=>e.style.display='none');
  document.getElementById('addressGroup').style.display='block';
}

// ===== MOBILE NAV =====
document.getElementById('hamburger').addEventListener('click',()=>{
  document.getElementById('mobileNav').classList.toggle('open');
});
function closeMobileNav(e){
  if(!e||e.target===document.getElementById('mobileNav')||e.target.tagName==='A')
    document.getElementById('mobileNav').classList.remove('open');
}

// ===== TOAST =====
function showToast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg; t.className='show';
  setTimeout(()=>t.className='',4000);
}

// ===== PWA =====
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault(); deferredPrompt=e;
  document.getElementById('installBtn').style.display='flex';
  document.getElementById('pwa-banner').classList.add('show');
});

function triggerInstall(){
  if(!deferredPrompt) return;
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(r=>{
    if(r.outcome==='accepted'){
      showToast('🎉 App install ho gaya! Home screen pe dekho.');
      document.getElementById('installBtn').style.display='none';
      document.getElementById('pwa-banner').classList.remove('show');
    }
    deferredPrompt=null;
  });
}

document.getElementById('pwaInstallBtn').onclick=triggerInstall;
document.getElementById('pwaDismiss').onclick=()=>document.getElementById('pwa-banner').classList.remove('show');
window.addEventListener('appinstalled',()=>{showToast('🎉 BIOTRUST App install ho gaya!');document.getElementById('pwa-banner').classList.remove('show');});

// Service Worker
if('serviceWorker' in navigator){
  const sw=`const C='biotrust-v1';self.addEventListener('install',e=>{self.skipWaiting();});self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==C).map(n=>caches.delete(n)))));self.clients.claim();});self.addEventListener('fetch',e=>{e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));});`;
  const blob=new Blob([sw],{type:'application/javascript'});
  const url=URL.createObjectURL(blob);
  navigator.serviceWorker.register(url).catch(()=>{});
}

// Active nav highlight
window.addEventListener('scroll',()=>{
  let cur='';
  document.querySelectorAll('section[id]').forEach(s=>{if(window.scrollY>=s.offsetTop-80)cur=s.id;});
  document.querySelectorAll('.nav-links a').forEach(a=>{
    const match=a.getAttribute('href')==='#'+cur;
    a.style.color=match?'var(--teal)':'';
    a.style.fontWeight=match?'700':'';
  });
});
