(async()=>{
if(!location.search.includes('tes'))return; // HAPUS baris ini setelah tes berhasil
const d=document.createElement('div');
d.style.cssText='position:fixed;inset:0;z-index:5000;overflow:auto;padding:24px;background:var(--bg);color:var(--fg)';
d.innerHTML='<h2>Peta Antar</h2><p id="ps">Memuat...</p><div id="fm" hidden><input id="lwa" type="tel" placeholder="Nomor WA"><input id="lsd" type="password" placeholder="Kata sandi (min. 6)"><div class="row"><button class="go" id="msk">Masuk</button></div><p>Baru? Isi juga ini:</p><input id="lnm" placeholder="Nama"><input id="lkd" placeholder="Kode voucher"><div class="row"><button id="dft">Daftar</button></div></div>';
d.querySelectorAll('input').forEach(i=>i.style.margin='8px 0');
document.body.append(d);
const q=id=>d.querySelector('#'+id), info=t=>q('ps').textContent=t;
const buka=()=>{localStorage.setItem('paAktif','1');d.remove()};
const muat=n=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://www.gstatic.com/firebasejs/10.14.1/firebase-'+n+'-compat.js';s.onload=ok;s.onerror=no;document.head.append(s)});
try{await muat('app');await muat('auth');await muat('firestore')}
catch(e){return localStorage.getItem('paAktif')?d.remove():info('Butuh internet. Muat ulang.')}
firebase.initializeApp({apiKey:'AIzaSyBKta5HMHQCTjhVSwtxLJ6SFKzzjCksxyo',authDomain:'peta-antar.firebaseapp.com',projectId:'peta-antar',appId:'1:261519755587:web:0f566ef417690fe8e547f6'});
const auth=firebase.auth(), db=firebase.firestore();
let sibuk=false;
const form=()=>{q('fm').hidden=false;info('Masuk atau daftar')};
const aktif=async u=>(await db.doc('users/'+u.uid).get()).exists;
auth.onAuthStateChanged(async u=>{
  if(sibuk)return;
  if(u){
    if(localStorage.getItem('paAktif'))return buka();
    try{if(await aktif(u))return buka()}catch(e){}
  }
  form();
});
const nomor=()=>q('lwa').value.replace(/\D/g,'').replace(/^0/,'62');
const email=()=>nomor()+'@petaantar.example.com';
const galat=e=>info(e.code==='permission-denied'?'Kode voucher salah atau sudah dipakai.':/credential|password|user-not/.test(e.code)?'Nomor atau sandi salah.':'Gagal: '+e.code);
q('msk').onclick=async()=>{
  sibuk=true;info('Mengecek...');
  try{
    const c=await auth.signInWithEmailAndPassword(email(),q('lsd').value);
    if(await aktif(c.user))buka();else info('Belum aktif. Isi nama dan voucher, lalu Daftar.');
  }catch(e){galat(e)}
  sibuk=false;
};
q('dft').onclick=async()=>{
  const nama=q('lnm').value.trim(), kode=q('lkd').value.trim().toUpperCase(), sandi=q('lsd').value;
  if(!nama||!kode||nomor().length<10||sandi.length<6)return info('Lengkapi semua isian.');
  sibuk=true;info('Mendaftar...');
  let baru=null;
  try{
    let c;
    try{c=await auth.createUserWithEmailAndPassword(email(),sandi);baru=c.user}
    catch(e){if(e.code!=='auth/email-already-in-use')throw e;c=await auth.signInWithEmailAndPassword(email(),sandi)}
    if(!await aktif(c.user)){
      const b=db.batch();
      b.set(db.doc('users/'+c.user.uid),{nama,wa:nomor(),kode});
      b.update(db.doc('vouchers/'+kode),{uid:c.user.uid});
      await b.commit();
    }
    buka();
  }catch(e){if(baru)await baru.delete().catch(()=>{});galat(e)}
  sibuk=false;
};
})();
