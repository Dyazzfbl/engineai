// ===== Katalog produk bengkel =====
// 1) Ganti nomor WhatsApp bengkel (format 62, tanpa + atau 0 di depan)
const WA='6281234567890';
// 2) Foto produk asli: taruh di folder foto/ dengan nama <id>.jpg (lihat foto/README.txt)
const ico={beranda:'🏠',produk:'🛢️',booking:'📅',antrean:'📋',diagnosis:'🤖',riwayat:'🧾'};
const CATS=[['semua','Semua'],['oli','Oli'],['busi','Busi & Aki'],['rem','Rem'],['filter','Filter'],['ban','Ban']];
const CT={oli:'#fff1d6',busi:'#dff1ff',rem:'#ffe1e1',filter:'#e9f6d2',ban:'#ece4ff'};
const PROD=[
{id:'oli-matic',c:'oli',n:'Oli Matic 800 ml',b:'Yamalube',t:'Motor matic',p:48000,st:20,e:'🛢️',hot:1,d:'Oli khusus skuter matic 10W-40, mesin halus dan irit.'},
{id:'oli-1l',c:'oli',n:'Oli Mesin 1 L',b:'Shell Advance',t:'Motor bebek & sport',p:65000,st:14,e:'🛢️',hot:1,d:'Semi sintetik 10W-40, cocok untuk pemakaian harian.'},
{id:'oli-mobil',c:'oli',n:'Oli Mobil 4 L',b:'Pertamina Fastron',t:'Mobil bensin',p:285000,st:6,e:'🪣',d:'Oli mesin mobil 5W-30, ganti tiap 5.000 km.'},
{id:'oli-gardan',c:'oli',n:'Oli Gardan 120 ml',b:'Federal',t:'Motor matic',p:16000,st:30,e:'🧴',d:'Pelumas gear box agar tarikan tetap halus.'},
{id:'busi-iridium',c:'busi',n:'Busi Iridium',b:'NGK',t:'Motor injeksi',p:78000,st:12,e:'⚡',hot:1,d:'Pengapian stabil, tarikan lebih responsif.'},
{id:'busi-standar',c:'busi',n:'Busi Standar',b:'Denso',t:'Motor bebek & matic',p:25000,st:25,e:'⚡',d:'Busi standar pabrik, ganti tiap 8.000 km.'},
{id:'aki-12v',c:'busi',n:'Aki Kering 12V 5Ah',b:'GS Astra',t:'Motor',p:230000,st:5,e:'🔋',d:'Bebas perawatan, starter lebih mantap.'},
{id:'kampas-depan',c:'rem',n:'Kampas Rem Depan',b:'Federal Parts',t:'Motor matic',p:35000,st:2,e:'🛑',d:'Daya cengkeram kuat dan tidak berdecit.'},
{id:'minyak-rem',c:'rem',n:'Minyak Rem DOT 3',b:'Prestone',t:'Motor & mobil',p:28000,st:18,e:'💧',d:'Menjaga rem tetap pakem, 300 ml.'},
{id:'filter-udara',c:'filter',n:'Filter Udara',b:'Sakura',t:'Motor matic',p:42000,st:9,e:'🌀',d:'Napas mesin lebih lega, ganti tiap 8.000 km.'},
{id:'filter-oli',c:'filter',n:'Filter Oli Mobil',b:'Sakura',t:'Mobil bensin',p:55000,st:8,e:'🛡️',d:'Menyaring kotoran agar oli tetap bersih.'},
{id:'ban-tubeless',c:'ban',n:'Ban Tubeless 80/90-14',b:'IRC',t:'Motor matic',p:210000,st:7,e:'🛞',d:'Cengkeraman baik di jalan basah.'}];

const cartN=()=>Object.values(S.cart).reduce((a,b)=>a+b,0);
const cartT=()=>Object.entries(S.cart).reduce((a,[k,q])=>{const p=PROD.find(x=>x.id==k);return a+(p?p.p*q:0)},0);
const psrc=x=>x.img||('foto/'+x.id+'.jpg');

function cartAdd(id,d){const x=PROD.find(p=>p.id==id);if(!x)return;const q=(S.cart[id]||0)+d;
 if(q>x.st){toast('Stok '+x.n+' tinggal '+x.st);return}
 if(q<=0)delete S.cart[id];else{S.cart[id]=q;if(d>0)toast(x.n+' masuk keranjang')}
 render(true)}

function pimg(x,click){
 return `<div class="pimg${click?' clickable':''}" style="--t:${CT[x.c]||'#f5f2eb'}" ${click?`onclick="openProdModal('${x.id}')"`:''}>
  <img src="${psrc(x)}" alt="${esc(x.b)} ${esc(x.n)}" loading="lazy" onerror="this.parentNode.classList.add('nophoto');this.remove()">
  <div class="ph"><span>${x.e}</span><small>${esc(x.b)}</small></div>
  ${x.hot?'<em class="rib">Terlaris</em>':''}
 </div>`;
}

function pthumb(x,sz=44){
 return `<div class="pthumb" style="width:${sz}px;height:${sz}px;--t:${CT[x.c]||'#f5f2eb'}">
  <img src="${psrc(x)}" alt="${esc(x.n)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">
  <span style="display:none">${x.e}</span>
 </div>`;
}

function pcard(x){const q=S.cart[x.id]||0,low=x.st<=5,habis=x.st<=0;
 return `<div class="pcard">${pimg(x,true)}<div class="pbody">
  <small class="mu">${esc(x.b)} · ${esc(x.t)}</small>
  <b class="ptitle" onclick="openProdModal('${x.id}')">${esc(x.n)}</b>
  <p class="mu">${esc(x.d)}</p>
  <div class="pfoot"><div><span class="pr">${rp(x.p)}</span><br><small class="${habis||low?'y':'mu'}">${habis?'Stok habis':low?'Stok menipis: '+x.st:'Stok '+x.st}</small></div>
  ${habis?'<button class="btn add" disabled style="opacity:.45;cursor:not-allowed">Habis</button>':q?`<div class="step"><button onclick="cartAdd('${x.id}',-1)" aria-label="Kurangi">−</button><b>${q}</b><button onclick="cartAdd('${x.id}',1)" aria-label="Tambah">+</button></div>`:`<button class="btn add" onclick="cartAdd('${x.id}',1)">+ Keranjang</button>`}
  </div></div></div>`}

function closeModal(){const r=document.getElementById('modal-root');if(r)r.innerHTML='';}

function openProdModal(id){
 const x=PROD.find(p=>p.id==id);if(!x)return;
 const q=S.cart[x.id]||0,low=x.st<=5,habis=x.st<=0,cat=(CATS.find(c=>c[0]==x.c)||['','Sparepart'])[1];
 const r=document.getElementById('modal-root');if(!r)return;
 r.innerHTML=`<div class="mback" onclick="if(event.target===this)closeModal()">
  <div class="mcard pmodal" role="dialog" aria-modal="true" aria-label="${esc(x.n)}">
   <button class="mclose" onclick="closeModal()" aria-label="Tutup">✕</button>
   <div class="pm-grid">
    <div class="pm-photo" style="--t:${CT[x.c]||'#f5f2eb'}">
     <img src="${psrc(x)}" alt="${esc(x.b)} ${esc(x.n)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'">
     <div class="ph" style="display:none"><span>${x.e}</span><small>${esc(x.b)}</small></div>
     ${x.hot?'<em class="rib">Terlaris</em>':''}
    </div>
    <div class="pm-info">
     <span class="pill-tag">${esc(cat)} · ${esc(x.b)}</span>
     <h3 style="margin:8px 0 4px;font-size:22px">${esc(x.n)}</h3>
     <div class="pr" style="font-size:24px;font-weight:800;color:var(--y);margin-bottom:10px">${rp(x.p)}</div>
     <p class="mu" style="margin:0 0 14px;font-size:14px">${esc(x.d)}</p>
     <div class="pm-meta">
      <div><small class="mu">Kecocokan</small><b>${esc(x.t)}</b></div>
      <div><small class="mu">Ketersediaan</small><b class="${habis||low?'y':''}">${habis?'Habis':'Tersedia ('+x.st+' pcs)'}</b></div>
     </div>
     <div class="pm-payhint">
      <small class="mu">Pembayaran didukung:</small>
      <div class="pay-mini-row"><span>QRIS</span><span>GoPay</span><span>OVO</span><span>DANA</span><span>VA Bank</span><span>COD</span></div>
     </div>
     <div class="row" style="margin-top:16px">
      ${habis?'<button class="btn" disabled style="flex:1;opacity:.5">Stok Habis</button>':
      `<button class="btn" style="flex:1" onclick="cartAdd('${x.id}',1);openProdModal('${x.id}')">${q?'+ Tambah Lagi ('+q+' di keranjang)':'+ Tambah ke Keranjang'}</button>`}
      ${q?`<button class="btn out-dark" onclick="closeModal();startCheckout()">Bayar Sekarang</button>`:''}
     </div>
    </div>
   </div>
  </div>
 </div>`;
}

function pgrid(){const q=S.pq.toLowerCase().trim();
 const L=PROD.filter(x=>(S.pc=='semua'||x.c==S.pc)&&(x.n+' '+x.b+' '+x.t+' '+x.c).toLowerCase().includes(q));
 return L.length?L.map(pcard).join(''):'<div class="card mu" style="grid-column:1/-1;text-align:center;padding:30px">Produk tidak ditemukan.<br>Coba kata lain, misalnya "oli" atau "busi".</div>'}

function cartView(){const e=Object.entries(S.cart).filter(([k])=>PROD.some(p=>p.id==k));
 return `<div class="card cart" id="cartbox">
  <div style="display:flex;justify-content:space-between;align-items:center"><b>🛒 Keranjang ${e.length?'('+cartN()+')':''}</b>${e.length?`<button class="btn g" style="padding:0;min-height:0;font-size:12px" onclick="S.cart={};render(true)">Kosongkan</button>`:''}</div>
  ${e.length?e.map(([k,q])=>{const x=PROD.find(p=>p.id==k);return `<div class="ci ci-thumb">
   ${pthumb(x,42)}
   <div style="flex:1;min-width:0">
    <b style="display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.n)}</b>
    <small class="mu">${rp(x.p)} × ${q}</small>
   </div>
   <div style="text-align:right">
    <b style="font-size:13px;display:block">${rp(x.p*q)}</b>
    <div class="mini-step"><button onclick="cartAdd('${x.id}',-1)" aria-label="Kurangi">−</button><span>${q}</span><button onclick="cartAdd('${x.id}',1)" aria-label="Tambah">+</button></div>
   </div>
  </div>`}).join('')+`
  <div class="ci" style="border-bottom:0;padding-top:12px"><b>Total Belanja</b><b class="y" style="font-size:17px">${rp(cartT())}</b></div>
  <div class="pay-mini-box">
   <small class="mu">Pilihan pembayaran lengkap:</small>
   <div class="pay-mini-row"><span>QRIS</span><span>GoPay</span><span>OVO</span><span>DANA</span><span>BCA/BRI/Mandiri</span><span>COD</span></div>
  </div>
  <button class="btn" style="width:100%;margin-top:10px" onclick="startCheckout()">Pilih Pembayaran & Checkout →</button>
  `:'<p class="mu" style="font-size:13px">Keranjang masih kosong. Tekan "+ Keranjang" pada produk yang Anda mau.</p>'}
  <small class="mu" style="display:block;margin-top:8px">Bisa bayar lewat QRIS, E-Wallet, Virtual Account, Gerai Retail, atau langsung di bengkel.</small>
 </div>`}

function vProduk(){const n=cartN();
 return `<h2>Produk bengkel</h2><p class="mu" style="margin:0">Klik produk untuk melihat detail & foto HD, lalu bayar mudah via QRIS, E-Wallet, Transfer VA, atau COD.</p>
 <div class="row"><input class="t" id="ps" type="search" placeholder="🔍 Cari produk, misalnya: oli matic" value="${esc(S.pq)}" oninput="S.pq=this.value;document.getElementById('pgrid').innerHTML=pgrid()"></div>
 <div class="chips">${CATS.map(c=>`<button class="ch ${S.pc==c[0]?'on':''}" onclick="S.pc='${c[0]}';render(true)">${c[1]}</button>`).join('')}</div>
 <div class="shop"><div class="pgrid" id="pgrid">${pgrid()}</div>${cartView()}</div>
 ${n?`<button class="fcart" onclick="document.getElementById('cartbox').scrollIntoView({behavior:'smooth'})"><span>🛒 ${n} item · ${rp(cartT())}</span><span>Bayar ›</span></button>`:''}`}

// ===== Beranda =====
vBeranda=function(){const ant=S.q.filter(x=>x.st<2).slice(0,3),h=S.hist[0],br='YAMALUBE · SHELL · NGK · DENSO · FEDERAL · IRC · SAKURA · GS ASTRA · PERTAMINA · ',
 tiles=[['📅','Booking servis','Pilih jam, tanpa antre','booking'],['🛢️','Belanja oli & sparepart','Bayar QRIS, VA & COD','produk'],['🤖','Tanya keluhan ke AI','Dugaan awal gratis','diagnosis'],['🧾','Riwayat servis','Cek lewat plat nomor','riwayat']];
 return `<section class="hero"><div><span class="eyebrow">Buka hari ini · Gun Service, Rajabasa</span><h1>Servis kendaraan, <em>tanpa ribet.</em></h1><p>Booking dari rumah, pantau antrean, belanja oli asli dengan pembayaran lengkap (QRIS, E-Wallet, VA Bank), dan simpan riwayat servis otomatis.</p>
 <div class="row"><button class="btn" onclick="go('booking')">Booking servis</button><button class="btn out" onclick="go('produk')">Belanja produk</button></div>
 <ul class="trust"><li>✔ Oli &amp; sparepart asli</li><li>✔ QRIS, VA &amp; E-Wallet</li><li>✔ Nota digital</li></ul></div>
 <div class="hr"><div class="plate fl"><input id="pl" value="${esc(S.plate)}" maxlength="12" aria-label="Plat nomor" oninput="S.plate=this.value.toUpperCase();document.getElementById('chip').textContent=S.plate"><small>11 . 27</small></div><p class="hint">Ketik plat nomor kendaraan Anda</p>
 <div class="mini"><b>Antrean sekarang</b> <small style="color:#9a9ea8">· ${S.q.filter(x=>x.st==1).length} dikerjakan, ${S.q.filter(x=>x.st==0).length} menunggu</small>${ant.map(x=>`<div class="r">${tag(x.p)}<span><span class="dot" style="background:${x.st?'#ffb347':'#888'}"></span>${x.st?'Dikerjakan':'Menunggu'}</span></div>`).join('')}</div></div></section>
 <div class="marq"><div><span>${br}</span><span>${br}</span></div></div>
 <div class="quick">${tiles.map(t=>`<button class="qt" onclick="go('${t[3]}')"><span>${t[0]}</span><b>${t[1]}</b><small>${t[2]}</small></button>`).join('')}</div>
 <div class="sh"><div><h2>Produk terlaris</h2><small class="mu">Oli dan sparepart asli dengan foto produk lengkap</small></div><button class="btn g" onclick="go('produk')">Lihat semua →</button></div>
 <div class="pgrid">${PROD.filter(x=>x.hot).map(pcard).join('')}</div>
 <div class="grid g2" style="margin-top:34px;grid-template-columns:1fr 1fr"><div class="nota"><b class="t">Gun Service</b><div class="mu">Contoh nota digital · Rajabasa, Bandar Lampung</div><div class="r"><span>Nota ${h.n}</span><span>${h.d}</span></div><div class="r"><span>${h.i}</span></div><div class="r"><b>Total</b><b>${rp(h.p)}</b></div><div class="warn">Servis berikutnya ${nextService()}. Pengingat dikirim otomatis.</div></div>
 <div class="card" style="border-left:5px solid var(--y)"><b>🤖 Saran AI untuk hari ini</b><p class="mu">${aiSaran().split('|').join('. ')}.</p><code class="mu">Oli: ${S.stock.oli.q} · Kampas: ${S.stock.kampas.q} · Busi: ${S.stock.busi.q}</code></div></div>
 <div class="sh"><h2>Cara pakai</h2></div><div class="steps"><div class="card"><i>1</i><b>Isi plat nomor</b><small class="mu">Riwayat kendaraan terbuka otomatis.</small></div><div class="card"><i>2</i><b>Pilih layanan atau produk</b><small class="mu">Bayar mudah pakai QRIS, E-Wallet, VA Bank, atau COD.</small></div><div class="card"><i>3</i><b>Datang atau tunggu kurir</b><small class="mu">Nota &amp; bukti pembayaran digital tersimpan rapi.</small></div></div>`};
