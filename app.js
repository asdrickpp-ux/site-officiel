/* Variantes photo de revelation fournies par Asdrick, dans images/cartes/. */
window.ASDRICK_CARD_FACES=(()=>{const m={},r=['as','2','3','4','5','6','7','8','9','10','valet','dame','roi'],s=['pique','coeur','carreau','trefle'];for(const rank of r)for(const suit of s)m[rank+'_de_'+suit]='images/cartes/'+rank+'_de_'+suit+'.webp';return m})();
window.ASDRICK_SYNC_API=''; // A renseigner apres le deploiement de sync-api.



// MODIFIER CETTE ADRESSE si elle change :
const CONTACT_EMAIL='ytbasdrick@gmail.com';
const FORMULAS=[["30 minutes", "Découverte", 100, 30], ["1 heure", "Illusion", 180, 60], ["1 h 30", "Prestige", 250, 90], ["2 heures", "Signature", 350, 120], ["2 h 30", "Émotion", 400, 150], ["3 heures", "Exception", 450, 180], ["3 h 30", "En immersion", 500, 210], ["4 heures", "Grande illusion", 550, 240], ["5 heures", "Événement VIP", 650, 300], ["6 heures", "Événement intégral", 750, 360]];const EVENTS=[["Anniversaire", 180], ["Soirée privée", 250], ["Baptême", 250], ["Restaurant", 180], ["Bar et bureau de tabac", 150], ["Mariage", 400], ["Comité des fêtes", 350], ["Inauguration de commerce", 350], ["Soirée d’entreprise", 500], ["Réveillon du Nouvel An", 700]];
document.querySelectorAll('[data-email]').forEach(x=>x.textContent=CONTACT_EMAIL);document.querySelectorAll('[data-email-link]').forEach(x=>x.href='mailto:'+CONTACT_EMAIL);
const menu=document.querySelector('.menu'),nav=document.querySelector('.nav');function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}menu.addEventListener('click',()=>{let b=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(b))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
function openDialog(id){document.querySelectorAll('dialog[open]').forEach(d=>d.close());document.getElementById(id).showModal()}document.querySelectorAll('[data-modal]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();openDialog(b.dataset.modal)}));document.querySelectorAll('dialog').forEach(d=>{d.querySelector('.close').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}})});
const form=document.getElementById('quoteForm');const booking=document.getElementById('bookingDialog');const date=form.elements.date;const now=new Date();date.min=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
function estimate(){const f=FORMULAS.find(x=>x[3]===Number(form.elements.duration.value));const e=EVENTS.find(x=>x[0]===form.elements.event.value);let t=[];if(f)t.push('Formule '+f[1]+' : '+f[2]+' €');if(e)t.push('Événement : à partir de '+e[1]+' €');document.getElementById('quoteSummary').textContent=(t.length?t.join(' • ')+'. ':'')+'Montant final sur devis, hors suppléments.'}form.addEventListener('change',estimate);
document.querySelectorAll('[data-book]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.event)form.elements.event.value=b.dataset.event;if(b.dataset.duration)form.elements.duration.value=b.dataset.duration;estimate();openDialog('bookingDialog')}));
function bodyText(){let v=Object.fromEntries(new FormData(form));let f=FORMULAS.find(x=>x[3]===Number(v.duration));let day=v.date?v.date.split('-').reverse().join('/'):'À définir';return ['Bonjour Asdrick,','Je souhaite recevoir un devis pour une prestation de magie.','','Nom : '+v.name,'E-mail : '+v.email,'Téléphone : '+(v.phone||'Non renseigné'),'Événement : '+v.event,'Date : '+day,'Lieu : '+v.place,'Formule : '+(f?f[0]+' - '+f[1]+' ('+f[2]+' €)':'À définir'),'Invités : '+(v.guests||'À définir'),'Précisions : '+(v.message||'Aucune'),'','Merci !'].join('\n')}
// Envoi AJAX FormSubmit. Aucun logiciel de messagerie n'est ouvert.
// Après activation, un identifiant FormSubmit peut remplacer l'adresse ci-dessous.
const FORM_ENDPOINT = 'https://formsubmit.co/ajax/' + CONTACT_EMAIL;
const statusBox = document.getElementById('quoteStatus');
const sendButton = form.querySelector('button[type="submit"]');
let sending = false;
function quoteStatus(kind, text) {
  statusBox.hidden = false;
  statusBox.dataset.kind = kind;
  statusBox.textContent = text;
}
form.addEventListener('submit', async e => {
  e.preventDefault();
  if (sending || !form.reportValidity()) return;
  sending = true;
  sendButton.disabled = true;
  sendButton.textContent = 'Envoi en cours…';
  form.setAttribute('aria-busy','true');
  quoteStatus('pending','Transmission de votre demande…');
  const fields = Object.fromEntries(new FormData(form));
  const formula = FORMULAS.find(x=>x[3]===Number(fields.duration));
  const payload = {
    name:fields.name, email:fields.email, telephone:fields.phone || 'Non renseigné',
    evenement:fields.event, date:fields.date, lieu:fields.place,
    formule:formula ? formula[0]+' — '+formula[1]+' ('+formula[2]+' €)' : 'À définir',
    invites:fields.guests || 'À définir', precisions:fields.message || 'Aucune',
    _subject:'ASDRICK — Nouvelle demande de devis : '+fields.event,
    _template:'table', _captcha:'false', _honey:fields._honey || ''
  };
  const controller = new AbortController();
  const timeout = setTimeout(()=>controller.abort(), 25000);
  try {
    const response = await fetch(FORM_ENDPOINT, {
      method:'POST', headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify(payload), signal:controller.signal
    });
    const result = await response.json();
    const message = String(result.message || '');
    if (/activat|confirm your email|verify your email/i.test(message)) {
      quoteStatus('error','Le service de devis doit encore être activé par Asdrick. Votre demande n’est pas confirmée. Veuillez le contacter par téléphone au 06 23 67 93 48.');
    } else if (response.ok && (result.success === true || result.success === 'true')) {
      form.reset(); estimate();
      quoteStatus('success','Merci ! Votre demande de devis a été transmise. Asdrick vous recontactera pour étudier votre événement. Votre réservation n’est pas encore confirmée.');
    } else {
      quoteStatus('error','Votre demande n’a pas pu être confirmée. Vos informations sont conservées dans le formulaire. Réessayez ou contactez Asdrick au 06 23 67 93 48.');
    }
  } catch (error) {
    quoteStatus('error','L’envoi n’a pas pu être confirmé. Vérifiez votre connexion avant de réessayer ou contactez Asdrick au 06 23 67 93 48.');
  } finally {
    clearTimeout(timeout);
    sending = false;
    sendButton.disabled = false;
    sendButton.textContent = '✉ Envoyer ma demande';
    form.removeAttribute('aria-busy');
  }
});
const toast=document.querySelector('.toast');let toastTimer;function showToast(t){toast.textContent=t;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.hidden=true,3500)}document.getElementById('copyQuote').addEventListener('click',async()=>{if(!form.reportValidity())return;try{await navigator.clipboard.writeText(bodyText());showToast('Demande copiée.')}catch{let t=document.createElement('textarea');t.value=bodyText();booking.append(t);t.select();try{if(document.execCommand('copy'))showToast('Demande copiée.');else showToast('Copiez le texte sélectionné.')}catch{showToast('Copiez le texte sélectionné.')}if(toast.textContent==='Demande copiée.')t.remove()}});

/* Régie de forçage et carte projetée dans la zone encadrée. */
(function(){
  const faces=window.ASDRICK_CARD_FACES||{};
  const dialog=document.getElementById('magicianRegie');
  const overlay=document.getElementById('forcedCardOverlay');
  const travelCard=document.getElementById('travelCard');
  const spectatorArrival=document.getElementById('spectatorArrival');
  const photo=document.querySelector('.hero-portrait');
  const backSrc=photo?.getAttribute('src')||'';
  let activeFace=null,busy=false;
  const faceLoads=new Map();  const syncApiBase=(window.ASDRICK_SYNC_API||'').replace(/\/$/,'');
  let syncToken='',isMagicianDevice=false,remoteEventId=null,arrivalTimer=null;
  try{syncToken=sessionStorage.getItem('asdrick-sync-token')||'';isMagicianDevice=localStorage.getItem('asdrick-magician-device')==='1'}catch{}
  async function publishSharedCard(cardId,silent=false){if(!syncApiBase||!syncToken)return false;try{const r=await fetch(syncApiBase+'/current',{method:'POST',headers:{'Content-Type':'application/json','X-Asdrick-Token':syncToken},body:JSON.stringify({cardId}),cache:'no-store'});if(!r.ok)throw new Error('sync');return true}catch{if(!silent)status.textContent='Carte armée localement ; synchronisation spectateur indisponible.';return false}}
  async function clearSharedCard(){if(!syncApiBase||!syncToken)return;try{await fetch(syncApiBase+'/current',{method:'DELETE',headers:{'X-Asdrick-Token':syncToken},cache:'no-store'})}catch{}}
  function startTravelOut(){if(!travelCard)return;travelCard.classList.remove('flight-out');void travelCard.offsetWidth;travelCard.classList.add('flight-out')}
  function startArrival(){if(!spectatorArrival)return;spectatorArrival.classList.remove('arriving');void spectatorArrival.offsetWidth;spectatorArrival.classList.add('arriving');clearTimeout(arrivalTimer);arrivalTimer=setTimeout(()=>spectatorArrival.classList.remove('arriving'),1250)}
  async function syncSpectator(){if(!syncApiBase||isMagicianDevice||document.visibilityState==='hidden')return;try{const r=await fetch(syncApiBase+'/current',{cache:'no-store'});if(!r.ok)return;const state=await r.json();if(!state.active||!faces[state.cardId]){if(remoteEventId!==null){remoteEventId=null;photo.src=backSrc}return}if(state.eventId===remoteEventId)return;remoteEventId=state.eventId;const cardId=state.cardId;await preloadFace(faces[cardId]);if(isMagicianDevice||remoteEventId!==state.eventId)return;const age=Date.now()-new Date(state.updatedAt).getTime();if(age<4000){photo.src=backSrc;startArrival();setTimeout(()=>{if(!isMagicianDevice&&remoteEventId===state.eventId)photo.src=faces[cardId]},850)}else photo.src=faces[cardId]}catch{}}
  function preloadFace(url){if(faceLoads.has(url))return faceLoads.get(url);const promise=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(url);img.onerror=()=>reject(new Error('Carte introuvable'));img.src=url});faceLoads.set(url,promise);return promise}
  const stage=document.querySelector('.hero');
  if(!dialog||!overlay||!stage)return;
  const lock=document.getElementById('regieLock');
  const controls=document.getElementById('regieControls');
  const form=document.getElementById('regiePinForm');
  const pin=document.getElementById('regiePin');
  const pinMessage=document.getElementById('regiePinMessage');
  const choice=document.getElementById('forcedCardChoice');
  const status=document.getElementById('regieStatus');
  const x=document.getElementById('forceX'),y=document.getElementById('forceY'),size=document.getElementById('forceSize'),angle=document.getElementById('forceAngle');
  const key='asdrick-force-position-v2';
  const ranks={as:'As',valet:'Valet',dame:'Dame',roi:'Roi'};
  const suits={pique:'pique',coeur:'c\u0153ur',carreau:'carreau',trefle:'tr\u00e8fle'};
  function parseCard(v){const [rank,suit]=v.split('_de_');return{rank,suit}}
  function order(v){const{rank,suit}=parseCard(v);return ['pique','coeur','carreau','trefle'].indexOf(suit)*13+['as','2','3','4','5','6','7','8','9','10','valet','dame','roi'].indexOf(rank)}
  Object.keys(faces).sort((a,b)=>order(a)-order(b)).forEach(v=>{const{rank,suit}=parseCard(v),o=document.createElement('option');o.value=v;o.textContent=(ranks[rank]||rank)+' de '+suits[suit];choice.append(o)});  const nfcSequence=['8_de_carreau','roi_de_pique','3_de_coeur','valet_de_trefle','10_de_carreau','2_de_trefle','as_de_coeur','6_de_pique','dame_de_carreau','9_de_trefle','4_de_pique','7_de_coeur','roi_de_carreau','5_de_trefle','2_de_coeur','10_de_pique','valet_de_carreau','3_de_trefle','as_de_pique','8_de_coeur','6_de_carreau','dame_de_trefle','4_de_coeur','9_de_pique','roi_de_coeur','7_de_trefle','2_de_carreau','valet_de_pique','5_de_coeur','as_de_trefle','10_de_trefle','3_de_pique','dame_de_coeur','8_de_trefle','6_de_coeur','4_de_carreau','9_de_coeur','roi_de_trefle','7_de_pique','5_de_carreau','valet_de_coeur','2_de_pique','as_de_carreau','10_de_coeur','3_de_carreau','dame_de_pique','8_de_pique','6_de_trefle','4_de_trefle','9_de_carreau','5_de_pique','7_de_carreau'];
  const sequenceKey='asdrick-nfc-sequence-index-v1',sequenceStatus=document.getElementById('nfcOrderStatus');
  function readSequenceIndex(){try{const n=Number(localStorage.getItem(sequenceKey));return Number.isInteger(n)&&n>=0&&n<nfcSequence.length?n:0}catch{return 0}}
  let sequenceIndex=readSequenceIndex();
  function cardLabel(id){const{rank,suit}=parseCard(id);return(ranks[rank]||rank)+' de '+suits[suit]}
  function updateSequenceStatus(){if(sequenceStatus)sequenceStatus.textContent='Prochaine carte NFC : '+String(sequenceIndex+1).padStart(2,'0')+' — '+cardLabel(nfcSequence[sequenceIndex])}
  function takeNextSequenceCard(silent=false){const n=sequenceIndex,id=nfcSequence[n];sequenceIndex=(n+1)%nfcSequence.length;try{localStorage.setItem(sequenceKey,String(sequenceIndex))}catch{}if(!silent)updateSequenceStatus();return{id,index:n}}
  function percent(v,fallback){if(!v)return fallback;if(v==='left'||v==='top')return 0;if(v==='center')return .5;if(v==='right'||v==='bottom')return 1;if(v.endsWith('%'))return parseFloat(v)/100;return fallback}
  function solve(points){
    const src=[[0,0],[100,0],[100,140],[0,140]],a=[],b=[];
    for(let i=0;i<4;i++){const [sx,sy]=src[i],[px,py]=points[i];a.push([sx,sy,1,0,0,0,-sx*px,-sy*px]);b.push(px);a.push([0,0,0,sx,sy,1,-sx*py,-sy*py]);b.push(py)}
    for(let c=0;c<8;c++){let p=c;for(let r=c+1;r<8;r++)if(Math.abs(a[r][c])>Math.abs(a[p][c]))p=r;[a[c],a[p]]=[a[p],a[c]];[b[c],b[p]]=[b[p],b[c]];const q=a[c][c];if(Math.abs(q)<1e-9)return null;for(let j=c;j<8;j++)a[c][j]/=q;b[c]/=q;for(let r=0;r<8;r++)if(r!==c){const f=a[r][c];for(let j=c;j<8;j++)a[r][j]-=f*a[c][j];b[r]-=f*b[c]}}
    return b;
  }
  function project(){
    if(!photo||!photo.complete||!photo.naturalWidth)return;
    const ir=photo.getBoundingClientRect(),hr=stage.getBoundingClientRect(),nw=photo.naturalWidth,nh=photo.naturalHeight;
    const scale=Math.max(ir.width/nw,ir.height/nh),dw=nw*scale,dh=nh*scale;
    const pos=getComputedStyle(photo).objectPosition.trim().split(/\s+/),px=percent(pos[0],.5),py=percent(pos[1]||pos[0],.5);
    const ox=(ir.width-dw)*px,oy=(ir.height-dh)*py;
    // Gabarit de la dame de coeur fourni par Asdrick : position en pourcentage,
    // carte 5:7 et rotation autour du coin superieur gauche.
    const leftPct=.8428,topPct=.6196,widthPct=.1488,cardRatio=5/7,baseAngle=26;
    const anchorX=ir.left-hr.left+ox+leftPct*nw*scale;
    const anchorY=ir.top-hr.top+oy+topPct*nh*scale;
    const cardW=widthPct*nw*scale*(Number(size.value)||100)/100;
    const cardH=cardW/cardRatio;
    const rad=(baseAngle+(Number(angle.value)||0))*Math.PI/180,c=Math.cos(rad),sn=Math.sin(rad);
    const dx=(Number(x.value)||0)*hr.width/100,dy=(Number(y.value)||0)*hr.height/100;
    const local=[[0,0],[100,0],[100,140],[0,140]];
    const adjusted=local.map(([u,v])=>{
      const lx=u*cardW/100,ly=v*cardH/140;
      return[anchorX+dx+lx*c-ly*sn,anchorY+dy+lx*sn+ly*c];
    });
    const minX=Math.min(...adjusted.map(p=>p[0])),minY=Math.min(...adjusted.map(p=>p[1]));
    const matrix=solve(adjusted.map(([px0,py0])=>[px0-minX,py0-minY]));if(!matrix)return;
    const transform='matrix3d('+[matrix[0],matrix[3],0,matrix[6],matrix[1],matrix[4],0,matrix[7],0,0,1,0,matrix[2],matrix[5],0,1].join(',')+')';
    [overlay,travelCard].filter(Boolean).forEach(el=>{el.style.left=minX+'px';el.style.top=minY+'px';el.style.width='100px';el.style.height='140px';el.style.transform=transform});
  }  try{const p=JSON.parse(localStorage.getItem(key)||'null')||{x:0,y:0,size:100,angle:0};x.value=p.x;y.value=p.y;size.value=p.size;angle.value=p.angle}catch{}
  function savePosition(){project();try{localStorage.setItem(key,JSON.stringify({x:+x.value,y:+y.value,size:+size.value,angle:+angle.value}))}catch{}}
  [x,y,size,angle].forEach(input=>input.addEventListener('input',savePosition));
  function openRegie(){if(dialog.open)return;pin.value='';pinMessage.textContent='';lock.hidden=false;controls.hidden=true;dialog.showModal();setTimeout(()=>pin.focus(),80)}
  document.querySelectorAll('[data-magic-trigger]').forEach(trigger=>trigger.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openRegie()}));
  form.addEventListener('submit',e=>{e.preventDefault();if(pin.value==='1006'){lock.hidden=true;controls.hidden=false;pinMessage.textContent='';status.textContent=Object.keys(faces).length===52?'':'Faces de cartes indisponibles.';if(!choice.value)choice.selectedIndex=0;project()}else{pinMessage.textContent='Code incorrect.';pin.select()}});
  function armCard(cardId,closeAfter,silent=false){const face=faces[cardId];if(!face){status.textContent='Image manquante pour '+cardLabel(cardId)+'.';return false}activeFace=face;photo.src=backSrc;overlay.classList.remove('is-visible');overlay.classList.add('armed');preloadFace(face).catch(()=>{});publishSharedCard(cardId,silent);if(!silent)status.textContent='Carte cachée et armée : '+cardLabel(cardId)+'. Glisse pour la révéler.';project();if(closeAfter)dialog.close();return true}
  updateSequenceStatus();
  document.getElementById('armForcedCard').addEventListener('click',()=>armCard(choice.value,true));
  document.getElementById('hideForcedCard').addEventListener('click',()=>{photo.src=backSrc;activeFace=null;clearSharedCard();overlay.classList.remove('armed','is-visible');status.textContent='Carte cachée et désarmée. Rouvre la régie pour recommencer.';dialog.close()});  document.getElementById('resetNfcOrder').addEventListener('click',()=>{sequenceIndex=0;try{localStorage.setItem(sequenceKey,'0')}catch{}updateSequenceStatus();status.textContent='Ordre NFC remis à la carte 01.'});
  function handleNfcScan(){
    const nfcUrl=new URL(window.location.href);
    const queryTrigger=nfcUrl.searchParams.get('nfc')==='next';
    const hashTrigger=nfcUrl.hash==='#nfc-next';
    if(!queryTrigger&&!hashTrigger)return;
    if(queryTrigger){
      syncToken=nfcUrl.searchParams.get('key')||syncToken;
      try{if(syncToken)sessionStorage.setItem('asdrick-sync-token',syncToken);localStorage.setItem('asdrick-magician-device','1')}catch{}
      nfcUrl.searchParams.delete('nfc');nfcUrl.searchParams.delete('key');
      history.replaceState(null,'',nfcUrl.pathname+nfcUrl.search+nfcUrl.hash);
    }else{
      syncToken=nfcUrl.searchParams.get('key')||syncToken;
      try{if(syncToken)sessionStorage.setItem('asdrick-sync-token',syncToken);localStorage.setItem('asdrick-magician-device','1')}catch{}
      nfcUrl.searchParams.delete('key');
      history.replaceState(null,'',nfcUrl.pathname+nfcUrl.search);
    }
    isMagicianDevice=true;
    const next=takeNextSequenceCard(true);choice.value=next.id;
    armCard(next.id,false,true);
  }
  handleNfcScan();
  window.addEventListener('hashchange',handleNfcScan,{passive:true});  let swipeStart=null;
  overlay.addEventListener('pointerdown',e=>{if(busy||(!overlay.classList.contains('armed')&&!overlay.classList.contains('is-visible')))return;e.preventDefault();e.stopPropagation();swipeStart={x:e.clientX,y:e.clientY,id:e.pointerId};try{overlay.setPointerCapture(e.pointerId)}catch{}});
  overlay.addEventListener('pointerup',async e=>{if(!swipeStart)return;const start=swipeStart;swipeStart=null;if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<28||busy)return;if(overlay.classList.contains('is-visible')){photo.src=backSrc;activeFace=null;clearSharedCard();overlay.classList.remove('is-visible','armed');status.textContent='Carte cachée et désarmée. Pour recommencer, retourne dans la régie magicien.'}else{busy=true;try{await preloadFace(activeFace);if(!overlay.classList.contains('armed'))return;photo.src=activeFace;overlay.classList.remove('armed');overlay.classList.add('is-visible');status.textContent='Carte révélée. Glisse encore une fois pour la cacher et la désarmer.'}catch{status.textContent='Impossible de charger cette image. Vérifie le dossier images/cartes.'}finally{busy=false}}if(navigator.vibrate)navigator.vibrate(25)});
  overlay.addEventListener('pointercancel',()=>{swipeStart=null});
  if(syncApiBase&&!isMagicianDevice){syncSpectator();setInterval(syncSpectator,700);document.addEventListener('visibilitychange',syncSpectator)}
  if(photo){photo.addEventListener('load',project);window.addEventListener('resize',project);window.addEventListener('orientationchange',project);if(photo.complete)project()}
})();

// ASDRICK PWA: installation et cache de l'application.
(() => {
  const standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const ios = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  let deferredPrompt = null;
  let installButton = null;

  function addInstallButton() {
    if (standalone || installButton || !document.body) return;
    installButton = document.createElement('button');
    installButton.type = 'button';
    installButton.textContent = 'Installer ASDRICK';
    installButton.setAttribute('aria-label', 'Installer le site officiel ASDRICK comme application');
    installButton.style.cssText = 'position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:99999;padding:12px 16px;border:1px solid #d5b474;border-radius:8px;background:#78131c;color:#fff4dc;font:600 14px system-ui;box-shadow:0 6px 24px #0009;cursor:pointer';
    installButton.addEventListener('click', async () => {
      if (!deferredPrompt) {
        if (ios) window.alert('Dans Safari, touche Partager, puis « Sur l’ecran d’accueil ».');
        return;
      }
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installButton?.remove();
      installButton = null;
    });
    document.body.appendChild(installButton);
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredPrompt = event;
    addInstallButton();
  });
  window.addEventListener('appinstalled', () => {
    installButton?.remove();
    installButton = null;
    deferredPrompt = null;
  });
  if (ios && !standalone) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addInstallButton, { once: true });
    else addInstallButton();
  }
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {}), { once: true });
  }
})();