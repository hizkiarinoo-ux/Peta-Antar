(()=>{
const db=new Promise((ok,no)=>{const r=indexedDB.open('petaAntarFoto',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const idb=async(mode,fn)=>{const d=await db;return new Promise((ok,no)=>{const t=d.transaction('f',mode),r=fn(t.objectStore('f'));t.oncomplete=()=>ok(r.result);t.onabort=()=>no(t.error)})};
const ambil=id=>idb('readonly',s=>s.get(id));
const taruh=(id,v)=>idb('readwrite',s=>s.put(v,id));
const buang=id=>idb('readwrite',s=>s.delete(id));
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();

$('form').querySelector('.row').insertAdjacentHTML('beforebegin','<input id="fi" type="file" accept="image/*" capture="environment" hidden><img id="fp" hidden style="width:100%;height:150px;object-fit:cover;margin-bottom:8px"><div class="row"><button type="button" id="fb">Foto rumah</button><button type="button" id="fh">Hapus foto</button></div>');
let baru, urut=0;
const pratinjau=v=>{$('fp').hidden=$('fh').hidden=!v;if(v)$('fp').src=v};
const bukaAsli=buka;
buka=p=>{
  baru=undefined;pratinjau();bukaAsli(p);
  const n=++urut;
  if(p.id)ambil(p.id).then(v=>{if(n===urut&&baru===undefined)pratinjau(v)});
};
$('fb').onclick=()=>$('fi').click();
$('fh').onclick=()=>{baru=null;pratinjau()};
$('fi').onchange=async e=>{
  const f=e.target.files[0], simpan=$('form').querySelector('button.go');
  if(!f)return;
  simpan.disabled=true;
  try{
    const g=await createImageBitmap(f), s=Math.min(1,800/Math.max(g.width,g.height));
    const c=document.createElement('canvas');c.width=g.width*s;c.height=g.height*s;
    c.getContext('2d').drawImage(g,0,0,c.width,c.height);
    baru=c.toDataURL('image/jpeg',.6);pratinjau(baru);
  }catch(err){alert('Foto tidak bisa dibaca.')}
  simpan.disabled=false;e.target.value='';
};
const simpanAsli=$('form').onsubmit;
$('form').onsubmit=e=>{
  edit={...edit,id:edit.id||Date.now()};
  if(baru!==undefined)(baru?taruh(edit.id,baru):buang(edit.id)).catch(()=>alert('Foto gagal disimpan.'));
  simpanAsli(e);
};
const hapusAsli=$('hapus').onclick;
$('hapus').onclick=e=>{
  const yakin=$('hapus').textContent!=='Hapus', id=edit.id;
  hapusAsli(e);if(yakin)buang(id);
};

document.body.insertAdjacentHTML('beforeend','<dialog id="fd"><img id="fbesar" style="width:100%"></dialog>');
$('fd').onclick=()=>$('fd').close();
map.on('popupopen',async e=>{
  const l=e.popup.getLatLng(), p=data.find(x=>x.lat===l.lat&&x.lng===l.lng), isi=e.popup.getContent();
  if(!p)return;
  const v=await ambil(p.id);
  isi.querySelectorAll('img').forEach(i=>i.remove());
  if(!v)return;
  const i=el('img','');i.src=v;
  i.style.cssText='display:block;width:200px;height:150px;object-fit:cover;margin-top:6px';
  i.onclick=()=>{$('fbesar').src=v;$('fd').showModal()};
  isi.append(i);e.popup.update();
});

$('ex').onclick=async()=>{
  const isi=await Promise.all(data.map(async p=>({...p,foto:await ambil(p.id)})));
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(isi)],{type:'application/json'}));
  a.download='cadangan-peta-antar.json';a.click();
};
$('im').onchange=async e=>{
  try{
    const isi=JSON.parse(await e.target.files[0].text()).filter(p=>p.id&&isFinite(p.lat)&&isFinite(p.lng));
    const ada=new Set(data.map(p=>p.id));
    for(const {foto,...p} of isi){
      if(typeof foto==='string'&&foto.startsWith('data:image/')&&!await ambil(p.id))await taruh(p.id,foto);
      if(!ada.has(p.id)){data.push(p);ada.add(p.id)}
    }
    save();
  }catch(err){alert('File cadangan tidak bisa dibaca.')}
  e.target.value='';
};
})();
