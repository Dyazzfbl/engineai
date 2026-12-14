// ===== Sistem Checkout & Multi-Metode Pembayaran (QRIS, E-Wallet, Virtual Account, Retail, COD) =====
const PAY_GROUPS=[
 {g:'QRIS (Semua Aplikasi)',items:[
  {id:'qris',n:'QRIS Instan',badge:'QRIS',bg:'#121316',fg:'#fff',sub:'GoPay, OVO, DANA, ShopeePay, BCA, Mandiri, BRI, BNI',fee:0,tag:'Terpopuler · Instan',type:'qris'}
 ]},
 {g:'Dompet Digital (E-Wallet)',items:[
  {id:'gopay',n:'GoPay',badge:'GoPay',bg:'#00AED6',fg:'#fff',sub:'Bayar cepat lewat aplikasi Gojek / GoPay',fee:0,tag:'Instan',type:'ewallet',prefix:'70001'},
  {id:'ovo',n:'OVO',badge:'OVO',bg:'#4C3494',fg:'#fff',sub:'Notifikasi push ke nomor OVO terdaftar',fee:0,tag:'Instan',type:'ewallet',prefix:'39358'},
  {id:'dana',n:'DANA',badge:'DANA',bg:'#118EEA',fg:'#fff',sub:'Saldo DANA atau kartu tersimpan',fee:0,tag:'Instan',type:'ewallet',prefix:'8528'},
  {id:'shopeepay',n:'ShopeePay',badge:'SPay',bg:'#EE4D2D',fg:'#fff',sub:'Bayar lewat aplikasi Shopee / ShopeePay',fee:0,tag:'Instan',type:'ewallet',prefix:'89308'}
 ]},
 {g:'Transfer Bank / Virtual Account',items:[
  {id:'va-bca',n:'BCA Virtual Account',badge:'BCA',bg:'#0060AF',fg:'#fff',sub:'BCA Mobile, myBCA, KlikBCA, ATM BCA',fee:0,tag:'Cek Otomatis',type:'va',prefix:'390108'},
  {id:'va-bri',n:'BRI Virtual Account (BRIVA)',badge:'BRI',bg:'#00529C',fg:'#fff',sub:'BRImo, Internet Banking, ATM BRI',fee:0,tag:'Cek Otomatis',type:'va',prefix:'888100'},
  {id:'va-mandiri',n:'Mandiri Virtual Account',badge:'Mandiri',bg:'#003D79',fg:'#ffd400',sub:'Livin\' by Mandiri, ATM Mandiri',fee:0,tag:'Cek Otomatis',type:'va',prefix:'890220'},
  {id:'va-bni',n:'BNI Virtual Account',badge:'BNI',bg:'#F15A23',fg:'#fff',sub:'BNI Mobile Banking, wondr, ATM BNI',fee:0,tag:'Cek Otomatis',type:'va',prefix:'824100'}
 ]},
 {g:'Gerai Retail',items:[
  {id:'alfamart',n:'Alfamart / Alfamidi',badge:'ALFA',bg:'#D71920',fg:'#fff',sub:'Tunjukkan kode bayar ke kasir Alfamart',fee:2500,tag:'Biaya Rp 2.500',type:'retail',prefix:'8801'},
  {id:'indomaret',n:'Indomaret',badge:'IDM',bg:'#005AAA',fg:'#fff',sub:'Bayar di kasir Indomaret / i.Saku',fee:2500,tag:'Biaya Rp 2.500',type:'retail',prefix:'8802'}
 ]},
 {g:'Bayar di Bengkel',items:[
  {id:'cod-bengkel',n:'Bayar di Bengkel (COD / Kasir)',badge:'TUNAI',bg:'#16A34A',fg:'#fff',sub:'Tunai, Kartu Debit, atau QRIS kasir Gun Service',fee:0,tag:'Bayar Saat Ambil',type:'cod'}
 ]}
];
const PAY_MAP=Object.fromEntries(PAY_GROUPS.flatMap(g=>g.items).map(x=>[x.id,x]));

const DELIV_OPTS=[
 {id:'ambil',n:'Ambil di Bengkel',d:'Siap dalam 15 menit di Gun Service Rajabasa',fee:0,ico:'🏪'},
 {id:'pasang',n:'Pasang di Bengkel',d:'Teknisi siap pasang saat Anda tiba',fee:0,ico:'🔧'},
 {id:'kurir',n:'Kurir Lokal Bandar Lampung',d:'Antar ke alamat (Gratis min. belanja Rp 200.000)',fee:12000,ico:'🛵'}
];

const PROMOS={
 HEMAT10:{label:'Diskon 10% (maks. Rp 30.000)',fn:sub=>Math.min(30000,Math.round(sub*0.1))},
 SERVISBARU:{label:'Potongan Rp 10.000 (min. Rp 50.000)',fn:sub=>sub>=50000?10000:0},
 GRATISONGKIR:{label:'Potongan Ongkir Rp 12.000',fn:(_,ship)=>ship}
};

Object.assign(S,{deliv:'ambil',payMethod:'qris',promo:'',addr:'',note:'',payOrderId:null});

function calcCheckout(){
 const sub=cartT();
 const dv=DELIV_OPTS.find(d=>d.id==S.deliv)||DELIV_OPTS[0];
 const rawShip=dv.id=='kurir'?(sub>=200000?0:dv.fee):0;
 const pm=PAY_MAP[S.payMethod]||PAY_MAP.qris;
 const pr=PROMOS[S.promo];
 const disc=pr?pr.fn(sub,rawShip):0;
 const fee=pm.fee||0;
 const total=Math.max(0,sub+rawShip-disc+fee);
 return {sub,ship:rawShip,disc,fee,total,dv,pm,freeShip:dv.id=='kurir'&&sub>=200000};
}

function startCheckout(){
 if(!cartN())return toast('Keranjang masih kosong');
 if(!S.user){S.after='checkout';toast('Masuk dulu untuk melanjutkan pembayaran');go('masuk');return}
 go('checkout');
}

function applyPromo(code){
 const c=String(code!=null?code:(document.getElementById('co-promo')?.value||'')).toUpperCase().trim();
 if(!c){S.promo='';render(true);return}
 if(!PROMOS[c])return toast('Kode promo "'+c+'" tidak ditemukan');
 const sub=cartT();
 if(c=='SERVISBARU'&&sub<50000)return toast('Minimal belanja Rp 50.000 untuk kode SERVISBARU');
 if(c=='GRATISONGKIR'&&S.deliv!='kurir')toast('Pilih Kurir Lokal untuk memakai gratis ongkir');
 S.promo=c;toast('Promo '+c+' diterapkan');render(true);
}

function copyText(txt,msg){
 if(navigator.clipboard&&navigator.clipboard.writeText){
  navigator.clipboard.writeText(txt).then(()=>toast(msg||'Berhasil disalin')).catch(()=>fallbackCopy(txt,msg));
 }else fallbackCopy(txt,msg);
}
function fallbackCopy(txt,msg){
 const ta=document.createElement('textarea');ta.value=txt;ta.style.position='fixed';ta.style.opacity='0';
 document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast(msg||'Berhasil disalin')}catch(e){toast('Salin manual: '+txt)}ta.remove();
}

function makePayRef(pm,phone,oid){
 const dig=String(phone||'081234567890').replace(/\D/g,'').slice(-10).padStart(10,'0');
 const rnd=String(Math.floor(1000+Math.random()*9000));
 if(pm.type=='va'||pm.type=='ewallet')return pm.prefix+dig;
 if(pm.type=='retail')return pm.prefix+dig.slice(-4)+rnd;
 if(pm.type=='cod')return 'KASIR-'+oid;
 return 'QRIS-'+oid;
}

function createOrderAndPay(){
 if(!S.user){S.after='checkout';go('masuk');return}
 const items=Object.entries(S.cart).map(([k,q])=>{const x=PROD.find(p=>p.id==k);return x?{id:k,n:x.n,b:x.b,q,p:x.p,img:x.img||''}:null}).filter(Boolean);
 if(!items.length)return toast('Keranjang masih kosong');
 for(const it of items){
  const p=PROD.find(x=>x.id==it.id);
  if(!p||p.st<it.q)return toast('Stok '+it.n+' tidak mencukupi (sisa '+(p?p.st:0)+')');
 }
 if(S.deliv=='kurir'&&!S.addr.trim()){
  toast('Mohon isi alamat pengiriman lengkap');
  const el=document.getElementById('co-addr');el&&el.focus();return;
 }
 const c=calcCheckout();
 let num=101+ORD.length;
 while(ORD.some(o=>o.id==='ORD-'+num))num++;
 const oid='ORD-'+num;
 const plate=cleanPlate(S.plate)||S.user.plate||'-';
 const payRef=makePayRef(c.pm,S.user.u,oid);
 const qrisPayload=QR.qrisPayload(oid,c.total);
 const order={
  id:oid,
  date:new Date().toISOString(),
  uid:S.user.id,
  name:S.user.name,
  phone:S.user.u,
  plate,
  items,
  subtotal:c.sub,
  shipping:c.ship,
  discount:c.disc,
  promo:S.promo||'',
  payFee:c.fee,
  total:c.total,
  deliveryType:c.dv.id,
  deliveryLabel:c.dv.n,
  address:S.deliv=='kurir'?S.addr.trim():'Gun Service, Rajabasa, Bandar Lampung',
  note:S.note.trim(),
  payMethod:c.pm.id,
  payLabel:c.pm.n,
  payType:c.pm.type,
  payBadge:c.pm.badge,
  payRef,
  qrisPayload,
  payStatus:c.pm.type=='cod'?'Bayar di Bengkel':'Menunggu Pembayaran',
  expiresAt:Date.now()+15*60*1000,
  paidAt:null,
  status:'Baru'
 };
 ORD.unshift(order);
 items.forEach(i=>{const p=PROD.find(x=>x.id==i.id);if(p)p.st=Math.max(0,p.st-i.q)});
 S.cart={};
 S.promo='';
 S.payOrderId=oid;
 toast('Pesanan '+oid+' dibuat');
 go('bayar');
}

function vCheckout(){
 const entries=Object.entries(S.cart).filter(([k])=>PROD.some(p=>p.id==k));
 if(!entries.length){
  return `<div class="card" style="max-width:520px;margin:30px auto;text-align:center;padding:34px">
   <div style="font-size:44px">🛒</div>
   <h2 style="margin:8px 0">Keranjang masih kosong</h2>
   <p class="mu">Pilih oli atau sparepart bengkel terlebih dahulu sebelum melakukan pembayaran.</p>
   <button class="btn" style="margin-top:10px" onclick="go('produk')">Lihat Produk Bengkel</button>
  </div>`;
 }
 const c=calcCheckout();
 return `<div class="co-head"><button class="btn g" style="padding:6px 0" onclick="go('produk')">← Kembali ke Produk</button><h2>Checkout & Pilih Pembayaran</h2><p class="mu" style="margin:0">Lengkapi opsi pengambilan dan pilih metode pembayaran favorit Anda.</p></div>
 <div class="co-grid">
  <div class="co-left">
   <div class="card">
    <div class="co-step"><i>1</i><div><b>Opsi Pengambilan / Pengiriman</b><small class="mu">Pilih cara menerima produk Anda</small></div></div>
    <div class="deliv-list">
     ${DELIV_OPTS.map(d=>`<button type="button" class="deliv-opt ${S.deliv==d.id?'sel':''}" onclick="S.deliv='${d.id}';render(true)">
      <span class="do-ico">${d.ico}</span>
      <span style="flex:1;text-align:left"><b>${d.n}</b><small class="mu" style="display:block">${d.d}</small></span>
      <b class="${d.fee==0||(d.id=='kurir'&&c.sub>=200000)?'g-tx':''}">${d.fee==0?'Gratis':(d.id=='kurir'&&c.sub>=200000?'Gratis':rp(d.fee))}</b>
     </button>`).join('')}
    </div>
    ${S.deliv=='kurir'?`<label class="fld">Alamat pengiriman lengkap (Bandar Lampung)<input class="t" id="co-addr" value="${esc(S.addr)}" placeholder="Contoh: Jl. ZA Pagar Alam No. 12, Rajabasa" oninput="S.addr=this.value"></label>`:''}
    <div class="frm" style="margin-top:4px">
     <label class="fld">Plat nomor kendaraan<input class="t" value="${esc(S.plate)}" maxlength="12" style="text-transform:uppercase" oninput="S.plate=cleanPlate(this.value);document.getElementById('chip').textContent=S.plate||'-'"></label>
     <label class="fld">Catatan untuk bengkel <small class="mu">(opsional)</small><input class="t" value="${esc(S.note)}" placeholder="Contoh: sekalian pasang / ambil sore" oninput="S.note=this.value"></label>
    </div>
   </div>

   <div class="card" style="margin-top:16px">
    <div class="co-step"><i>2</i><div><b>Pilih Metode Pembayaran</b><small class="mu">QRIS, E-Wallet, Transfer Bank VA, Gerai Retail, atau COD</small></div></div>
    ${PAY_GROUPS.map(grp=>`<div class="pay-grp">
     <div class="pay-grp-title">${grp.g}</div>
     <div class="pay-opts">
      ${grp.items.map(pm=>`<button type="button" class="pay-opt ${S.payMethod==pm.id?'sel':''}" onclick="S.payMethod='${pm.id}';render(true)">
       <span class="pbadge" style="background:${pm.bg};color:${pm.fg}">${pm.badge}</span>
       <span style="flex:1;text-align:left;min-width:0">
        <span style="display:flex;align-items:center;gap:6px;flex-wrap:wrap"><b>${pm.n}</b><em class="ptag">${pm.tag}</em></span>
        <small class="mu" style="display:block;margin-top:2px">${pm.sub}</small>
       </span>
       <span class="pradio ${S.payMethod==pm.id?'on':''}"></span>
      </button>`).join('')}
     </div>
    </div>`).join('')}
   </div>
  </div>

  <div class="co-right">
   <div class="card cart" style="top:84px">
    <b>Ringkasan Pesanan (${cartN()} item)</b>
    <div style="margin-top:8px">
     ${entries.map(([k,q])=>{const x=PROD.find(p=>p.id==k);return `<div class="ci ci-thumb">
      ${pthumb(x,40)}
      <div style="flex:1;min-width:0"><b style="font-size:13px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.n)}</b><small class="mu">${q} × ${rp(x.p)}</small></div>
      <b style="font-size:13px">${rp(x.p*q)}</b>
     </div>`}).join('')}
    </div>

    <div class="promo-box">
     <label class="fld" style="margin-top:8px">Kode Promo <small class="mu">(opsional)</small></label>
     <div class="row" style="margin-top:6px">
      <input class="t" id="co-promo" value="${esc(S.promo)}" placeholder="Masukkan kode promo" style="text-transform:uppercase;min-height:40px;padding:8px 12px">
      <button type="button" class="btn" style="padding:8px 14px;min-height:40px" onclick="applyPromo()">Pakai</button>
     </div>
     <div class="promo-chips">
      ${Object.entries(PROMOS).map(([k,v])=>`<button type="button" class="pchip ${S.promo==k?'on':''}" onclick="applyPromo('${S.promo==k?'':k}')" title="${v.label}">${k}</button>`).join('')}
     </div>
    </div>

    <div class="sum-rows">
     <div><span>Subtotal produk</span><b>${rp(c.sub)}</b></div>
     <div><span>Pengiriman (${c.dv.n})</span><b class="${c.ship==0?'g-tx':''}">${c.ship==0?'Gratis':rp(c.ship)}</b></div>
     ${c.disc?`<div><span>Diskon (${esc(S.promo)})</span><b class="g-tx">− ${rp(c.disc)}</b></div>`:''}
     ${c.fee?`<div><span>Biaya layanan (${c.pm.badge})</span><b>${rp(c.fee)}</b></div>`:`<div><span>Biaya layanan</span><b class="g-tx">Gratis</b></div>`}
     <div class="sum-tot"><b>Total Bayar</b><b class="y">${rp(c.total)}</b></div>
    </div>

    <div class="sel-pay-info">
     <span class="pbadge" style="background:${c.pm.bg};color:${c.pm.fg}">${c.pm.badge}</span>
     <div><small class="mu">Metode dipilih</small><b style="display:block;font-size:13px">${c.pm.n}</b></div>
    </div>

    <button class="btn" style="width:100%;margin-top:14px" onclick="createOrderAndPay()">
     ${c.pm.type=='cod'?'Buat Pesanan (Bayar di Bengkel)':'Bayar Sekarang · '+rp(c.total)}
    </button>
   </div>
  </div>
 </div>`;
}

let _payTimer=null;
function stopPayTimer(){if(_payTimer){clearInterval(_payTimer);_payTimer=null}}
function startPayTimer(expiresAt){
 stopPayTimer();
 const upd=()=>{
  const el=document.getElementById('pay-cd');
  if(!el){stopPayTimer();return}
  const rem=Math.max(0,Math.floor((expiresAt-Date.now())/1000));
  const m=String(Math.floor(rem/60)).padStart(2,'0'),s=String(rem%60).padStart(2,'0');
  el.textContent=rem>0?(m+':'+s):'Waktu habis';
 };
 upd();
 _payTimer=setInterval(upd,1000);
}

function confirmPay(id){
 const o=ORD.find(x=>x.id==id);if(!o)return;
 o.payStatus='Lunas';
 o.paidAt=new Date().toISOString();
 if(o.status=='Baru')o.status='Diproses';
 toast('Pembayaran '+o.id+' berhasil diverifikasi!');
 render();
}

function switchOrderPay(id,pmId){
 const o=ORD.find(x=>x.id==id);if(!o||o.payStatus=='Lunas')return;
 const pm=PAY_MAP[pmId];if(!pm)return;
 const oldFee=o.payFee||0;
 o.payMethod=pm.id;o.payLabel=pm.n;o.payType=pm.type;o.payBadge=pm.badge;
 o.payFee=pm.fee||0;
 o.total=Math.max(0,o.total-oldFee+o.payFee);
 o.payRef=makePayRef(pm,o.phone,o.id);
 o.qrisPayload=QR.qrisPayload(o.id,o.total);
 o.payStatus=pm.type=='cod'?'Bayar di Bengkel':'Menunggu Pembayaran';
 o.expiresAt=Date.now()+15*60*1000;
 closeModal();toast('Metode pembayaran diubah ke '+pm.n);render();
}

function openSwitchPay(id){
 const o=ORD.find(x=>x.id==id);if(!o)return;
 const r=document.getElementById('modal-root');if(!r)return;
 r.innerHTML=`<div class="mback" onclick="if(event.target===this)closeModal()">
  <div class="mcard" role="dialog" aria-modal="true" style="max-width:520px">
   <button class="mclose" onclick="closeModal()" aria-label="Tutup">✕</button>
   <h3 style="margin:0 0 4px">Ganti Metode Pembayaran</h3>
   <p class="mu" style="margin:0 0 14px">Pesanan <b>${esc(o.id)}</b> · Subtotal ${rp(o.subtotal)}</p>
   <div style="max-height:60vh;overflow:auto;display:grid;gap:8px">
    ${PAY_GROUPS.flatMap(g=>g.items).map(pm=>`<button type="button" class="pay-opt ${o.payMethod==pm.id?'sel':''}" onclick="switchOrderPay('${o.id}','${pm.id}')">
     <span class="pbadge" style="background:${pm.bg};color:${pm.fg}">${pm.badge}</span>
     <span style="flex:1;text-align:left"><b>${pm.n}</b><small class="mu" style="display:block">${pm.sub}</small></span>
     <small class="mu">${pm.fee?'+ '+rp(pm.fee):'Gratis'}</small>
    </button>`).join('')}
   </div>
  </div>
 </div>`;
}

function copyOrderQris(id){
 const o=ORD.find(x=>x.id==id);if(!o)return;
 copyText(o.qrisPayload||(window.QR?QR.qrisPayload(o.id,o.total):''),'Kode QRIS disalin');
}

function downloadQris(id){
 const o=ORD.find(x=>x.id==id);if(!o||!window.QR)return;
 const {size,grid}=QR.matrix(o.qrisPayload||QR.qrisPayload(o.id,o.total));
 const cv=document.createElement('canvas');
 cv.width=480;cv.height=600;
 const ctx=cv.getContext('2d');
 ctx.fillStyle='#ffffff';ctx.fillRect(0,0,480,600);
 ctx.fillStyle='#121316';ctx.fillRect(0,0,480,82);
 ctx.fillStyle='#ffffff';ctx.font='bold 24px sans-serif';ctx.fillText('QRIS · GUN SERVICE',28,42);
 ctx.fillStyle='#ff8a4c';ctx.font='600 13px sans-serif';ctx.fillText('NMID: ID1026009841234 · RAJABASA',28,64);
 const qSize=340,cell=Math.floor(qSize/size),ox=Math.floor((480-cell*size)/2),oy=114;
 ctx.fillStyle='#121316';
 for(let r=0;r<size;r++)for(let c=0;c<size;c++)if(grid[r][c])ctx.fillRect(ox+c*cell,oy+r*cell,cell,cell);
 ctx.textAlign='center';
 ctx.fillStyle='#121316';ctx.font='bold 24px sans-serif';ctx.fillText(rp(o.total),240,502);
 ctx.fillStyle='#6b6f78';ctx.font='600 14px sans-serif';ctx.fillText('Pesanan '+o.id+' · '+o.name,240,532);
 ctx.fillText('Scan menggunakan GoPay, OVO, DANA, ShopeePay, atau m-Banking',240,560);
 const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='QRIS-'+o.id+'.png';a.click();
 toast('Gambar QRIS diunduh');
}

function sendOrderWa(id){
 const o=ORD.find(x=>x.id==id);if(!o)return;
 const lines=o.items.map(i=>`- ${i.n} x${i.q} = ${rp(i.p*i.q)}`);
 const msg=`Halo Gun Service, konfirmasi pesanan *${o.id}*:\n${lines.join('\n')}\nPengambilan: ${o.deliveryLabel}\nMetode Bayar: ${o.payLabel} (${o.payStatus})\nTotal: ${rp(o.total)}\nPlat: ${o.plate}`;
 window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(msg),'_blank');
}

function receiptHtml(o){
 const qrPickup=window.QR?QR.svg('GUNSERVICE|'+o.id+'|'+o.total+'|'+o.payStatus,110):'';
 return `<div class="nota receipt-card">
  <div style="display:flex;justify-content:space-between;align-items:start;gap:10px">
   <div><b class="t" style="font-size:17px">Gun Service · EngineAI</b><div class="mu">Jl. ZA Pagar Alam, Rajabasa, Bandar Lampung</div></div>
   <span class="pst pst-${o.payStatus.replace(/\s/g,'')}">${esc(o.payStatus)}</span>
  </div>
  <div class="r" style="margin-top:10px"><span>No. Pesanan</span><b>${esc(o.id)}</b></div>
  <div class="r"><span>Tanggal</span><span>${fd(o.date)}</span></div>
  <div class="r"><span>Pelanggan</span><span>${esc(o.name)} (${esc(o.plate)})</span></div>
  <div class="r"><span>Pengambilan</span><span>${esc(o.deliveryLabel)}</span></div>
  <div class="r"><span>Metode Bayar</span><b>${esc(o.payLabel)}</b></div>
  <div class="r"><span>Kode Referensi</span><span>${esc(o.payRef)}</span></div>
  ${o.paidAt?`<div class="r"><span>Waktu Lunas</span><span>${fd(o.paidAt)}</span></div>`:''}
  <div style="margin:10px 0 4px;font-weight:700">Rincian Produk:</div>
  ${o.items.map(i=>`<div class="r"><span>${esc(i.n)} ×${i.q}</span><span>${rp(i.p*i.q)}</span></div>`).join('')}
  ${o.shipping?`<div class="r"><span>Ongkos kirim</span><span>${rp(o.shipping)}</span></div>`:''}
  ${o.discount?`<div class="r"><span>Diskon (${esc(o.promo)})</span><span>− ${rp(o.discount)}</span></div>`:''}
  ${o.payFee?`<div class="r"><span>Biaya layanan</span><span>${rp(o.payFee)}</span></div>`:''}
  <div class="r" style="border-top:2px solid #222;border-bottom:0;padding-top:8px;font-size:14px"><b>TOTAL BAYAR</b><b>${rp(o.total)}</b></div>
  ${o.note?`<div class="warn">Catatan: ${esc(o.note)}</div>`:''}
  <div style="display:flex;align-items:center;gap:14px;margin-top:14px;padding-top:12px;border-top:1px dashed #bbb">
   <div style="background:#fff;padding:4px;border-radius:8px;border:1px solid #ddd">${qrPickup}</div>
   <div class="mu" style="font-size:11px;line-height:1.5">Tunjukkan nota & QR pengambilan ini kepada kasir atau teknisi Gun Service saat mengambil/memasang produk.</div>
  </div>
 </div>`;
}

function openReceiptModal(id){
 const o=ORD.find(x=>x.id==id);if(!o)return;
 const r=document.getElementById('modal-root');if(!r)return;
 r.innerHTML=`<div class="mback" onclick="if(event.target===this)closeModal()">
  <div class="mcard" role="dialog" aria-modal="true" style="max-width:480px">
   <button class="mclose" onclick="closeModal()" aria-label="Tutup">✕</button>
   ${receiptHtml(o)}
   <div class="row" style="margin-top:14px">
    <button class="btn" style="flex:1" onclick="window.print()">Cetak Struk</button>
    <button class="btn out-dark" onclick="sendOrderWa('${o.id}')">Kirim ke WhatsApp</button>
   </div>
  </div>
 </div>`;
}

function payInstructions(o){
 const t=o.payType;
 if(t=='qris')return ['Buka aplikasi e-wallet (GoPay, OVO, DANA, ShopeePay) atau Mobile Banking (BCA, Mandiri, BRI, BNI, dll).','Pilih menu <b>Scan / QRIS</b>, lalu arahkan kamera ke kode QR di samping atau unggah gambar QRIS yang diunduh.','Pastikan nama merchant tertera <b>GUN SERVICE RAJABASA</b> dan nominalnya <b>'+rp(o.total)+'</b>.','Masukkan PIN Anda, lalu tekan tombol <b>Saya Sudah Bayar</b> di bawah untuk verifikasi instan.'];
 if(t=='ewallet')return ['Buka aplikasi <b>'+esc(o.payLabel)+'</b> di ponsel Anda.','Pilih menu <b>Bayar / Transfer Virtual Account</b>, lalu masukkan nomor VA <b>'+esc(o.payRef)+'</b>.','Periksa nominal tagihan <b>'+rp(o.total)+'</b> dan selesaikan transaksi dengan PIN Anda.','Tekan <b>Saya Sudah Bayar</b> setelah saldo terpotong.'];
 if(t=='va')return ['Buka aplikasi m-Banking atau kunjungi ATM sesuai bank <b>'+esc(o.payLabel)+'</b>.','Pilih menu <b>Transfer → Virtual Account</b>, lalu masukkan nomor VA <b>'+esc(o.payRef)+'</b>.','Nominal <b>'+rp(o.total)+'</b> akan muncul otomatis. Konfirmasi pembayaran dengan PIN.','Tekan <b>Saya Sudah Bayar</b> untuk menerbitkan nota lunas.'];
 return ['Kunjungi gerai <b>'+esc(o.payLabel)+'</b> terdekat sebelum batas waktu habis.','Informasikan ke kasir ingin melakukan pembayaran <b>EngineAI / Gun Service</b> dan sebutkan kode <b>'+esc(o.payRef)+'</b>.','Bayar sesuai total <b>'+rp(o.total)+'</b> dan simpan struk kasir.','Tekan <b>Saya Sudah Bayar</b> jika sudah menyelesaikan pembayaran.'];
}

function vBayar(){
 const o=ORD.find(x=>x.id==S.payOrderId)||ORD.find(x=>S.user&&x.uid==S.user.id)||ORD[0];
 if(!o){stopPayTimer();return `<div class="card" style="max-width:480px;margin:30px auto;text-align:center"><b>Tidak ada transaksi aktif</b><p class="mu">Silakan pilih produk terlebih dahulu.</p><button class="btn" onclick="go('produk')">Lihat Produk</button></div>`}
 if(o.payStatus=='Lunas'||o.payStatus=='Bayar di Bengkel'||o.status=='Batal'){
  stopPayTimer();
  const ok=o.payStatus=='Lunas',cod=o.payStatus=='Bayar di Bengkel';
  return `<div class="pay-done-wrap">
   <div class="card pay-banner ${ok?'ok':cod?'cod':'cancel'}">
    <div style="font-size:44px">${ok?'✅':cod?'🏪':'❌'}</div>
    <h2 style="margin:6px 0">${ok?'Pembayaran Berhasil!':cod?'Pesanan Dikonfirmasi (Bayar di Bengkel)':'Pesanan Dibatalkan'}</h2>
    <p class="mu" style="margin:0">${ok?'Terima kasih! Pembayaran Anda via '+esc(o.payLabel)+' sudah diterima dan pesanan sedang diproses.':cod?'Silakan datang ke Gun Service Rajabasa dan bayar langsung di kasir saat pengambilan/pemasangan.':'Pesanan ini telah dibatalkan dan stok produk sudah dikembalikan.'}</p>
   </div>
   ${receiptHtml(o)}
   <div class="row" style="margin-top:16px;justify-content:center">
    <button class="btn" onclick="go('akun')">Pantau di Halaman Akun</button>
    <button class="btn out-dark" onclick="window.print()">Cetak / Simpan PDF</button>
    <button class="btn out-dark" onclick="sendOrderWa('${o.id}')">Kirim Info ke WhatsApp</button>
    <button class="btn g" onclick="go('produk')">Belanja Lagi</button>
   </div>
  </div>`;
 }

 const pm=PAY_MAP[o.payMethod]||PAY_MAP.qris;
 const steps=payInstructions(o);
 setTimeout(()=>startPayTimer(o.expiresAt||Date.now()+900000),20);

 return `<div class="co-head"><button class="btn g" style="padding:6px 0" onclick="go('akun')">← Lihat Semua Pesanan</button>
  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
   <div><h2 style="margin:0">Selesaikan Pembayaran</h2><p class="mu" style="margin:2px 0 0">Pesanan <b>${esc(o.id)}</b> · ${esc(o.deliveryLabel)}</p></div>
   <div class="cd-pill">Batas waktu: <b id="pay-cd">15:00</b></div>
  </div>
 </div>

 <div class="pay-grid">
  <div class="card pay-main">
   <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:14px;border-bottom:1px solid var(--card2)">
    <div style="display:flex;align-items:center;gap:10px">
     <span class="pbadge lg" style="background:${pm.bg};color:${pm.fg}">${pm.badge}</span>
     <div><b style="font-size:17px">${pm.n}</b><small class="mu" style="display:block">${pm.sub}</small></div>
    </div>
    <button class="btn g" style="font-size:12px;padding:4px 8px" onclick="openSwitchPay('${o.id}')">Ganti Metode</button>
   </div>

   ${o.payType=='qris'?`
   <div class="qris-box">
    <div class="qris-card">
     <div class="qris-top"><b>QRIS</b><span>GUN SERVICE RAJABASA</span></div>
     <div class="qris-nmid">NMID: ID1026009841234 · A01</div>
     <div class="qris-svg">${window.QR?QR.svg(o.qrisPayload||QR.qrisPayload(o.id,o.total),220):''}</div>
     <div class="qris-amt">${rp(o.total)}</div>
     <small class="mu">Otomatis terisi nominal · Order ${esc(o.id)}</small>
    </div>
    <div class="row" style="justify-content:center;margin-top:12px">
     <button class="btn out-dark" style="min-height:38px;padding:8px 14px;font-size:12px" onclick="downloadQris('${o.id}')">⬇ Unduh QRIS (PNG)</button>
     <button class="btn out-dark" style="min-height:38px;padding:8px 14px;font-size:12px" onclick="copyOrderQris('${o.id}')">📋 Salin String QRIS</button>
    </div>
    <div class="qris-apps"><span>Mendukung:</span><b>GoPay</b><b>OVO</b><b>DANA</b><b>ShopeePay</b><b>BCA</b><b>Mandiri</b><b>BRI</b><b>BNI</b></div>
   </div>
   `:`
   <div class="va-box">
    <small class="mu">${o.payType=='retail'?'Kode Pembayaran Kasir':o.payType=='ewallet'?'Nomor Virtual Account / Tujuan':'Nomor Virtual Account'}</small>
    <div class="va-num">
     <code>${esc(o.payRef)}</code>
     <button class="btn out-dark" style="min-height:36px;padding:6px 14px;font-size:12px" onclick="copyText('${esc(o.payRef)}','Nomor pembayaran disalin')">Salin</button>
    </div>
   </div>`}

   <div class="amt-box">
    <div><small class="mu">Total yang harus dibayar</small><b class="y" style="font-size:24px;display:block">${rp(o.total)}</b></div>
    <button class="btn out-dark" style="min-height:36px;padding:6px 14px;font-size:12px" onclick="copyText('${o.total}','Nominal ${rp(o.total)} disalin')">Salin Nominal</button>
   </div>

   <div class="pay-steps">
    <b>Cara Pembayaran</b>
    <ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol>
   </div>

   <div class="row" style="margin-top:18px">
    <button class="btn" style="flex:1" onclick="confirmPay('${o.id}')">✓ Saya Sudah Bayar (Verifikasi Pembayaran)</button>
    <button class="btn out-dark" onclick="sendOrderWa('${o.id}')">Kirim Bukti ke WA</button>
   </div>
   <div style="text-align:center;margin-top:8px">
    <button class="btn g" style="font-size:12px;color:#b91c1c" onclick="ordCancel('${o.id}')">Batalkan Pesanan</button>
   </div>
  </div>

  <div class="card" style="position:sticky;top:84px">
   <b>Detail Pesanan</b>
   <div style="margin-top:10px">
    ${o.items.map(i=>`<div class="ci"><span>${esc(i.n)} ×${i.q}</span><b>${rp(i.p*i.q)}</b></div>`).join('')}
    ${o.shipping?`<div class="ci"><span>Ongkos kirim</span><span>${rp(o.shipping)}</span></div>`:''}
    ${o.discount?`<div class="ci"><span>Diskon (${esc(o.promo)})</span><span class="g-tx">− ${rp(o.discount)}</span></div>`:''}
    ${o.payFee?`<div class="ci"><span>Biaya layanan</span><span>${rp(o.payFee)}</span></div>`:''}
    <div class="ci" style="border-bottom:0"><b>Total</b><b class="y">${rp(o.total)}</b></div>
   </div>
   <div class="warn" style="margin-top:8px">${o.deliveryLabel} · ${esc(o.address)}<br>Plat: <b>${esc(o.plate)}</b></div>
  </div>
 </div>`;
}
