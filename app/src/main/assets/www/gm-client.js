// Bahagian pemain: daftar profil, hantar ringkasan barang, terima hadiah owner dari Firestore.
const V='13.5.1',CDN=`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`;
const FIELDS=['kind','slot','cn','t','r','p','si','c','nm','x','n','cur','cat','id','u'];
let dev=localStorage.getItem('nelang-dev');if(!dev){dev=Math.random().toString(36).slice(2,12)+Date.now().toString(36);localStorage.setItem('nelang-dev',dev)}

export async function start({app,user,game,toast,onOwner}){
  const F=await import(CDN),db=F.getFirestore(app),uid=user.uid,PK='nelang-gm-pend-'+uid;
  let stopped=false,busy=false,queue=[],lastInv='',lastAt=0,lastName='';
  const GM=()=>{try{const g=game()?.__nelangGM;return g&&g.ready()?g:null}catch(e){return null}};
  const pend=()=>{try{return JSON.parse(localStorage.getItem(PK)||'{}')}catch(e){return {}}},setPend=p=>localStorage.setItem(PK,JSON.stringify(p));

  async function profile(){const name=(user.displayName||(user.email||'').split('@')[0]||'Pemain').slice(0,40);if(name===lastName)return;
    try{await F.setDoc(F.doc(db,'players',uid),{name,email:user.email||'',seen:F.serverTimestamp()});lastName=name}catch(e){}}

  async function sync(force){const g=GM();if(!g||stopped)return;if(!force&&Date.now()-lastAt<600000)return;
    let s=JSON.stringify(g.snap(150));if(s.length>250000)s=JSON.stringify(g.snap(30));
    if(s===lastInv||s.length>250000)return;lastAt=Date.now();
    try{await F.setDoc(F.doc(db,'inv',uid),{chars:s,at:F.serverTimestamp()});lastInv=s}catch(e){}}

  // Tuntut dulu di server (sekali sahaja), kemudian baru masukkan dalam beg. Salinan disimpan supaya tak hilang kalau game tertutup.
  async function claim(id){const ref=F.doc(db,'grants',id);
    try{await F.updateDoc(ref,{status:'done',by:dev,doneAt:F.serverTimestamp()});return 'ok'}
    catch(e){try{const d=(await F.getDocFromServer(ref)).data();if(d.status==='done')return d.by===dev?'ok':'gone';return 'retry'}catch(e2){return e2.code==='permission-denied'?'gone':'retry'}}}

  async function work(){
    if(busy||stopped)return;busy=true;
    try{
      let given=0;
      const flush=()=>{const g=GM();if(!g)return;const p=pend();for(const id in p){if(p[id].st!=='ok'||!g.can(p[id].g))continue;const out=g.give(p[id].g);delete p[id];setPend(p);given++;toast('🎁 Hadiah dari Owner: '+out)}};
      for(const [id,x] of Object.entries(pend()))if(x.st!=='ok'){const r=await claim(id),p=pend();if(r==='ok')p[id].st='ok';else if(r==='gone')delete p[id];setPend(p)}
      flush();
      for(const {id,g} of [...queue]){const G=GM();if(!G||stopped)break;if(pend()[id]||!G.can(g))continue;
        let p=pend();p[id]={g,st:'try'};setPend(p);const r=await claim(id);p=pend();if(r==='ok')p[id].st='ok';else delete p[id];setPend(p);flush()}
      if(given)await sync(true);
    }catch(e){console.warn('gm',e)}finally{busy=false}}

  profile();
  const un=F.onSnapshot(F.query(F.collection(db,'grants'),F.where('to','==',uid),F.where('status','==','new')),s=>{
    queue=s.docs.map(d=>{const x=d.data(),g={};for(const k of FIELDS)if(x[k]!==undefined)g[k]=x[k];return {id:d.id,g}});work()},()=>{});
  F.getDoc(F.doc(db,'owner','check')).then(()=>!stopped&&onOwner(true)).catch(()=>{});
  const iv=setInterval(()=>{if(document.visibilityState!=='visible')return;if(queue.length||Object.keys(pend()).length)work();if(GM()){profile();sync(false)}},4000);
  return {sync,stop(){stopped=true;clearInterval(iv);un()}};
}
