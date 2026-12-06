/* SDS Blind Test — client for the Supabase RPCs in sql/schema.sql */
import { parseSupabaseConfig } from './src/config-parser.js';
const $ = (s, root=document) => root.querySelector(s);
const app = $('#app');
const state = { client:null, room:null, players:[], queue:[], settings:null, role:null, player:null, hostSecret:null, refereeToken:null, subscription:null, tick:null };
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let embeddedConfig=window.SDS_CONFIG||{};
function config(){return {url:embeddedConfig.supabaseUrl||'',key:embeddedConfig.supabaseAnonKey||''}}
async function loadEmbeddedConfig(){try{const response=await fetch(new URL('./config.js',import.meta.url),{cache:'no-store'});if(response.ok)embeddedConfig=parseSupabaseConfig(await response.text())}catch(e){console.warn('Configuration Supabase absente; elle peut être ajoutée dans Réglages.',e)}}
function configured(){const c=config();return Boolean(c.url&&c.key&&window.supabase)}
function client(){if(!configured())throw Error('Configuration manquante. Recharge la page après publication.');if(!state.client){const c=config();state.client=window.supabase.createClient(c.url,c.key,{auth:{persistSession:false}})}return state.client}
function toast(m,error=false){const n=document.createElement('div');n.className='toast'+(error?' error':'');n.textContent=m;document.body.append(n);setTimeout(()=>n.remove(),3300)}
function pinGate(title,proceed){shell(`<div style="max-width:420px;margin:70px auto"><h1 style="font-size:34px">${esc(title)}</h1><section class="card"><div class="field"><label>Code PIN</label><input id="accessPin" type="password" inputmode="numeric" maxlength="4"></div><button class="button full" id="unlock">Continuer</button></section></div>`);const unlock=()=>{const pin=$('#accessPin').value;if(pin==='1973'){state.adminPin=pin;proceed()}else toast('Code PIN incorrect.',true)};$('#unlock').onclick=unlock;$('#accessPin').onkeydown=e=>{if(e.key==='Enter')unlock()};$('#accessPin').focus()}
function shell(content){const brand=state.role==='player'?`<div class="brand"><img class="brandmark" src="${location.origin+siteBasePath()}assets/sds-buzzer-logo.svg" alt=""><span>Blind Test</span></div>`:`<a class="brand" href="${location.origin+siteBasePath()}" aria-label="Retour à l’accueil"><img class="brandmark" src="${location.origin+siteBasePath()}assets/sds-buzzer-logo.svg" alt=""><span>Blind Test</span></a>`;app.innerHTML=`<div class="app-shell"><header class="topbar">${brand}${state.role&&state.role!=='player'?`<a class="button secondary small home-link" href="${location.origin+siteBasePath()}">Accueil</a>`:''}</header>${content}</div>`}
function siteBasePath(){return location.pathname.replace(/(?:joueur|arbitre|animation|administrateur)\/?$/,'').replace(/(?<!\/)$/, '/')}
function roleHref(role){return location.origin+siteBasePath()+role+'/'}
function home(){state.role=null;shell(`<h1>Blind Test</h1><div class="grid cards role-grid"><a class="button role-link" href="${roleHref('animation')}">Animation / arbitre</a><a class="button secondary role-link" href="${roleHref('joueur')}">Joueur</a><a class="button secondary role-link" href="${roleHref('administrateur')}">Réglages</a></div>`);}
async function adminPage(){
  state.role='admin';
  let settings;
  try{settings=await rpc('sds_get_defaults')}catch(e){shell(`<section class="card"><h1>Réglages indisponibles</h1><p class="muted">${esc(e.message||'Vérifie la connexion Supabase.')}</p></section>`);return}
  shell(`<div class="screen-header"><div><h1 style="font-size:40px">Réglages</h1></div></div><section class="card" style="max-width:720px"><div class="field"><label>Mode</label><select id="mode"><option value="individual" ${settings.mode==='individual'?'selected':''}>Individuel</option><option value="teams" ${settings.mode==='teams'?'selected':''}>Équipes</option></select></div><div class="field"><label>Temps de réponse (secondes)</label><input id="answerSeconds" type="number" min="1" max="30" step="1" value="${Number(settings.answer_seconds)||20}"></div><div class="field"><label>Temps de pénalité après « Chanson suivante » (secondes)</label><input id="penaltySeconds" type="number" min="1" max="60" step="1" value="${Number(settings.penalty_seconds)||10}"></div><div class="field penalty-setting"><label><input id="wrongAnswerPenaltyEnabled" type="checkbox" ${settings.wrong_answer_penalty_enabled?'checked':''}> Retirer des points si la réponse est fausse</label></div><div class="field"><label>Points retirés par mauvaise réponse</label><input id="wrongAnswerPenalty" type="number" min="0.01" max="10" step="0.1" value="${Number(settings.wrong_answer_penalty)||0.5}"></div><div class="field"><label>Noms des équipes (séparés par une virgule)</label><input id="teams" value="${esc((settings.teams||[]).join(', '))}"></div><button class="button full" id="saveGameSettings">Enregistrer</button></section>`);
  $('#saveGameSettings').onclick=async()=>{try{const values=roomSettings();if(values.mode==='teams'&&values.teams.length<2)throw Error('Indique au moins deux équipes.');await rpc('sds_save_defaults',{p_pin:state.adminPin,p_settings:values});toast('Réglages enregistrés.')}catch(e){toast(e.message||'Enregistrement impossible.',true)}}
}
async function animationPage(){pinGate('Animation / arbitre',async()=>{unlockAudio();try{const active=await rpc('sds_current_room',{p_pin:state.adminPin});if(active?.code){await connectReferee(state.adminPin);return}const settings=await rpc('sds_get_defaults');await createRoom(settings)}catch(e){toast(e.message||'Impossible d’ouvrir le jeu.',true)}})}

async function rpc(name,args){const {data,error}=await client().rpc(name,args);if(error)throw error;return data}
function roomSettings(){return {mode:$('#mode').value,answer_seconds:Number($('#answerSeconds').value),penalty_seconds:Number($('#penaltySeconds').value),wrong_answer_penalty_enabled:$('#wrongAnswerPenaltyEnabled').checked,wrong_answer_penalty:Number($('#wrongAnswerPenalty').value),teams:$('#mode').value==='teams'?$('#teams').value.split(',').map(s=>s.trim()).filter(Boolean):[]}}
async function createRoom(settings=null){try{settings=settings||await rpc('sds_get_defaults');settings={mode:settings.mode||'individual',answer_seconds:Number(settings.answer_seconds)||20,penalty_seconds:Number(settings.penalty_seconds)||10,wrong_answer_penalty_enabled:Boolean(settings.wrong_answer_penalty_enabled),wrong_answer_penalty:Number(settings.wrong_answer_penalty)||0.5,teams:settings.teams||[]};state.settings=settings;state.hostSecret=crypto.randomUUID()+crypto.randomUUID();state.refereeToken=state.adminPin||'1973';const room=await rpc('sds_create_room',{p_host_token:state.hostSecret,p_referee_token:state.refereeToken,p_settings:settings});state.room=room;state.role='ref';history.replaceState({},'',`${roleHref('animation')}?code=${room.code}`);await subscribe();refereeView()}catch(e){const active=await rpc('sds_current_room',{p_pin:state.adminPin||'1973'}).catch(()=>null);if(active?.code){await connectReferee(state.adminPin||'1973');return}toast(e.message||'Impossible d’ouvrir le jeu.',true)}}
function joinForm(initialCode=''){
  state.role='player';
  shell(`<div style="max-width:500px;margin:55px auto"><h1 style="font-size:38px">Joueur</h1><section class="card">${initialCode?`<input id="joinCode" type="hidden" value="${esc(initialCode)}">`:`<div class="field"><label>Code du jeu</label><input id="joinCode" maxlength="6" placeholder="ABC123" autocomplete="off"></div>`}<div class="field"><label>Ton pseudo</label><input id="nickname" maxlength="24" placeholder="Ex. Camille" autocomplete="nickname"></div><div class="field hidden" id="teamChoice"><label>Équipe</label><select id="team"></select></div><button class="button full" id="joinAction">Rejoindre</button></section></div>`);
  $('#joinAction').onclick=async()=>{
    try{
      const code=$('#joinCode').value.trim().toUpperCase(),name=$('#nickname').value.trim();
      if(!code||!name)throw Error('Indique le code et ton pseudo.');
      const found=await rpc('sds_get_room',{p_code:code});
      if(!found)throw Error('Jeu introuvable.');
      if(found.settings.mode==='teams'&&$('#teamChoice').classList.contains('hidden')){$('#teamChoice').classList.remove('hidden');$('#team').innerHTML=found.settings.teams.map(t=>`<option>${esc(t)}</option>`).join('');toast('Choisis ton équipe, puis appuie encore une fois.');return}
      const resumeToken=localStorage.getItem(`sds_player_${code}`)||null;
      if(!resumeToken){const live=await rpc('sds_get_state',{p_code:code});if((live?.players||[]).some(player=>player.nickname.trim().toLowerCase()===name.toLowerCase()))throw Error('Ce pseudo est déjà utilisé. Choisis-en un autre.')}
      const res=await rpc('sds_join_room',{p_code:code,p_nickname:name,p_team:$('#team').value||null,p_resume_token:resumeToken});
      localStorage.setItem(`sds_player_${code}`,res.player_token);
      state.room={code,...found};state.player={id:res.player_id,token:res.player_token,nickname:res.nickname,team:res.team};state.role='player';
      history.replaceState({},'',`${roleHref('joueur')}?code=${code}`);await subscribe();playerView();
    }catch(e){toast(e.message||'Connexion impossible.',true)}
  };
}
let refreshRequested=0;
let refreshApplied=0;
let deadlineAt=0;
let cooldownAt=0;
let buzzPending=false;

function remainingSeconds(){
  return Math.max(0,Math.ceil((deadlineAt-performance.now())/1000));
}

function updateCountdown(){
  const room=state.room;
  if(!room)return;
  const seconds=remainingSeconds();
  const answering=room.phase==='answering';
  const cooldownSeconds=Math.max(0,Math.ceil((cooldownAt-performance.now())/1000));
  const starting=room.phase==='playing'&&seconds>0;
  const timer=$('#roundCountdown');
  if(timer){
    timer.hidden=!answering&&!starting;
    const label=answering&&!seconds?'Temps écoulé':seconds+' s';
    if(timer.textContent!==label)timer.textContent=label;
  }
  const next=$('#refNext');
  if(next)next.disabled=seconds>0&&(answering||starting);
  const buzzer=$('#buzz');
  if(!buzzer)return;

  const open=room.phase==='playing'&&!starting&&!room.active_player_id&&!(room.artist_found&&room.title_found)&&cooldownSeconds===0;
  const hasTurn=room.phase==='answering'&&room.active_player_id===state.player?.id&&seconds>0;
  const color=hasTurn||buzzPending?'buzzer--active':open?'buzzer--available':'buzzer--inactive';
  buzzer.disabled=!open||buzzPending;
  buzzer.classList.remove('buzzer--available','buzzer--active','buzzer--inactive');
  buzzer.classList.add(color);
  const label=answering&&hasTurn||starting?seconds+' s':cooldownSeconds>0?cooldownSeconds+' s':open?'':'En attente';
  if(buzzer.textContent!==label)buzzer.textContent=label;
  buzzer.setAttribute('aria-label',open?'Appuyer pour répondre':
    starting?'Déblocage dans '+label:hasTurn?'Temps restant : '+label:cooldownSeconds?'Buzzer bloqué '+label:'Buzzer verrouillé');
}

async function refresh(){
  if(!state.room)return;
  const code=state.room.code;
  const request=++refreshRequested;
  const sentAt=performance.now();
  try{
    const d=await rpc('sds_get_state',{p_code:code});
    if(state.room?.code!==code||request<refreshApplied)return;
    refreshApplied=request;
    if(!d){await disconnectGame();return}
    const wasPlaying=state.room.phase==='playing';
    const receivedAt=performance.now();
    deadlineAt=(sentAt+receivedAt)/2+(d.room.answer_remaining_ms??0);
    const self=d.players?.find(player=>player.id===state.player?.id);
    cooldownAt=(sentAt+receivedAt)/2+(self?.buzz_blocked_ms??0);
    state.room={...state.room,...d.room};
    state.players=d.players||[];
    state.queue=d.queue||[];
    if(state.role==='ref'&&wasPlaying&&state.room.phase==='answering')buzzSound();
    renderCurrent();
    updateCountdown();
  }catch(e){console.warn(e)}
}

async function subscribe(){
  if(state.subscription)await client().removeChannel(state.subscription);
  const filter='code=eq.'+state.room.code;
  const roomFilter='room_code=eq.'+state.room.code;
  state.subscription=client().channel('sds-'+state.room.code)
    .on('postgres_changes',{event:'*',schema:'public',table:'sds_rooms',filter},refresh)
    .on('postgres_changes',{event:'*',schema:'public',table:'sds_players',filter:roomFilter},refresh)
    .on('postgres_changes',{event:'*',schema:'public',table:'sds_buzzes',filter:roomFilter},refresh)
    .subscribe();
  await refresh();
  clearInterval(state.tick);
  if(!state.room)return;
  let lastPoll=performance.now();
  state.tick=setInterval(()=>{
    updateCountdown();
    const interval=state.room?.phase==='answering'||remainingSeconds()>0||Math.ceil((cooldownAt-performance.now())/1000)>0?1000:2500;
    if(performance.now()-lastPoll>=interval){
      lastPoll=performance.now();
      void refresh();
    }
  },100);
}
async function disconnectGame(showEnded=true){if(!state.room)return;const code=state.room.code,wasPlayer=state.role==='player';clearInterval(state.tick);state.tick=null;if(state.subscription){await client().removeChannel(state.subscription).catch(()=>{});state.subscription=null}try{for(const prefix of ['sds_player_','sds_ref_','sds_host_'])localStorage.removeItem(prefix+code)}catch{}state.room=null;state.players=[];state.queue=[];state.player=null;state.hostSecret=null;state.refereeToken=null;state.role=showEnded&&wasPlayer?'player':null;history.replaceState({},'',roleHref('animation'));if(showEnded)shell(`<section class="card" style="max-width:560px;margin:55px auto;text-align:center"><h1>Partie terminée</h1></section>`)}
function renderCurrent(){if(state.role==='ref')refereeView();if(state.role==='player')playerView()}
async function hostAction(action,payload={}){return rpc('sds_host_action',{p_code:state.room.code,p_host_token:state.role==='ref'||state.role==='screen'?state.refereeToken:state.hostSecret,p_action:action,p_payload:payload})}
function board(){const standings=state.players.reduce((a,p)=>{const key=state.room?.settings?.mode==='teams'?(p.team||'Sans équipe'):p.nickname;(a[key]??={name:key,score:0,count:0}).score+=p.score||0;a[key].count++;return a},{});return Object.values(standings).sort((a,b)=>b.score-a.score)}
function formatScore(value){return new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(Number(value)||0)}
function playerRank(player){const key=state.room?.settings?.mode==='teams'?(player.team||'Sans équipe'):player.nickname;return board().findIndex(entry=>entry.name===key)+1}
function scoresTable(limit=99){return board().slice(0,limit).map((p,i)=>`<tr><td><span class="rank">${String(i+1).padStart(2,'0')}</span>${esc(p.name)}</td><td>${formatScore(p.score)}</td></tr>`).join('')||'<tr><td class="muted" colspan="2">En attente des joueurs…</td></tr>'}
function roomUrl(){return `${roleHref('joueur')}?code=${encodeURIComponent(state.room.code)}`}
function qrMarkup(){return `<canvas class="qr" id="qr"></canvas>`}
function showQrFallback(canvas){const box=document.createElement('div');box.className='qr qr-fallback';box.textContent='QR indisponible';canvas.replaceWith(box)}
function makeQR(){const canvas=$('#qr');if(!canvas||typeof qrcode!=='function'){if(canvas)showQrFallback(canvas);return}try{const qr=qrcode(0,'M');qr.addData(roomUrl(),'Byte');qr.make();const count=qr.getModuleCount(),size=200,scale=Math.floor(size/(count+8)),offset=Math.floor((size-count*scale)/2),ctx=canvas.getContext('2d');canvas.width=size;canvas.height=size;ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.fillStyle='#111216';for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(qr.isDark(row,col))ctx.fillRect(offset+col*scale,offset+row*scale,scale,scale)}catch(e){showQrFallback(canvas)}}
async function nextRound(){try{await hostAction('next_round');await refresh()}catch(e){toast(e.message,true)}}
function animationBuzzer(active){
  const name=active?.nickname||'';
  const size=active?Math.max(12,Math.min(32,Math.floor(300/Math.max(1,name.length)))):24;
  return `<div class="animation-buzzer ${active?'is-active':''}" aria-live="polite" aria-label="${active?`Buzz de ${esc(name)}`:'Buzzer ouvert'}"><div class="animation-buzzer-face"><span style="font-size:${size}px">${active?esc(name):'BUZZER'}</span></div></div>`;
}
function refereeView(){
  if(!state.room)return;
  const phase=state.room.phase||'lobby';
  const active=state.players.find(p=>p.id===state.room.active_player_id);
  const room=state.room;
  const artistFound=Boolean(room.artist_found),titleFound=Boolean(room.title_found),judged=phase==='judged';
  const header=`<div class="screen-header"><h1 style="font-size:34px">Animation / arbitre</h1><span class="badge">${state.players.length} joueur${state.players.length===1?'':'s'}</span></div>`;
  let body='';
  if(phase==='finished'){
    body=`<section class="card">${finalBoard()}</section>`;
  }else if(phase==='lobby'){
    body=`<div class="two"><section class="card lobby-card">${qrMarkup()}<p>Scannez pour rejoindre</p></section><section class="card lobby-launch"><div class="phone-score">${state.players.length}</div><p>joueur${state.players.length===1?'':'s'}</p><button class="button full" id="startGame" ${state.players.length?'':'disabled'}>Lancer le jeu</button></section></div>`;
  }else{
    let answerControls='';
    if(active)answerControls=`<h2 class="answer-player">${esc(active.nickname)}</h2><div class="row score-controls"><button class="button" data-award="artist" ${artistFound?'disabled':''}>Artiste +1</button><button class="button" data-award="title" ${titleFound?'disabled':''}>Titre +1</button><button class="button" data-award="both" ${artistFound||titleFound?'disabled':''}>Les deux +3</button><button class="button secondary" data-award="none">${room.settings.wrong_answer_penalty_enabled?`Pas de réponse (−${formatScore(room.settings.wrong_answer_penalty)})`:'Pas de réponse'}</button></div>`;
    let releaseControls='';
    if(judged)releaseControls=`<div class="row release-controls"><button class="button" id="continueSong" ${artistFound&&titleFound?'disabled':''}>On continue la chanson</button><button class="button secondary" id="refNext" ${remainingSeconds()>0?'disabled':''}>Chanson suivante</button><button class="button secondary small" id="undoRefAnswer">Corriger</button></div>`;
    else if(phase==='playing'||phase==='answering')releaseControls=`<div class="row release-controls"><button class="button secondary" id="refNext" ${remainingSeconds()>0?'disabled':''}>Chanson suivante</button></div>`;
    body=`<div class="two"><section class="card main-game-card"><div class="timer round-countdown" id="roundCountdown" role="timer" aria-live="off" hidden></div>${answerControls}${releaseControls}</section><section class="card referee-side">${animationBuzzer(active)}<div class="divider"></div><h2>Classement</h2><table class="table"><tbody>${scoresTable()}</tbody></table></section></div>`;
  }
  shell(header+body);
  if(phase==='lobby')makeQR();
  updateCountdown();
  const endButton=document.createElement('button');
  endButton.id='endGame';endButton.className='button danger';endButton.style.marginTop='16px';endButton.textContent='Fin de partie';
  $('.app-shell').append(endButton);
  endButton.onclick=async()=>{
    if(!window.confirm('Terminer la partie, effacer ses données et déconnecter tout le monde ?'))return;
    try{
      clearInterval(state.tick);state.tick=null;
      if(state.subscription){await client().removeChannel(state.subscription).catch(()=>{});state.subscription=null}
      await rpc('sds_referee_end',{p_code:room.code,p_pin:state.refereeToken});
      const settings=await rpc('sds_get_defaults');
      await disconnectGame(false);
      await createRoom(settings);
      toast('Partie terminée');
    }catch(e){
      if(state.room&&!state.subscription)await subscribe().catch(()=>{});
      toast(e.message||'Impossible de terminer la partie.',true);
    }
  };
  $('#startGame')?.addEventListener('click',async()=>{try{await rpc('sds_referee_start',{p_code:room.code,p_pin:state.refereeToken});await nextRound()}catch(e){toast(e.message,true)}});
  document.querySelectorAll('[data-award]').forEach(button=>button.addEventListener('click',async()=>{const choice=button.dataset.award;try{await hostAction('answer',{player_id:room.active_player_id,artist_correct:choice==='artist'||choice==='both',title_correct:choice==='title'||choice==='both'});await refresh()}catch(e){toast(e.message,true)}}));
  $('#continueSong')?.addEventListener('click',async()=>{try{await hostAction('continue_round');await refresh()}catch(e){toast(e.message,true)}});
  $('#refNext')?.addEventListener('click',async()=>{try{await nextRound()}catch(e){toast(e.message,true)}});
  $('#undoRefAnswer')?.addEventListener('click',()=>hostAction('undo_last_answer').catch(e=>toast(e.message,true)));
}
async function connectReferee(pin){state.role='ref';state.refereeToken=pin;const active=await rpc('sds_current_room',{p_pin:pin});if(!active?.code){const settings=await rpc('sds_get_defaults');await createRoom(settings);return}const code=active.code,found=await rpc('sds_get_room',{p_code:code});if(!found)throw Error('Jeu introuvable.');state.room={code,...found};history.replaceState({},'',`${roleHref('animation')}?code=${code}`);await subscribe()}
function finalBoard(){const list=board(),places=[list[1],list[0],list[2]];return `<div class="podium">${places.map((p,i)=>`<div class="podium-place ${i===1?'first':''}"><div class="confetti">${i===1?'🏆':i===0?'🥈':'🥉'}</div><div class="podium-num">${i===1?'1':i===0?'2':'3'}</div><strong>${esc(p?.name||'—')}</strong><div class="muted">${formatScore(p?.score||0)} points</div></div>`).join('')}</div><div style="max-width:650px;margin:auto"><table class="table"><thead><tr><th>Classement</th><th>Points</th></tr></thead><tbody>${list.map((p,i)=>`<tr><td><span class="rank">${String(i+1).padStart(2,'0')}</span>${esc(p.name)}</td><td>${formatScore(p.score)}</td></tr>`).join('')}</tbody></table></div>`}
let audioContext;
function unlockAudio(){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  try{
    audioContext??=new Audio();
    if(audioContext.state!=='running')void audioContext.resume().catch(()=>{});
  }catch{}
}

function buzzSound(){
  unlockAudio();
  if(!audioContext)return;
  try{
    const ctx=audioContext;
    const oscillator=ctx.createOscillator();
    const gain=ctx.createGain();
    const start=ctx.currentTime;
    oscillator.type='triangle';
    oscillator.frequency.setValueAtTime(660,start);
    oscillator.frequency.setValueAtTime(880,start+.09);
    gain.gain.setValueAtTime(.001,start);
    gain.gain.exponentialRampToValueAtTime(.45,start+.014);
    gain.gain.exponentialRampToValueAtTime(.001,start+.28);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start+.28);
  }catch{}
}

function playerView(){
  if(!state.room||!state.player)return;
  const me=state.players.find(p=>p.id===state.player.id)||state.player;
  const phase=state.room.phase;
  const standing=playerRank(me);
  const rankLabel=standing===1?'1er':standing?`${standing}e`:'—';
  const podium=`<div class="player-podium"><div class="eyebrow">Les 3 premiers</div><table class="table"><tbody>${scoresTable(3)}</tbody></table></div>`;
  shell(`<div class="screen-header"><div><div class="eyebrow">${esc(me.team||'Joueur')}</div><h1 style="font-size:38px">${esc(me.nickname)}</h1></div><div class="player-stats"><div class="player-stat"><div class="eyebrow">Score</div><div class="phone-score">${formatScore(me.score)}<span style="font-size:15px;color:var(--muted)"> pts</span></div></div><div class="player-stat"><div class="eyebrow">Classement</div><div class="player-rank">${rankLabel}</div></div></div></div><section class="card" style="text-align:center">${phase==='finished'?`<div class="eyebrow">Partie terminée</div>`:phase==='lobby'?'':`<div class="buzzer-wrap"><button id="buzz" class="buzzer buzzer--inactive" aria-label="Buzzer verrouillé" disabled></button></div>`}<div class="divider"></div>${podium}</section>`);
  updateCountdown();
  $('#buzz')?.addEventListener('click',async()=>{
    buzzSound();
    buzzPending=true;
    updateCountdown();
    try{
      const result=await rpc('sds_buzz',{p_code:state.room.code,p_player_token:state.player.token});
      if(!result?.accepted)toast('Buzzer déjà pris.');
    }catch(e){
      toast(e.message||'Buzzer refusé.',true);
    }finally{
      await refresh();
      buzzPending=false;
      updateCountdown();
    }
  });
}
async function boot(){
  const q=new URLSearchParams(location.search),pathRole=location.pathname.split('/').filter(Boolean).at(-1),roleMap={joueur:'player',arbitre:'ref',animation:'ref',administrateur:'admin'},role=roleMap[pathRole]||q.get('role'),code=(q.get('code')||'').toUpperCase();
  if(pathRole==='arbitre'){history.replaceState({},'',roleHref('animation'));await animationPage();return}
  if(role==='player'){
    if(code&&configured()){
      try{const playerToken=localStorage.getItem(`sds_player_${code}`);if(playerToken){const found=await rpc('sds_get_room',{p_code:code});if(!found)throw Error('Salle introuvable.');state.room={code,...found};state.role='player';const me=await rpc('sds_resume_player',{p_code:code,p_player_token:playerToken});state.player={id:me.player_id,token:playerToken,nickname:me.nickname,team:me.team};await subscribe();return}}
      catch(e){toast(e.message||'Reconnexion impossible.',true)}
    }
    joinForm(code);return;
  }
  if(role==='admin'){pinGate('Administrateur · réglages',adminPage);return}
  if(role==='screen'||role==='ref'){
    if(!configured()){toast('Connexion indisponible.',true);return}
    animationPage();return;
  }
  home();
}
await loadEmbeddedConfig();
boot();
