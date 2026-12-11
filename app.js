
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

/* Régie de forçage, ouverte par le pique du logo. */
(function(){
  const faces=window.ASDRICK_CARD_FACES||{};
  const dialog=document.getElementById('magicianRegie');
  const overlay=document.getElementById('forcedCardOverlay');
  if(!dialog||!overlay||!Object.keys(faces).length)return;
  const lock=document.getElementById('regieLock');
  const controls=document.getElementById('regieControls');
  const form=document.getElementById('regiePinForm');
  const pin=document.getElementById('regiePin');
  const pinMessage=document.getElementById('regiePinMessage');
  const choice=document.getElementById('forcedCardChoice');
  const status=document.getElementById('regieStatus');
  const x=document.getElementById('forceX'),y=document.getElementById('forceY'),size=document.getElementById('forceSize'),angle=document.getElementById('forceAngle');
  const key='asdrick-force-position-v1';
  const ranks={A:'As',J:'Valet',Q:'Dame',K:'Roi'};
  const suits={'♠':'pique','♥':'cœur','♦':'carreau','♣':'trèfle'};
  function parseCard(v){const suit=v.slice(-1),rank=v.slice(0,-1);return{rank,suit}}
  function order(v){const {rank,suit}=parseCard(v);const r=['A','2','3','4','5','6','7','8','9','10','J','Q','K'].indexOf(rank);const s=['♠','♥','♦','♣'].indexOf(suit);return s*13+r}
  Object.keys(faces).sort((a,b)=>order(a)-order(b)).forEach(v=>{const{rank,suit}=parseCard(v),o=document.createElement('option');o.value=v;o.textContent=(ranks[rank]||rank)+' de '+suits[suit];choice.append(o)});
  function positionDefaults(){return matchMedia('(max-width:720px)').matches?{x:42,y:50,size:68,angle:-8}:{x:16,y:50,size:86,angle:-8}}
  function applyPosition(){overlay.style.left=x.value+'%';overlay.style.top=y.value+'%';overlay.style.width=size.value+'px';overlay.style.transform='translate(-50%,-50%) rotate('+angle.value+'deg)'}
  try{const saved=JSON.parse(localStorage.getItem(key)||'null'),p=saved||positionDefaults();x.value=p.x;y.value=p.y;size.value=p.size;angle.value=p.angle}catch{const p=positionDefaults();x.value=p.x;y.value=p.y;size.value=p.size;angle.value=p.angle}
  [x,y,size,angle].forEach(input=>input.addEventListener('input',()=>{applyPosition();try{localStorage.setItem(key,JSON.stringify({x:+x.value,y:+y.value,size:+size.value,angle:+angle.value}))}catch{}}));
  applyPosition();
  function showRegie(){pin.value='';pinMessage.textContent='';lock.hidden=false;controls.hidden=true;dialog.showModal();setTimeout(()=>pin.focus(),80)}
  document.querySelectorAll('[data-magic-trigger]').forEach(trigger=>{
    trigger.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();showRegie()});
    trigger.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();showRegie()}});
  });
  form.addEventListener('submit',e=>{e.preventDefault();if(pin.value==='1006'){lock.hidden=true;controls.hidden=false;pinMessage.textContent='';status.textContent='';if(!choice.value)choice.selectedIndex=0}else{pinMessage.textContent='Code incorrect.';pin.select()}});
  document.getElementById('armForcedCard').addEventListener('click',()=>{const face=faces[choice.value];if(!face){status.textContent='Choisis une carte.';return}overlay.src=face;overlay.classList.add('is-visible');status.textContent='Carte prête.';dialog.close()});
  document.getElementById('hideForcedCard').addEventListener('click',()=>{overlay.removeAttribute('src');overlay.classList.remove('is-visible');status.textContent='La carte reste au dos.';dialog.close()});
})();
