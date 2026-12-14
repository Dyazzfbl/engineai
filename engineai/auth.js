// ===== Login pelanggan & admin, penyimpanan data, dashboard admin =====
// CATATAN: situs ini statis, jadi data disimpan di browser (localStorage). Cocok untuk demo/prototipe.
// Untuk dipakai sungguhan, hubungkan ke backend (mis. Supabase/Firebase).
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DB={g(k,d){try{const x=localStorage.getItem('eai_'+k);return x?JSON.parse(x):d}catch(e){return d}},s(k,x){try{localStorage.setItem('eai_'+k,JSON.stringify(x))}catch(e){}}};
let USERS=DB.g('users',[]),ORD=DB.g('orders',[]);
Object.assign(S,{user:DB.g('session',null),am:'in',role:'customer',after:'',fail:0,lock:0,of:'semua'});
{const q=DB.g('q',0),h=DB.g('hist',0),st=DB.g('stock',0),pr=DB.g('prod',0);if(q)S.q=q;if(h)S.hist=h;if(st)S.stock=st;if(pr){PROD.length=0;PROD.push(...pr)}}
function save(){DB.s('users',USERS);DB.s('orders',ORD);DB.s('session',S.user);DB.s('q',S.q);DB.s('hist',S.hist);DB.s('stock',S.stock);DB.s('prod',PROD)}
async function H(s){const t='eai|'+s;try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){let h=5381;for(const c of t)h=(h*33^c.charCodeAt(0))>>>0;return'f'+h.toString(16)}}
async function seed(){if(USERS.length)return;USERS=[{id:'u1',role:'admin',u:'admin',name:'Admin Gun Service',pass:await H('admin123'),plate:''},{id:'u2',role:'customer',u:'081234567890',name:'Budi Santoso',pass:await H('demo123'),plate:'BE 4521 XX'}]}
const gv=i=>{const e=document.getElementById(i);return e?e.value:''};
const ferr=m=>{const e=document.getElementById('ferr');if(e){e.textContent=m;e.style.display='block'}};
const nph=s=>{let d=String(s).replace(/\D/g,'');if(d.startsWith('62'))d='0'+d.slice(2);return d};
const cleanPlate=s=>String(s).toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim().slice(0,12);
const fd=d=>new Date(d).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
const isA=()=>!!S.user&&S.user.role=='admin';
const wa=p=>'https://wa.me/62'+String(p).slice(1);
const stc=s=>`<span class="st s-${String(s).replace(/\s/g,'')}">${esc(s)}</span>`;
const pstc=s=>`<span class="pst pst-${String(s||'Baru').replace(/\s/g,'')}">${esc(s||'-')}</span>`;
Object.assign(lab,{masuk:'Masuk',akun:'Akun',dashboard:'Dashboard',pesanan:'Pesanan',kelola:'Kelola',pelanggan:'Pelanggan'});
Object.assign(ico,{masuk:'🔐',akun:'👤',dashboard:'📊',pesanan:'📦',kelola:'🛠️',pelanggan:'👥'});
function setPages(){pages=isA()?['dashboard','antrean','pesanan','kelola','pelanggan']:S.user?['beranda','produk','booking','diagnosis','riwayat','akun']:['beranda','produk','booking','diagnosis','masuk']}
const SUB_PAGES=['checkout','bayar'];
// ---- render dengan penjaga halaman
const render0=render;
render=function(k){setPages();
 if(S.page!=='bayar'&&typeof stopPayTimer==='function')stopPayTimer();
 const allowSub=S.user&&!isA()&&SUB_PAGES.includes(S.page);
 if(!pages.includes(S.page)&&!allowSub){
  if(!S.user&&['riwayat','akun',...SUB_PAGES].includes(S.page)){S.after=S.page;S.page='masuk'}
  else S.page=pages[0];
 }
 if(location.hash.slice(1)!==S.page){try{location.hash=S.page}catch(e){}}
 save();render0(k);
 document.getElementById('chip').textContent=isA()?'ADMIN':S.plate;
 document.getElementById('auth').textContent=S.user?'Keluar':'Masuk'};
function authBtn(){if(S.user){S.user=null;DB.s('session',null);S.cart={};toast('Anda sudah keluar');go('beranda')}else{S.after='';go('masuk')}}
// ---- login / daftar
function vMasuk(){const a=S.role=='admin',up=S.am=='up'&&!a;
 return `<div class="auth"><div class="card"><div class="seg"><button class="${a?'':'on'}" onclick="S.role='customer';render(true)">👤 Pelanggan</button><button class="${a?'on':''}" onclick="S.role='admin';S.am='in';render(true)">🛠️ Admin</button></div>
 <h2 style="margin:18px 0 4px;font-size:26px">${a?'Masuk Admin':up?'Daftar Pelanggan':'Masuk Pelanggan'}</h2>
 <p class="mu" style="margin:0 0 14px">${a?'Khusus pengelola bengkel.':up?'Buat akun gratis untuk booking servis dan belanja produk.':'Masuk untuk booking, belanja, dan melihat riwayat servis.'}</p>
 <form onsubmit="event.preventDefault();${up?'doRegister()':'doLogin()'}" autocomplete="on">
 ${up?`<label class="fld">Nama lengkap<input class="t" id="f-name" autocomplete="name" placeholder="Contoh: Budi Santoso"></label>`:''}
 <label class="fld">${a?'Username':'Nomor HP'}<input class="t" id="f-u" ${a?'':'inputmode="tel"'} autocomplete="username" placeholder="${a?'admin':'081234567890'}"></label>
 ${up?`<label class="fld">Plat nomor <small class="mu">(boleh dikosongkan)</small><input class="t" id="f-plate" placeholder="BE 1234 AB" style="text-transform:uppercase"></label>`:''}
 <label class="fld">Kata sandi<input class="t" id="f-pass" type="password" autocomplete="${up?'new-password':'current-password'}" placeholder="${up?'Minimal 6 karakter':'Kata sandi'}"></label>
 <label class="chk"><input type="checkbox" onchange="document.getElementById('f-pass').type=this.checked?'text':'password'"> Tampilkan kata sandi</label>
 <div class="warn" id="ferr" style="display:none" role="alert"></div>
 <button class="btn" style="width:100%;margin-top:14px" type="submit">${up?'Buat akun':'Masuk'}</button></form>
 ${a?'':`<p class="mu" style="text-align:center;margin:16px 0 0">${up?'Sudah punya akun?':'Belum punya akun?'} <a href="#masuk" class="y" style="font-weight:700" onclick="event.preventDefault();S.am='${up?'in':'up'}';render(true)">${up?'Masuk':'Daftar gratis'}</a></p>`}</div></div>`}
async function doLogin(){if(Date.now()<S.lock)return ferr('Terlalu banyak percobaan. Coba lagi 30 detik lagi.');
 const raw=gv('f-u').trim().toLowerCase(),u=S.role=='admin'?raw:nph(raw),us=USERS.find(x=>x.role==S.role&&x.u==u);
 if(!us||us.pass!==await H(gv('f-pass'))){if(++S.fail>=5){S.lock=Date.now()+30000;S.fail=0}return ferr(S.role=='admin'?'Username atau kata sandi salah.':'Nomor HP atau kata sandi salah.')}
 S.fail=0;S.user={id:us.id,role:us.role,name:us.name,u:us.u,plate:us.plate};if(us.plate)S.plate=us.plate;toast('Selamat datang, '+us.name);
 const to=us.role=='admin'?'dashboard':(S.after||'beranda');S.after='';go(to)}
async function doRegister(){const name=gv('f-name').trim().slice(0,40),u=nph(gv('f-u')),plate=cleanPlate(gv('f-plate')),p=gv('f-pass');
 if(name.length<2)return ferr('Isi nama lengkap Anda.');
 if(!/^0\d{8,13}$/.test(u))return ferr('Nomor HP tidak valid. Contoh: 081234567890');
 if(p.length<6)return ferr('Kata sandi minimal 6 karakter.');
 if(USERS.some(x=>x.u==u))return ferr('Nomor HP ini sudah terdaftar. Silakan masuk.');
 const us={id:'u'+Date.now(),role:'customer',u,name,plate,pass:await H(p)};USERS.push(us);
 S.user={id:us.id,role:'customer',name,u,plate};if(plate)S.plate=plate;toast('Akun berhasil dibuat');const to=S.after||'beranda';S.after='';go(to)}
// ---- gerbang booking
const cb0=confirmBook;confirmBook=function(){if(!S.user){S.after='booking';toast('Masuk dulu untuk booking');go('masuk');return}S.plate=cleanPlate(S.plate)||S.user.plate||'-';cb0()};
function afterBook(){const b=S.q[0];b.p=cleanPlate(b.p);b.uid=S.user.id;b.cust=S.user.name;if(b.v=='Kendaraan pelanggan')b.v='Milik '+esc(S.user.name);return'akun'}
// ---- akun pelanggan
function savePlate(){const p=cleanPlate(gv('ap'));const us=USERS.find(x=>x.id==S.user.id);us.plate=p;S.user.plate=p;S.plate=p;toast('Plat nomor disimpan');render(true)}
function vAkun(){const u=S.user,mb=S.q.filter(x=>x.uid==u.id),mo=ORD.filter(o=>o.uid==u.id),sn=['Menunggu','Dikerjakan','Selesai'];
 return `<h2>Halo, ${esc(u.name)} 👋</h2><p class="mu" style="margin:0">Pantau booking, pembayaran, dan pesanan Anda di sini.</p>
 <div class="grid g3 acc" style="margin-top:18px"><div class="card"><b>Profil</b><p class="mu" style="margin:6px 0">No. HP: <b style="color:var(--tx)">${esc(u.u)}</b></p><label class="fld">Plat nomor kendaraan<input class="t" id="ap" value="${esc(u.plate)}" placeholder="BE 1234 AB" style="text-transform:uppercase"></label><button class="btn" style="margin-top:10px;width:100%" onclick="savePlate()">Simpan</button></div>
 <div class="card"><b>Booking saya</b>${mb.length?mb.map(x=>`<div class="ci"><span>${esc(x.s)}<br><small class="mu">${tag(esc(x.p))} · ${esc(x.t)}</small></span>${stc(sn[x.st])}</div>`).join(''):'<p class="mu">Belum ada booking.</p><button class="btn" onclick="go(\'booking\')">Booking sekarang</button>'}</div>
 <div class="card"><b>Pesanan produk</b>${mo.length?mo.map(o=>`<div class="ci" style="align-items:start">
  <span style="min-width:0"><b>${esc(o.id)}</b> · ${rp(o.total)}<br>
   <small class="mu">${o.items.map(i=>esc(i.n)+' ×'+i.q).join(', ')}</small><br>
   <small class="mu">${esc(o.payLabel||'WhatsApp')}</small>
  </span>
  <span style="text-align:right;white-space:nowrap">
   ${stc(o.status)}<br>${o.payStatus?pstc(o.payStatus):''}<br>
   ${o.payStatus=='Menunggu Pembayaran'&&o.status!='Batal'?`<button class="btn" style="padding:4px 10px;min-height:28px;font-size:11px;margin-top:5px" onclick="S.payOrderId='${o.id}';go('bayar')">Bayar</button>`:`<button class="btn g" style="padding:4px 0;min-height:0;font-size:12px" onclick="openReceiptModal('${o.id}')">Lihat struk</button>`}
   ${o.status=='Baru'&&o.payStatus!='Lunas'?` · <button class="btn g" style="padding:4px 0;min-height:0;font-size:12px;color:#b91c1c" onclick="ordCancel('${o.id}')">Batal</button>`:''}
  </span>
 </div>`).join(''):'<p class="mu">Belum ada pesanan.</p><button class="btn" onclick="go(\'produk\')">Lihat produk</button>'}</div></div>`}
// ---- pesanan (admin)
const OS=['Baru','Diproses','Siap diambil','Selesai'],NL={Baru:'Proses pesanan',Diproses:'Siap diambil','Siap diambil':'Selesaikan'};
function ordNext(id){const o=ORD.find(x=>x.id==id),i=OS.indexOf(o.status);if(i>=0&&i<3){o.status=OS[i+1];render(true)}}
function adminMarkPaid(id){const o=ORD.find(x=>x.id==id);if(!o)return;o.payStatus='Lunas';o.paidAt=new Date().toISOString();if(o.status=='Baru')o.status='Diproses';toast('Pembayaran '+id+' ditandai Lunas');render(true)}
function ordCancel(id){const o=ORD.find(x=>x.id==id);if(!o||['Batal','Selesai'].includes(o.status)||!confirm('Batalkan pesanan '+id+'?'))return;o.status='Batal';o.payStatus='Dibatalkan';o.items.forEach(i=>{const p=PROD.find(x=>x.id==i.id);if(p)p.st+=i.q});toast('Pesanan '+id+' dibatalkan');render(true)}
function vPesanan(){const f=S.of,L=ORD.filter(o=>f=='semua'||o.status==f);
 return `<h2>Pesanan produk</h2><p class="mu" style="margin:0">Kelola pesanan & verifikasi pembayaran pelanggan (QRIS, E-Wallet, VA Bank, COD).</p>
 <div class="chips">${['semua',...OS,'Batal'].map(s=>`<button class="ch ${f==s?'on':''}" onclick="S.of='${s}';render(true)">${s=='semua'?'Semua':s} ${s=='semua'?ORD.length:ORD.filter(o=>o.status==s).length}</button>`).join('')}</div>
 ${L.length?L.map(o=>`<div class="card ord">
  <div style="flex:1;min-width:240px">
   <b>${esc(o.id)}</b> ${stc(o.status)} ${o.payStatus?pstc(o.payStatus):''}<br>
   <small class="mu">${fd(o.date)} · ${esc(o.name)} · ${tag(esc(o.plate))}</small>
   <div class="oi">${o.items.map(i=>esc(i.n)+' ×'+i.q).join(', ')}</div>
   <small class="mu">Bayar: <b>${esc(o.payLabel||'WhatsApp')}</b>${o.payRef?' ('+esc(o.payRef)+')':''} · ${esc(o.deliveryLabel||'Ambil di Bengkel')}${o.deliveryType=='kurir'?' — '+esc(o.address):''}</small>
   ${o.note?`<div class="mu" style="font-size:12px;margin-top:2px">Catatan: "${esc(o.note)}"</div>`:''}
  </div>
  <div class="oa">
   <b>${rp(o.total)}</b>
   <div class="row" style="margin:6px 0 0">
    ${o.payStatus=='Menunggu Pembayaran'&&o.status!='Batal'?`<button class="btn" style="padding:8px 14px;min-height:38px;font-size:12px;background:var(--g)" onclick="adminMarkPaid('${o.id}')">✓ Verifikasi Lunas</button>`:''}
    ${NL[o.status]?`<button class="btn" style="padding:8px 14px;min-height:38px;font-size:12px" onclick="ordNext('${o.id}')">${NL[o.status]}</button><button class="btn g" style="font-size:12px;padding:8px" onclick="ordCancel('${o.id}')">Batalkan</button>`:''}
    <button class="btn g" style="font-size:12px;padding:8px" onclick="openReceiptModal('${o.id}')">Struk</button>
    <a class="btn g" style="font-size:12px;padding:8px;text-decoration:none" target="_blank" rel="noopener" href="${wa(o.phone)}">Hubungi</a>
   </div>
  </div>
 </div>`).join(''):'<div class="card mu" style="text-align:center;padding:30px">Belum ada pesanan di kategori ini.</div>'}`}
// ---- kelola produk & foto (admin)
function resizeImgFile(file,cb){
 const rd=new FileReader();
 rd.onload=()=>{
  const im=new Image();
  im.onload=()=>{
   const sz=600,cv=document.createElement('canvas');cv.width=sz;cv.height=sz;
   const ctx=cv.getContext('2d');ctx.fillStyle='#ffffff';ctx.fillRect(0,0,sz,sz);
   const sc=Math.min(sz/im.width,sz/im.height),w=im.width*sc,h=im.height*sc;
   ctx.drawImage(im,(sz-w)/2,(sz-h)/2,w,h);
   cb(cv.toDataURL('image/jpeg',0.85));
  };
  im.src=rd.result;
 };
 rd.readAsDataURL(file);
}
function uploadProdPhoto(id,inp){
 const f=inp.files&&inp.files[0];if(!f)return;
 resizeImgFile(f,url=>{const x=PROD.find(p=>p.id==id);if(x){x.img=url;toast('Foto '+x.n+' diperbarui');render(true)}});
}
function resetProdPhoto(id){const x=PROD.find(p=>p.id==id);if(x){delete x.img;toast('Foto dikembalikan ke bawaan');render(true)}}
function pedit(id,k,val){const x=PROD.find(p=>p.id==id),n=Math.max(0,parseInt(val)||0);x[k]=n;save();toast('Tersimpan')}
function pdel(id){const x=PROD.find(p=>p.id==id);if(!confirm('Hapus '+x.n+'?'))return;PROD.splice(PROD.indexOf(x),1);delete S.cart[id];render(true)}
function addProd(){const n=gv('n-name').trim().slice(0,50);if(!n)return toast('Isi nama produk');let id=n.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'produk',b=id,i=2;while(PROD.some(p=>p.id==id))id=b+'-'+i++;
 const c=gv('n-cat'),E={oli:'🛢️',busi:'⚡',rem:'🛑',filter:'🌀',ban:'🛞'};
 const item={id,c,n,b:gv('n-brand').trim().slice(0,30)||'-',t:'Semua kendaraan',p:parseInt(gv('n-price'))||0,st:parseInt(gv('n-stock'))||0,e:E[c],d:gv('n-desc').trim().slice(0,120)||'Produk berkualitas dari Gun Service.'};
 const inp=document.getElementById('n-photo');
 if(inp&&inp.files&&inp.files[0]){
  resizeImgFile(inp.files[0],url=>{item.img=url;PROD.push(item);toast('Produk & foto ditambahkan');render(true)});
 }else{
  PROD.push(item);toast('Produk ditambahkan. Foto: foto/'+id+'.jpg');render(true);
 }
}
function vKelola(){return `<h2>Kelola produk & foto</h2><p class="mu" style="margin:0">Ubah harga, stok, dan foto produk langsung di tabel (tersimpan otomatis). Semua 12 produk bawaan sudah memiliki foto studio di folder <b>foto/</b>.</p>
 <div class="card tw" style="margin-top:16px"><table><tr class="mu"><th>Foto</th><th>Produk</th><th>Kategori</th><th>Harga (Rp)</th><th>Stok</th><th></th></tr>${PROD.map(x=>`<tr>
  <td>${pthumb(x,46)}</td>
  <td><b>${esc(x.n)}</b><br><small class="mu">${esc(x.b)} · ${x.img?'Foto kustom':'foto/'+esc(x.id)+'.jpg'}</small><br>
   <label class="upbtn">Ganti foto<input type="file" accept="image/*" hidden onchange="uploadProdPhoto('${x.id}',this)"></label>
   ${x.img?`<button class="btn g" style="padding:2px 6px;min-height:0;font-size:11px" onclick="resetProdPhoto('${x.id}')">Reset</button>`:''}
  </td>
  <td>${esc(x.c)}</td>
  <td><input class="t sm" type="number" min="0" value="${x.p}" onchange="pedit('${x.id}','p',this.value)"></td>
  <td><input class="t sm" type="number" min="0" value="${x.st}" onchange="pedit('${x.id}','st',this.value)"></td>
  <td><button class="btn g" style="padding:6px" onclick="pdel('${x.id}')">Hapus</button></td>
 </tr>`).join('')}</table></div>
 <div class="card" style="margin-top:16px"><b>Tambah produk baru</b><div class="frm"><label class="fld">Nama produk<input class="t" id="n-name"></label><label class="fld">Merek<input class="t" id="n-brand"></label><label class="fld">Kategori<select class="t" id="n-cat">${CATS.slice(1).map(c=>`<option value="${c[0]}">${c[1]}</option>`).join('')}</select></label><label class="fld">Harga (Rp)<input class="t" id="n-price" type="number" min="0"></label><label class="fld">Stok<input class="t" id="n-stock" type="number" min="0"></label><label class="fld">Deskripsi singkat<input class="t" id="n-desc"></label><label class="fld">Foto produk <small class="mu">(opsional)</small><input class="t" id="n-photo" type="file" accept="image/*" style="padding:9px"></label></div><button class="btn" style="margin-top:12px" onclick="addProd()">+ Tambah produk</button></div>`}
// ---- pelanggan (admin)
function delUser(id){const u=USERS.find(x=>x.id==id);if(!confirm('Hapus akun '+u.name+'?'))return;USERS.splice(USERS.indexOf(u),1);render(true)}
function vPelanggan(){const C=USERS.filter(u=>u.role=='customer');
 return `<h2>Pelanggan</h2><p class="mu" style="margin:0">${C.length} akun terdaftar.</p><div class="card tw" style="margin-top:16px"><table><tr class="mu"><th>Nama</th><th>No. HP</th><th>Plat</th><th>Booking</th><th>Pesanan</th><th></th></tr>${C.map(u=>`<tr><td><b>${esc(u.name)}</b></td><td>${esc(u.u)}</td><td>${u.plate?tag(esc(u.plate)):'-'}</td><td>${S.q.filter(x=>x.uid==u.id).length}</td><td>${ORD.filter(o=>o.uid==u.id).length}</td><td style="white-space:nowrap"><a class="btn g" style="padding:6px;text-decoration:none" target="_blank" rel="noopener" href="${wa(u.u)}">Hubungi</a><button class="btn g" style="padding:6px" onclick="delUser('${u.id}')">Hapus</button></td></tr>`).join('')}</table></div>`}
// ---- dashboard (admin)
function restock(id){PROD.find(p=>p.id==id).st+=10;toast('Stok +10');render(true)}
async function chgPass(){const o=gv('pw-old'),n=gv('pw-new'),us=USERS.find(x=>x.id==S.user.id);if(us.pass!==await H(o))return toast('Kata sandi lama salah');if(n.length<6)return toast('Kata sandi baru minimal 6 karakter');us.pass=await H(n);save();toast('Kata sandi diganti');render(true)}
function resetDemo(){if(!confirm('Hapus SEMUA data (akun, pesanan, produk, antrean) dan kembali ke data awal?'))return;Object.keys(localStorage).filter(k=>k.startsWith('eai_')).forEach(k=>localStorage.removeItem(k));location.reload()}
function vDash(){const svc=S.q.filter(x=>x.st==2).reduce((a,b)=>a+b.price,0)+2900000,paid=ORD.filter(o=>o.status!='Batal'&&(o.payStatus=='Lunas'||o.status=='Selesai')),pr=paid.reduce((a,o)=>a+o.total,0),tot=svc+pr||1,
 nb=ORD.filter(o=>o.status=='Baru').length,unp=ORD.filter(o=>o.payStatus=='Menunggu Pembayaran'&&o.status!='Batal').length,low=PROD.filter(x=>x.st<=5),cust=USERS.filter(u=>u.role=='customer').length,cnt=[0,1,2].map(i=>S.q.filter(x=>x.st==i).length),mx=Math.max(...cnt,1),
 sold={};paid.forEach(o=>o.items.forEach(i=>sold[i.n]=(sold[i.n]||0)+i.q));const top=Object.entries(sold).sort((a,b)=>b[1]-a[1]).slice(0,5),tm=Math.max(...top.map(t=>t[1]),1),
 pmc={};ORD.filter(o=>o.status!='Batal').forEach(o=>{const l=o.payLabel||'WhatsApp';pmc[l]=(pmc[l]||0)+1});const pms=Object.entries(pmc).sort((a,b)=>b[1]-a[1]).slice(0,5),pmm=Math.max(...pms.map(t=>t[1]),1),
 K=[['💰','Pendapatan',rp(svc+pr),'servis + produk lunas'],['🚗','Kendaraan masuk',S.q.length,cnt[1]+' dikerjakan'],['📦','Pesanan baru',nb,unp+' menunggu bayar'],['👥','Pelanggan',cust,'akun terdaftar'],['⚠️','Stok menipis',low.length,'produk ≤ 5']];
 return `<div class="sh" style="margin-top:22px"><div><h2 style="margin:0">Dashboard Admin</h2><small class="mu">${new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${esc(S.user.name)}</small></div><button class="btn g" onclick="go('antrean')">Buka antrean →</button></div>
 <div class="kpis">${K.map(k=>`<div class="kpi"><span>${k[0]}</span><b>${k[2]}</b><small>${k[1]}</small><small class="mu">${k[3]}</small></div>`).join('')}</div>
 <div class="grid g2" style="margin-top:16px;grid-template-columns:1fr 1fr"><div class="card"><b>Sumber pendapatan</b><div class="stk"><i style="width:${Math.round(svc/tot*100)}%"></i></div><div class="lg"><span><s></s>Servis ${rp(svc)}</span><span><s class="b"></s>Produk ${rp(pr)}</span></div>
 <b style="display:block;margin-top:18px">Antrean servis</b>${[['Menunggu',''],['Dikerjakan','y'],['Selesai','g']].map((a,i)=>`<div class="hb"><span>${a[0]}</span><div><i class="${a[1]}" style="width:${cnt[i]/mx*100}%"></i></div><b>${cnt[i]}</b></div>`).join('')}</div>
 <div class="card"><b>Produk terlaris</b><small class="mu" style="display:block">dari pesanan lunas / selesai</small>${top.length?top.map(t=>`<div class="hb"><span>${esc(t[0])}</span><div><i style="width:${t[1]/tm*100}%"></i></div><b>${t[1]}</b></div>`).join(''):'<p class="mu">Belum ada pesanan lunas.</p>'}
 <b style="display:block;margin-top:18px">Metode pembayaran populer</b>${pms.length?pms.map(t=>`<div class="hb"><span>${esc(t[0])}</span><div><i class="y" style="width:${t[1]/pmm*100}%"></i></div><b>${t[1]}</b></div>`).join(''):'<p class="mu">Belum ada transaksi.</p>'}</div></div>
 <div class="grid g2" style="margin-top:16px;grid-template-columns:1fr 1fr"><div class="card"><b>Stok menipis</b>${low.length?low.map(x=>`<div class="ci"><span>${esc(x.n)}<br><small class="y">Sisa ${x.st}</small></span><button class="btn" style="padding:6px 12px;min-height:34px;font-size:12px" onclick="restock('${x.id}')">+10 stok</button></div>`).join(''):'<p class="mu">Semua stok aman 👍</p>'}</div>
 <div class="card"><div style="display:flex;justify-content:space-between"><b>Pesanan terbaru</b><button class="btn g" style="padding:0;min-height:0;font-size:12px" onclick="go('pesanan')">Semua →</button></div>${ORD.length?ORD.slice(0,5).map(o=>`<div class="ci"><span><b>${esc(o.id)}</b> · ${esc(o.name)}<br><small class="mu">${rp(o.total)} · ${esc(o.payBadge||'WA')}</small></span><span style="text-align:right">${stc(o.status)}<br>${o.payStatus?pstc(o.payStatus):''}</span></div>`).join(''):'<p class="mu">Belum ada pesanan masuk.</p>'}</div></div>
 <div class="grid g2" style="margin-top:16px;grid-template-columns:1fr 1fr"><div class="card"><b>Ganti kata sandi admin</b><div class="frm"><label class="fld">Kata sandi lama<input class="t" id="pw-old" type="password" autocomplete="current-password"></label><label class="fld">Kata sandi baru<input class="t" id="pw-new" type="password" autocomplete="new-password"></label></div><button class="btn" style="margin-top:10px" onclick="chgPass()">Simpan</button></div>
 <div class="card"><b>Data demo</b><p class="mu">Semua data tersimpan di browser ini. Hapus untuk mulai dari awal.</p><button class="btn g" style="padding-left:0" onclick="resetDemo()">Reset semua data</button></div></div>`}
// ---- mulai
(async()=>{await seed();
 if(S.user){const r=USERS.find(u=>u.id==S.user.id&&u.role==S.user.role);S.user=r?{id:r.id,role:r.role,name:r.name,u:r.u,plate:r.plate}:null}
 if(S.user&&S.user.plate)S.plate=S.user.plate;
 const h=location.hash.slice(1);if(h)S.page=h;render()})();
