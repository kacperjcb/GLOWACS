'use strict';
// The official auth client retains the session locally only when requested.
if(location.hash?.includes('access_token='))history.replaceState(null,'',location.pathname);
const cfg=window.GLOWACS_CONFIG||{}, base=(cfg.url||'').trim().replace(/\/$/,'');
const ready=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)&&/^sb_publishable_[a-zA-Z0-9_-]+$/.test(cfg.key);
let account=null,team=[],roles=[],filterPerson='',filterDate='',filterStatus='',searchWorkout='',pageLimit=30;
let dirty=false,blocked=false,pushing=null,queued,notice='',loginBusy=false;
const blank=()=>normalize({plans:[],history:[],exercises:[]});
const pendingKey=a=>'glowacs-pending-'+base+'-'+a.id;
const authStorageKey='glowacs-auth-v1-'+base;
const memoryAuth=new Map();
let rememberAuth=false,restoringAccount=false,authClient=null,authView='login';
try{rememberAuth=!!localStorage.getItem(authStorageKey)}catch{}
const savedAuth={
 getItem(key){
  if(rememberAuth)try{return localStorage.getItem(key)}catch{}
  return memoryAuth.get(key)??null;
 },
 setItem(key,value){
  memoryAuth.set(key,value);
  if(rememberAuth)try{localStorage.setItem(key,value)}catch{rememberAuth=false}
 },
 removeItem(key){
  memoryAuth.delete(key);
  if(rememberAuth)try{localStorage.removeItem(key)}catch{}
 }
};
function clearLocalAuth(){
 memoryAuth.clear();
 if(rememberAuth)try{localStorage.removeItem(authStorageKey)}catch{}
 rememberAuth=false;
}
function auth(){
 if(authClient)return authClient.auth;
 const sdk=window.supabase;
 if(!ready||!sdk?.createClient)throw Error('auth_client_unavailable');
 authClient=sdk.createClient(base,cfg.key,{
  auth:{
   persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,
   storageKey:authStorageKey,storage:savedAuth,
   ...(navigator.locks?.request&&typeof sdk.navigatorLock==='function'?{lock:sdk.navigatorLock}:{})
  },
  global:{fetch:(input,init={})=>fetch(input,{...init,signal:init.signal||AbortSignal.timeout(15000)})}
 });
 authClient.auth.onAuthStateChange((event,session)=>{
  if(rememberAuth&&account&&(
    event==='SIGNED_OUT'||event==='SIGNED_IN'&&session?.user?.id!==account.id
  )){
   const current=account;
   setTimeout(()=>{
    if(account===current){
     if(dirty)pending();
     resetAccount();
     toast('Sesja tego konta została zakończona. Zaloguj się ponownie.');
    }
   },0);
  }
 });
 return authClient.auth;
}
async function accountToken(a){
 if(!a||a.closed)throw Error('session_expired');
 const {data,error}=await auth().getSession();
 if(error)throw error;
 if(!data.session||data.session.user?.id!==a.id)throw Error('session_expired');
 return data.session.access_token;
}
function status(s){notice=s;$('status').textContent=s}
function cloudMessage(err){
 const message=String(err?.message||err);
 if(message.includes('version_conflict'))return 'Nowsza wersja na innym urządzeniu. Rozwiąż konflikt w zakładce Konto.';
 if(message.includes('invalid_invite')||message.includes('invalid input syntax'))return 'Kod jest nieprawidłowy, wykorzystany lub wygasł.';
 if(message.includes('duplicate key'))return 'To powiązanie już istnieje.';
 if(message.includes('Invalid login'))return 'Nieprawidłowy e-mail lub hasło.';
 if(message.includes('Email not confirmed'))return 'Potwierdź adres e-mail przed logowaniem.';
 if(message.includes('rate limit'))return 'Przekroczono limit prób. Spróbuj później.';
 if(message.includes('invalid_logbook'))return 'Dziennik przekracza limit lub ma nieprawidłowe dane.';
 if(message.includes('forbidden'))return 'Brak dostępu. Odśwież panel.';
 if(message.includes('auth_client_unavailable'))return 'Moduł logowania jest niedostępny. Połącz się z internetem i odśwież stronę.';
 if(message.includes('session_expired'))return 'Sesja wygasła. Wyloguj się i zaloguj ponownie.';
 if(message.includes('glowacs_v3'))return 'Sprawdź konfigurację i skrypt 01-setup.sql.';
 return 'Operacja nie powiodła się. Sprawdź połączenie, dane i konfigurację Supabase.'
}
async function request(path,data,token){
 const headers={'Content-Type':'application/json',apikey:cfg.key};
 if(token)headers.Authorization='Bearer '+token;
 const res=await fetch(base+path,{method:'POST',headers,body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(20000)});
 const body=await res.json().catch(()=>({}));
 if(!res.ok)throw Error(body.msg||body.message||body.error_description||'request_failed');
 return body;
}
async function rpc(op,args={},a=account){
 const token=await accountToken(a);
 const r=await request('/rest/v1/rpc/glowacs_v3',{op,args},token);
 if((a!==account&&account!==null)||a.closed)throw Error('session_expired');
 return r;
}
function pending(){
 try{localStorage.setItem(pendingKey(account),JSON.stringify({rev:account.rev,data:db}));return true}
 catch{status('Błąd zapisu lokalnego');return false}
}
function changeCloud(){
 dirty=true;pending();status(blocked?'Konflikt · Konto':'Oczekuje na zapis');
 clearTimeout(queued);queued=setTimeout(()=>sync(),250);
}
async function sync(){
 if(!account||blocked)return false;
 if(pushing)return pushing;
 if(!dirty)return true;
 const a=account;
 pushing=(async()=>{
  while(dirty&&account===a&&!blocked){
   const snapshot=JSON.stringify(db);
   try{
    const r=await rpc('save',{rev:a.rev,data:JSON.parse(snapshot)});
    if(account!==a)return false;
    a.rev=r.rev;dirty=JSON.stringify(db)!==snapshot;
    if(dirty)pending();else{localStorage.removeItem(pendingKey(a));status('✓ Zapisano w chmurze')}
   }catch(e){if(a===account){blocked=String(e.message).includes('version_conflict');status(blocked?'Konflikt · Konto':'Brak synchronizacji');if(!a.warned||blocked)toast(cloudMessage(e));a.warned=true}return false}
  }
  return !dirty;
 })().finally(()=>pushing=null);
 return pushing
}
function aliasValue(value){
 const label=String(value||'').trim();
 return !label||/@|^Użytkownik\s+[0-9a-f]{8}$|^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(label)?'':label;
}
function displayAlias(value){return aliasValue(value)||'Anonim'}
function loadAccount(session,r){
 if(r.id!==session.user.id)throw Error('session_expired');
 let local=null;
 try{local=JSON.parse(localStorage.getItem(pendingKey(r))||'null')}catch{}
 const next=normalize(local?.data||r.data||blank());
 account={id:r.id,email:session.user.email,name:r.name,role:r.role,rev:r.rev};
 db=next;dirty=!!local;blocked=dirty&&local.rev!==r.rev;
 planOpen='';stats.exercise='';report.exercise=report.plan='';
 status(blocked?'Konflikt · Konto':dirty?'Oczekuje na zapis':'✓ Konto online');
}
async function restoreAccount(){
 if(!rememberAuth||!ready||loginBusy||account)return;
 loginBusy=restoringAccount=true;
 status('Przywracanie sesji…');render();
 try{
  const {data,error}=await auth().getSession();
  if(error)throw error;
  if(!data.session)return;
  const r=await rpc('open',{},data.session.user);
  loadAccount(data.session,r);
 }catch{
  toast('Nie udało się przywrócić sesji. Sprawdź połączenie lub zaloguj się z zakładki Konto.');
 }finally{
  restoringAccount=loginBusy=false;
  if(!account)status('Tryb gościa');
  render();
 }
 if(account&&dirty&&!blocked)await sync();
}
async function login(register){
 if(loginBusy||account)return;
 const nick=$('loginAlias')?.value.trim()||'';
 if(nick&&!aliasValue(nick))return toast('Wybierz pseudonim bez adresu e-mail i identyfikatora.');
 const email=$('email').value.trim(),password=$('password').value;
 if(!ready||!email||password.length<8){toast('Podaj e-mail i hasło o długości co najmniej 8 znaków.');return}
 loginBusy=true;status('Łączenie…');
 try{
  if(register){
   await request('/auth/v1/signup',{email,password,...(nick?{data:{glowacs_alias:nick}}:{})});
   openModal('Sprawdź pocztę','<p>Jeśli rejestracja się powiodła, potwierdź adres w wiadomości, a następnie zaloguj się tutaj.</p>');status('Tryb gościa');return;
  }
  const client=auth();
  const requested=$('rememberLogin').checked;
  if(!requested&&rememberAuth){
   try{localStorage.removeItem(authStorageKey)}catch{}
   memoryAuth.clear();
  }
  rememberAuth=requested;
  const {data,error}=await client.signInWithPassword({email,password});
  if(error)throw error;
  if(!data.session||!data.user)throw Error('session_expired');
  const r=await rpc('open',{},data.user);
  const desired=nick||(!aliasValue(r.name)&&aliasValue(data.user.user_metadata?.glowacs_alias).slice(0,80));
  let aliasWarning=false;
  if(desired&&desired!==r.name){
   try{await rpc('rename',{name:desired},data.user);r.name=desired}
   catch{aliasWarning=true}
  }
  loadAccount(data.session,r);
  go('account');
  if(aliasWarning)toast('Zalogowano. Nie udało się zapisać pseudonimu. Spróbuj w zakładce Konto.');
  else if(requested&&!rememberAuth)toast('Zalogowano. Przeglądarka nie pozwoliła zapamiętać sesji.');
  if(dirty&&!blocked)await sync();
 }finally{loginBusy=false;if(!account)status('Tryb gościa')}
}
function resetAccount(){
 if(account)account.closed=true;
 clearTimeout(queued);
 account=null;dirty=blocked=false;team=[];roles=[];filterPerson=filterDate=filterStatus=searchWorkout='';planOpen='';
 db=load();report.exercise=report.plan=stats.exercise='';status('Tryb gościa');
 closeModal();$('modal').innerHTML='';go('account');
}
async function logout(){
 if(!account||loginBusy)return;
 loginBusy=true;
 try{
  if(dirty&&!await sync()&&!pending()){toast('Pobierz kopię JSON przed wylogowaniem.');return}
  resetAccount();
  try{await auth().signOut({scope:'local'})}finally{clearLocalAuth()}
 }finally{loginBusy=false}
}
function teamBtn(action,title,css='',data=''){return '<button type="button" class="'+css+'" data-cloud="'+action+'" '+data+'>'+title+'</button>'}
const idx=(i,j='')=>'data-i="'+i+'" data-j="'+j+'"';
const isCoach=()=>['coach','admin'].includes(account?.role);
const rolePL=r=>({client:'Podopieczny',coach:'Trener',admin:'Administrator'})[r]||'';
function showAuth(view){
 if(account){go('account');return}
 if(loginBusy)return;
 const email=$('email')?.value||'';
 authView=view;
 go('account');
 if($('email')){$('email').value=email;$('email').focus()}
}
function authPage(){
 if(!ready)return heading('Konto','W trybie gościa treningi zapisują się w tej przeglądarce.')+
  '<div class="panel stack"><h2>Tryb lokalny</h2><p>Właściciel strony musi jeszcze połączyć aplikację z Supabase w pliku config.js.</p></div>';
 const signup=authView==='signup';
 return heading(signup?'Załóż konto':'Zaloguj się',signup?'Zapisuj treningi na koncie i korzystaj z nich na różnych urządzeniach.':'Otwórz swój dziennik treningowy.')+
  '<form class="panel stack auth-panel" data-auth-form="'+authView+'">'+
  '<label>E-mail<input type="email" name="email" autocomplete="username" id="email" required></label>'+
  '<label>Hasło '+(signup?'· minimum 8 znaków':'')+'<input type="password" name="password" autocomplete="'+(signup?'new-password':'current-password')+'" id="password" minlength="8" required></label>'+
  (signup?'<label>Pseudonim (opcjonalnie)<input name="nickname" autocomplete="nickname" maxlength="80" id="loginAlias" placeholder="np. KacperFit"></label><small>Pseudonim jest widoczny przy udostępnianych planach i w zespole.</small>':
   '<label class="row"><input type="checkbox" id="rememberLogin" '+(rememberAuth?'checked':'')+'> Zapamiętaj mnie na tym urządzeniu</label><small>Zaznacz tylko na zaufanym urządzeniu.</small>')+
  '<button class="primary" type="submit">'+(signup?'Załóż konto':'Zaloguj się')+'</button>'+
  '<div class="row auth-switch"><small>'+(signup?'Masz już konto?':'Nie masz jeszcze konta?')+'</small>'+
  btn(signup?'show-login':'show-signup',signup?'Przejdź do logowania':'Przejdź do rejestracji','mini ghost')+'</div></form>';
}
function accountPage(){
 if(!account)return authPage();
 const a=account,guest=load(),hasGuest=guest.plans.length||guest.exercises.length||guest.history.length||guest.draft;
 return heading('Moje konto · '+esc(displayAlias(a.name)),esc(a.email),teamBtn('logout','Wyloguj'))+
 '<div class="grid"><section class="panel stack"><div class="row spread"><span class="tag">'+rolePL(a.role)+'</span>'+teamBtn('refresh','Odśwież dane','mini')+'</div><label>Pseudonim widoczny przy planach i w zespole<input maxlength="80" id="nickname" value="'+esc(aliasValue(a.name))+'"></label>'+teamBtn('rename','Zapisz pseudonim')+'<details><summary>Weryfikacja konta dla trenera</summary>'+teamBtn('copy-id','Kopiuj ID konta','mini')+'</details>'+
 (blocked?'<div class="stack"><h3>Konflikt wersji</h3><p>Inne urządzenie zmieniło dziennik. Pobierz lokalną kopię przed wyborem wersji.</p>'+btn('backup','Pobierz lokalny JSON')+teamBtn('remote','Wczytaj wersję z chmury')+teamBtn('overwrite','Zastąp chmurę lokalną wersją','danger')+'</div>':teamBtn('sync','Synchronizuj teraz','primary'))+
 (hasGuest?teamBtn('migrate','Skopiuj dziennik gościa na konto'):'')+'<small>'+(rememberAuth?'Sesja jest zapamiętana w tej przeglądarce.':'Sesja jest aktywna do odświeżenia lub zamknięcia strony.')+' Niewysłane zmiany pozostają na tym urządzeniu do ponownego połączenia.</small></section>'+
 '<section class="panel stack"><h2>Współpraca z trenerem</h2><label>Jednorazowy kod od trenera<input id="invite" autocomplete="off"></label>'+teamBtn('preview','Sprawdź zaproszenie','primary')+teamBtn('team','Otwórz zespół')+
 (isCoach()?teamBtn('invite','Wygeneruj kod dla podopiecznego'):'')+
 (a.role==='admin'?teamBtn('roles','Zarządzaj trenerami'):'')+'</section></div>'
}
async function refreshBook(force=false){
 if(!force&&dirty&&!await sync())return;
 const before=account.rev, r=await rpc('open');
 if(!force&&(dirty||account.rev!==before))return;
 db=normalize(r.data||blank());Object.assign(account,{rev:r.rev,name:r.name,role:r.role});
 localStorage.removeItem(pendingKey(account));dirty=blocked=false;status('✓ Konto online');go('account')
}
function rolePage(){
 return heading('Uprawnienia','Przed zmianą porównaj pełne ID z identyfikatorem przekazanym przez użytkownika.',teamBtn('roles','Odśwież'))+
 '<div class="panel">'+(roles.map((p,i)=>'<div class="record"><h3>'+esc(p.name)+' · '+rolePL(p.role)+'</h3><details><summary>Sprawdź ID przed zmianą roli</summary><small style="overflow-wrap:anywhere">'+esc(p.id)+'</small></details>'+teamBtn('role',p.role==='coach'?'Odbierz rolę trenera':'Nadaj rolę trenera',p.role==='coach'?'danger':'',idx(i))+'</div>').join('')||empty('Brak innych zalogowanych dotąd użytkowników.'))+'</div>'
}
async function getTeam(){
 if(dirty&&!await sync())return;
 const r=await rpc('team');account.role=r.role;
 team=r.links.map(l=>({...l,name:displayAlias(l.name),history:arr(l.history).filter(Boolean).map(h=>({...h,id:txt(h.id),date:txt(h.date),name:txt(h.name),items:arr(h.items).filter(Boolean).map(i=>cleanItem(i))})),plans:arr(l.plans).filter(Boolean),schedule:arr(l.schedule).filter(Boolean)}));
 if(!team.some(l=>l.id===filterPerson))filterPerson='';pageLimit=30;go('team')
}
function feed(){
 let out=[];
 team.forEach((l,i)=>{
  if(filterPerson&&l.id!==filterPerson)return;
  for(const h of l.coaching?l.history:db.history){
   const notes=l.entries.filter(e=>e.workout===h.id),reviewed=notes.some(e=>e.kind==='review');
   if(filterDate&&filterDate!==h.date||filterStatus&&filterStatus!==(reviewed?'yes':'no')||searchWorkout&&!h.name.toLowerCase().includes(searchWorkout.toLowerCase()))continue;
   out.push({i,h,l,notes,reviewed})
  }
 });
 return out.sort((a,b)=>b.h.date.localeCompare(a.h.date))
}
function teamPage(){
 const rows=feed();
 return heading(isCoach()?'Panel trenera':'Mój zespół','Wspólna historia według daty treningu.',teamBtn('team','Odśwież'))+
 '<div class="stack"><div class="row">'+(isCoach()?teamBtn('invite','+ Zaproś podopiecznego','primary'):'')+(account.role==='admin'?teamBtn('roles','Uprawnienia'):'')+'</div>'+
 (team.length?'<div class="grid">'+team.map((l,i)=>'<section class="panel stack"><h2>'+esc(l.name)+'</h2><small>'+(l.coaching?'Podopieczny · '+l.history.length+' treningów':'Twój trener')+'</small>'+
 (l.coaching?'<div class="row">'+teamBtn('assign','Przydziel plan','primary',idx(i))+teamBtn('calendar','Plany i terminy','mini',idx(i))+'</div>':'')+
 l.entries.map((e,j)=>e.kind==='plan'?'<div class="record"><b>'+esc(e.body.name)+'</b><small>'+esc(e.body.date||'Bez terminu')+' · '+esc(arr(e.body.items).filter(Boolean).map(x=>txt(x.name)).join(', '))+'</small>'+(l.coaching?teamBtn('withdraw','Wycofaj propozycję','mini',idx(i,j)):teamBtn('acceptplan',db.plans.some(p=>p.id==='sent-'+e.id)?'Dodano do planów':'Dodaj do moich planów','mini',idx(i,j)))+'</div>':'').join('')+teamBtn('leave','Zakończ współpracę','mini danger',idx(i))+'</section>').join('')+'</div>'+
 '<section class="panel stack"><h2>Treningi · '+rows.length+'</h2><div class="fields"><label>Osoba<select id="teamWho">'+opt('','Wszyscy',filterPerson)+team.map(l=>opt(l.id,l.name,filterPerson)).join('')+'</select></label><label>Dzień<input id="teamDate" type="date" value="'+esc(filterDate)+'"></label><label>Ocena<select id="teamReview">'+opt('','Wszystkie',filterStatus)+opt('yes','Sprawdzone',filterStatus)+opt('no','Do sprawdzenia',filterStatus)+'</select></label><label>Nazwa treningu<input id="teamQuery" value="'+esc(searchWorkout)+'"></label></div><div class="row">'+teamBtn('filter','Filtruj','primary')+teamBtn('reset','Wyczyść')+teamBtn('report','Excel z listy')+'</div>'+
 (rows.slice(0,pageLimit).map(({i,h,l,notes,reviewed},j)=>'<article class="record"><div class="row spread"><small>'+esc(datePL(h.date))+' · '+esc(l.coaching?l.name:'Ty / '+l.name)+'</small><span class="tag '+(reviewed?'':'gold')+'">'+(reviewed?'Sprawdzony':'Do sprawdzenia')+'</span></div><h3>'+esc(h.name)+'</h3><details><summary>Serie i notatki</summary>'+h.items.map(x=>'<p><b>'+esc(x.name)+'</b> '+esc(x.progression)+'</p><p>'+esc(summarizeItem(x))+'</p><small>'+esc(x.desc)+'</small>').join('')+'</details>'+notes.slice().reverse().map(e=>'<p><b>'+esc(e.mine?'Ty':l.name)+'</b> · '+esc(e.body)+'</p>').join('')+'<div class="row">'+teamBtn('note','Komentarz','mini',idx(i,j))+(l.coaching&&!reviewed?teamBtn('review','Oznacz jako sprawdzony','mini',idx(i,j)):'')+'</div></article>').join('')||empty('Brak zapisanych treningów dla tych filtrów.'))+(rows.length>pageLimit?teamBtn('more','Pokaż więcej'):'')+'</section>':empty('Brak aktywnych współprac. W zakładce Konto możesz wpisać kod trenera.'))+'</div>'
}
function coachReport(){
 const rows=[];
 for(const {h,l} of feed())for(const x of h.items)x.sets.forEach((s,k)=>rows.push([h.date,'Wykonany',(l.coaching?l.name:'Ty / '+l.name)+' · '+h.name,x.name,x.progression,x.mode==='hold'?'Izometria':'Powtórzenia',k+1,x.mode==='hold'?'':s.reps,x.mode==='hold'?s.seconds:'',s.weight,s.rest,s.superset,s.rir,s.rpe,s.tempo,x.desc,s.done?'Tak':'']));
 if(rows.length)download(xlsx(rows),'glowacs-zespol-'+today()+'.xlsx');else toast('Brak serii do eksportu.')
}
async function guarded(fn){
 try{await fn()}catch(err){toast(cloudMessage(err))}
}
function ask(title,body,fn){confirmBox(title,body,()=>guarded(fn))}
async function showRoles(){roles=(await rpc('roles')).map(p=>({...p,name:displayAlias(p.name)}));go('roles')}
async function handleTeam(b){
 const {cloud:act,i,j}=b.dataset,l=team[i],entry=l?.entries[j];
 if(!account)return;
 switch(act){
 case 'logout':return logout();
 case 'copy-id':toast(await copyText(account.id)?'Skopiowano ID':'Skopiuj ID ręcznie');break;
 case 'sync':if(await sync())toast('Zmiany zapisane. Odśwież dane, aby pobrać zmiany z innych urządzeń.');else render();break;
 case 'refresh':return refreshBook();
 case 'remote':return ask('Pobrać dziennik z chmury?','Lokalne zmiany zostaną zastąpione.',()=>refreshBook(true));
 case 'overwrite':{
  const fresh=await rpc('open');
  return ask('Nadpisać wersję w chmurze?','Zastąpisz nowsze dane wersją z tego urządzenia.',async()=>{account.rev=fresh.rev;blocked=false;changeCloud();await sync();render()})
 }
 case 'rename':{
  const name=$('nickname').value.trim();if(!aliasValue(name))return toast('Wpisz pseudonim bez adresu e-mail i identyfikatora.');
  await rpc('rename',{name});account.name=name;render();toast('Zapisano pseudonim');break
 }
 case 'migrate':{
  if(blocked)return toast('Najpierw rozwiąż konflikt.');
  if(db.history.length||db.plans.length||db.exercises.length||db.draft||db.schedule.length)return toast('Konto zawiera dane. Import zastępujący jest dostępny w zakładce Eksport.');
  return ask('Skopiować dane gościa?','Skopiujesz lokalny dziennik na to konto. Jego historia będzie widoczna dla połączonych trenerów.',async()=>{db=load();db.timer=null;changeCloud();await sync();go('session')})
 }
 case 'team':return getTeam();
 case 'roles':return showRoles();
 case 'role':{
  const p=roles[i],remove=p.role==='coach';
  return ask(remove?'Odebrać rolę trenera?':'Nadać rolę trenera?',p.name+(remove?' • Usunie powiązania trenerskie, zaproszenia i komentarze z tych współprac.':''),async()=>{await rpc('role',{id:p.id,role:remove?'client':'coach'});team=[];await showRoles()})
 }
 case 'invite':{
  const {code}=await rpc('invite');
  openModal('Kod zaproszenia','<p>Przekaż kod prywatnie jednej osobie. Jest ważny przez 24 godziny. Nowy kod unieważnia poprzedni.</p><input aria-label="Kod" readonly id="newCode" value="'+esc(code)+'">'+teamBtn('copy-code','Kopiuj kod','primary'));break
 }
 case 'copy-code':toast(await copyText($('newCode').value)?'Kod skopiowany':'Zaznacz i skopiuj kod ręcznie');break;
 case 'preview':{
  const code=$('invite').value.trim(),p=await rpc('preview',{code});
  return ask('Połączyć z trenerem '+displayAlias(p.name)+'?', 'Upewnij się, że kod pochodzi od Twojego trenera. Udostępnisz wszystkie dotychczasowe i przyszłe zapisane treningi, notatki, plany oraz terminy. Trener może pobrać raport i przydzielać plany. Dostęp wyłączysz w Zespole.',async()=>{await rpc('join',{code});await getTeam()})
 }
 case 'leave':return ask('Zakończyć współpracę?',l.name+' straci połączenie z Twoim kontem. Wspólne komentarze i propozycje znikną. Wcześniej pobrane kopie pozostaną.',async()=>{await rpc('leave',{link:l.id});team=[];render();await getTeam()});
 case 'calendar':return openModal('Plany · '+l.name,l.plans.map(p=>'<div class="record"><b>'+esc(p.name)+'</b><small>'+esc(arr(p.items).filter(Boolean).map(x=>txt(x.name)).join(', '))+'</small><p>'+esc(l.schedule.filter(s=>s?.planId===p.id).map(s=>datePL(txt(s.date))).join(' · '))+'</p></div>').join('')||empty('Brak planów'));
 case 'assign':{
  if(!db.plans.some(p=>p.items.length))return toast('Utwórz plan z ćwiczeniami w zakładce Plany.');
  openModal('Plan dla '+l.name,'<label>Wybierz swój plan<select id="sendPlan">'+db.plans.filter(p=>p.items.length).map(p=>opt(p.id,p.name,'')).join('')+'</select></label><label>Termin (opcjonalny)<input type="date" id="sendDate"></label><small>Podopieczny dostanie kopię z seriami i notatkami. Może ją dodać do kalendarza.</small>'+teamBtn('send','Przydziel','primary',idx(i)));break
 }
 case 'send':{
  const p=planBy($('sendPlan').value);
  await rpc('plan',{link:l.id,data:{name:p.name,items:p.items,date:$('sendDate').value}});closeModal();await getTeam();break
 }
 case 'withdraw':return ask('Wycofać propozycję?','Dodana już kopia planu pozostanie u podopiecznego.',async()=>{await rpc('withdraw',{link:l.id,id:entry.id});await getTeam()});
 case 'acceptplan':{
  const id='sent-'+entry.id;if(planBy(id))return toast('Plan już dodany.');
  const p={id,name:txt(entry.body.name),items:arr(entry.body.items).filter(Boolean).map(raw=>({...cleanItem(raw),id:uid()}))};
  for(const x of p.items){
   let ex=db.exercises.find(e=>e.name.toLowerCase()===x.name.toLowerCase()&&e.mode===x.mode);
   if(!ex){ex={id:uid(),name:x.name,mode:x.mode,desc:x.desc};db.exercises.push(ex)}
   x.exerciseId=ex.id
  }
  db.plans.push(p);if(validDate(entry.body.date))db.schedule.push({id:uid(),planId:id,date:entry.body.date});
  persist();planOpen=id;go('plans');toast('Dodano plan');break
 }
 case 'note':openModal('Dodaj komentarz','<label>Wiadomość<textarea maxlength="2000" id="message"></textarea></label>'+teamBtn('comment','Wyślij','primary',idx(i,j)));break;
 case 'comment':case 'review':{
  const text=act==='comment'?$('message').value.trim():'';
  if(act==='comment'&&!text)return toast('Wpisz treść.');
  const row=feed()[j];if(!row||row.l.id!==l.id)return;
  await rpc(act==='comment'?'note':'review',{link:l.id,workout:row.h.id,text});closeModal();await getTeam();break
 }
 case 'filter':filterPerson=$('teamWho').value;filterDate=$('teamDate').value;filterStatus=$('teamReview').value;searchWorkout=$('teamQuery').value.trim();pageLimit=30;render();break;
 case 'reset':filterPerson=filterDate=filterStatus=searchWorkout='';render();break;
 case 'more':pageLimit+=30;render();break;
 case 'report':await getTeam();if(!dirty&&!blocked)coachReport();break
 }
}
document.addEventListener('submit',async e=>{
 const form=e.target.closest('[data-auth-form]');
 if(!form)return;
 e.preventDefault();
 if(loginBusy)return;
 const button=form.querySelector('button[type="submit"]');
 button.disabled=true;
 try{await guarded(()=>login(form.dataset.authForm==='signup'))}
 finally{button.disabled=false}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-cloud]');if(!b||!b.dataset.cloud||b.disabled)return;
 b.disabled=true;guarded(()=>handleTeam(b)).finally(()=>b.disabled=false)
});
const refreshInterval=2500;
let readingBook=null,lastBookPoll=0,nextBookPoll=0,pullFailures=0;
function canUpdateBook(){
 const active=document.activeElement;
 return !document.hidden&&!finishingWorkout&&!loginBusy&&
  !$('overlay').classList.contains('on')&&!active?.matches?.('input, textarea, select, [contenteditable="true"]');
}
function applyRemoteBook(owner,remote){
 const incoming=normalize(remote.data||blank());
 // A rest alert belongs to the device that started it.
 incoming.timer=incoming.draft?.id===db.draft?.id?db.timer:null;
 db=incoming;
 Object.assign(owner,{rev:remote.rev,name:remote.name,role:remote.role});
 status('✓ Zsynchronizowano');
 render();
}
async function liveBook(force=false){
 const owner=account;
 if(!owner||blocked||navigator.onLine===false||!canUpdateBook())return;
 if(dirty){if(force&&!pushing)await sync();return}
 if(pushing||readingBook||!force&&(Date.now()<nextBookPoll||Date.now()-lastBookPoll<refreshInterval))return;
 lastBookPoll=Date.now();
 const revision=owner.rev;
 const read=(async()=>{
  try{
   const remote=await rpc('open',{},owner);
   if(account!==owner)return;
   pullFailures=0;nextBookPoll=0;
   if(dirty||pushing||owner.rev!==revision||!canUpdateBook())return;
   if(Number(remote.rev)>Number(revision))applyRemoteBook(owner,remote);
  }catch{
   if(account===owner){
    pullFailures++;
    nextBookPoll=Date.now()+Math.min(30000,refreshInterval*2**Math.min(pullFailures,4));
   }
  }
 })();
 readingBook=read;
 try{await read}finally{if(readingBook===read)readingBook=null}
}
window.addEventListener('online',()=>liveBook(true));
window.addEventListener('focus',()=>liveBook(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)liveBook(true)});
setInterval(liveBook,refreshInterval);
window.addEventListener('pagehide',()=>{if(account&&dirty)pending()});
window.addEventListener('pageshow',e=>{if(e.persisted){if(!account)restoreAccount();else liveBook(true)}});
setInterval(()=>{if(account&&dirty&&!blocked&&navigator.onLine)sync()},30000);
