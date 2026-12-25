(()=>{
const HK='petaAntarHari';
let hari=[];
try{hari=JSON.parse(localStorage.getItem(HK))||[]}catch(e){}
const nomor=L.layerGroup().addTo(map);
const cariP=id=>data.find(p=>p.id===id);
const jarak=(a,b)=>map.distance([a.lat,a.lng],[b.lat,b.lng]);

document.querySelector('section').insertAdjacentHTML('afterbegin','<div class="row"><button id="pilih">Pilih paket</button><button id="urut" class="go">Urutkan</button></div><ul id="antar"></ul>');
document.body.insertAdjacentHTML('beforeend','<dialog id="dp"><input id="cp" type="search" placeholder="Cari nama atau desa"><ul id="lp" style="max-height:50vh;overflow:auto"></ul><div class="row"><button id="ok" class="go">Selesai pilih</button></div></dialog>');
$('ciri').insertAdjacentHTML('afterend','<input id="desa" placeholder="Desa / dukuh">');

const bukaAsli=buka;
buka=p=>{$('desa').value=p.desa||'';bukaAsli(p)};
const simpanAsli=$('form').onsubmit;
$('form').onsubmit=e=>{edit={...edit,desa:$('desa').value.trim()};simpanAsli(e)};

function simpan(){
  try{localStorage.setItem(HK,JSON.stringify(hari))}catch(e){alert('Gagal menyimpan.')}
  tampil();
}
function daftar(){
  const q=$('cp').value.toLowerCase();$('lp').textContent='';
  data.filter(p=>(p.nama+' '+(p.desa||'')).toLowerCase().includes(q))
  .sort((a,b)=>(a.desa||'').localeCompare(b.desa||''))
  .forEach(p=>{
    const li=el('li',''),lab=el('label',''),c=el('input','');
    c.type='checkbox';c.style.width='auto';c.checked=hari.some(h=>h.id===p.id);
    c.onchange=()=>{c.checked?hari.push({id:p.id}):hari=hari.filter(h=>h.id!==p.id);simpan()};
    lab.append(c,' '+p.nama+(p.desa?' · '+p.desa:''));
    li.append(lab);$('lp').append(li);
  });
}
function tampil(){
  const ul=$('antar');ul.textContent='';nomor.clearLayers();
  hari=hari.filter(h=>cariP(h.id));
  let n=0;
  hari.forEach((h,i)=>{
    const p=cariP(h.id),no=h.done?'✓':++n;
    const li=el('li',''),d=el('div','');
    d.append(el('b',no+'. '+p.nama+(h.cod?' · COD':'')),el('small',(p.desa||'')+' '+p.ciri));
    d.style.flexBasis='100%';li.style.flexWrap='wrap';li.append(d);
    const tombol=(t,f)=>{const b=el('button',t);b.onclick=f;li.append(b)};
    tombol(h.done?'Batal':'Selesai',()=>{h.done=!h.done;hari.splice(i,1);h.done?hari.push(h):hari.unshift(h);simpan()});
    if(h.done)li.style.opacity=.5;
    else{
      tombol('COD',()=>{h.cod=!h.cod;simpan()});
      tombol('↑',()=>{if(i>0){[hari[i-1],hari[i]]=[h,hari[i-1]];simpan()}});
      tombol('Tunda',()=>{hari.splice(i,1);const k=hari.findIndex(x=>x.done);hari.splice(k<0?hari.length:k,0,h);simpan()});
      li.append(link(p));
      L.marker([p.lat,p.lng],{icon:L.divIcon({className:'',iconSize:[26,26],html:'<b style="display:block;width:26px;line-height:26px;border-radius:13px;text-align:center;background:#14263a;color:#fff">'+no+'</b>'})}).bindPopup(el('b',p.nama)).addTo(nomor);
    }
    ul.append(li);
  });
  if(hari.length){
    const li=el('li',''),b=el('button','Kosongkan daftar hari ini');
    b.onclick=()=>{if(b.textContent!=='Ketuk lagi'){b.textContent='Ketuk lagi';return}hari=[];simpan()};
    li.append(b);ul.append(li);
  }
}
$('pilih').onclick=()=>{$('cp').value='';daftar();$('dp').showModal()};
$('cp').oninput=daftar;
$('ok').onclick=()=>$('dp').close();
$('urut').onclick=()=>lokasi(posisi=>{
  let sisa=hari.filter(h=>!h.done&&cariP(h.id)),hasil=[];
  while(sisa.length){
    sisa.sort((a,b)=>jarak(posisi,cariP(a.id))-jarak(posisi,cariP(b.id)));
    const h=sisa.shift();hasil.push(h);posisi=cariP(h.id);
  }
  hari=[...hasil,...hari.filter(h=>h.done)];simpan();
  if(hasil.length)map.fitBounds(hasil.map(h=>[cariP(h.id).lat,cariP(h.id).lng]),{maxZoom:17,padding:[30,30]});
});

const gambarAsli=render;
render=()=>{gambarAsli();tampil()};
$('cari').oninput=gambarAsli;
render();
})();
