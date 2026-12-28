'use strict';
// The official auth client retains the session locally only when requested.
const resetFragment=new URLSearchParams(location.hash.slice(1));
const recoveryReturn=resetFragment.get('type')==='recovery'||new URLSearchParams(location.search).get('auth')==='recovery';
let recoveryClient=null,recoveryMode=false;
const recoveryUrl=()=>googleOrigin+googleReturnPath;
function passwordRecoveryAuth(){
 if(!recoveryClient)recoveryClient=window.supabase.createClient(base,cfg.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,flowType:'implicit',storageKey:authStorageKey+'-recovery'}});
 return recoveryClient.auth;
}
async function sendPasswordRecovery(){
 const email=$('email')?.value.trim();
 if(!email||!email.includes('@')||email.endsWith(usernameDomain))return toast(localeText('Podaj prawdziwy adres e-mail konta.','Enter your real account email.'));
 loginBusy=true;
 try{
  const {error}=await passwordRecoveryAuth().resetPasswordForEmail(email,{redirectTo:recoveryUrl()});
  if(error)throw error;
  toast(localeText('Jeśli konto istnieje, otrzymasz link do zmiany hasła.','If the account exists, you will receive a password reset link.'));
 }finally{loginBusy=false}
}
async function beginPasswordRecovery(){
 loginBusy=true;
 try{
  if(resetFragment.get('type')!=='recovery'||!resetFragment.get('access_token')||!resetFragment.get('refresh_token'))throw Error('invalid_recovery_link');
  const {error}=await passwordRecoveryAuth().setSession({access_token:resetFragment.get('access_token'),refresh_token:resetFragment.get('refresh_token')});
  if(error)throw error;
  recoveryMode=true;authView='reset';
 }catch{authView='forgot';toast(localeText('Link jest nieważny lub wygasł. Poproś o nowy.','The link is invalid or expired. Request a new one.'))}
 finally{resetFragment.delete('access_token');resetFragment.delete('refresh_token');history.replaceState(null,'',googleReturnPath);loginBusy=false;go('account')}
}
async function finishPasswordRecovery(){
 if(!recoveryMode)return;
 const password=$('newPassword').value,repeat=$('repeatPassword').value;
 if(password.length<8||password!==repeat)return toast(localeText('Podaj dwa identyczne hasła (minimum 8 znaków).','Enter two matching passwords (at least 8 characters).'));
 loginBusy=true;
 try{
  const {error}=await passwordRecoveryAuth().updateUser({password});
  if(error)throw error;
  await passwordRecoveryAuth().signOut({scope:'local'});
  recoveryMode=false;authView='login';go('account');toast(localeText('Hasło zmienione. Zaloguj się nowym hasłem.','Password changed. Sign in with your new password.'));
 }finally{loginBusy=false}
}
function recoveryPage(){
 const reset=authView==='reset';
 return heading(reset?localeText('Ustaw nowe hasło','Set a new password'):localeText('Nie pamiętasz hasła?','Forgot your password?'),'')+
 '<form class="panel stack auth-panel" data-auth-form="'+authView+'">'+
 (reset?'<label>'+localeText('Nowe hasło','New password')+'<input type="password" id="newPassword" autocomplete="new-password" minlength="8" required></label><label>'+localeText('Powtórz hasło','Repeat password')+'<input type="password" id="repeatPassword" autocomplete="new-password" minlength="8" required></label>':'<label>'+localeText('Adres e-mail konta','Account email')+'<input type="email" id="email" autocomplete="email" required></label><small>'+localeText('Odzyskanie hasła wymaga dostępu do skrzynki e-mail.','Password recovery requires access to your email inbox.')+'</small>')+
 '<button type="submit" class="primary">'+(reset?localeText('Zapisz nowe hasło','Save new password'):localeText('Wyślij link','Send reset link'))+'</button>'+(!reset?teamBtn('back-login',localeText('Wróć do logowania','Back to sign in'),'mini ghost'):'')+'</form>';
}

if(location.hash?.includes('access_token=')&&!recoveryReturn)history.replaceState(null,'',location.pathname);
const cfg=window.GLOWACS_CONFIG||{}, base=(cfg.url||'').trim().replace(/\/$/,'');
const ready=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(base)&&/^sb_publishable_[a-zA-Z0-9_-]+$/.test(cfg.key);
let account=null,team=[],roles=[],filterPerson='',filterDate='',filterStatus='',searchWorkout='',pageLimit=30;
let dirty=false,blocked=false,pushing=null,queued,notice=()=>localeText('Tryb gościa','Guest mode'),loginBusy=false;
const blank=()=>normalize({plans:[],history:[],exercises:[]});
const pendingKey=a=>'glowacs-pending-'+base+'-'+a.id;
const authStorageKey='glowacs-auth-v1-'+base;
const googleReturnPath='/GLOWACS/';
const googleOrigin='https://kacperjcb.github.io';
const googleReturnUrl=googleOrigin+googleReturnPath+'?auth=google';
const androidGoogleReturnUrl=googleOrigin+googleReturnPath+'android-auth.html';
const googleFlowKey=authStorageKey+'-google-flow';
const verifierKey=authStorageKey+'-code-verifier';
const googleFlowLifetime=15*60*1000;
const usernameDomain='@login.glowacs.invalid';
const memoryAuth=new Map();
let rememberAuth=false,restoringAccount=false,authClient=null,authView='login';
try{rememberAuth=!!localStorage.getItem(authStorageKey)}catch{}
const savedAuth={
 getItem(key){
  if(key===verifierKey){try{return googleFlowStorage().getItem(key)}catch{return null}}
  if(rememberAuth)try{return localStorage.getItem(key)}catch{}
  return memoryAuth.get(key)??null;
 },
 setItem(key,value){
  if(key===verifierKey){googleFlowStorage().setItem(key,value);return}
  memoryAuth.set(key,value);
  if(rememberAuth)try{localStorage.setItem(key,value)}catch{rememberAuth=false}
 },
 removeItem(key){
  if(key===verifierKey){try{googleFlowStorage().removeItem(key)}catch{}return}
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
   persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,flowType:'pkce',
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
     toast(localeText('Sesja tego konta została zakończona. Zaloguj się ponownie.','This account session has ended. Sign in again.'));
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
function updateAccountStatus(){$('status').textContent=notice()}
function status(message){notice=message;updateAccountStatus()}
function cloudMessage(err){
 const message=String(err?.message||err);
 if(message.includes('version_conflict'))return localeText('Nowsza wersja na innym urządzeniu. Rozwiąż konflikt w zakładce Konto.','A newer version exists on another device. Resolve the conflict under Account.');
 if(message.includes('invalid_invite')||message.includes('invalid input syntax'))return localeText('Kod jest nieprawidłowy, wykorzystany lub wygasł.','The code is invalid, already used or expired.');
 if(message.includes('duplicate key'))return localeText('To powiązanie już istnieje.','This connection already exists.');
 if(message.includes('Invalid login'))return localeText('Nieprawidłowy login, e-mail lub hasło.','Incorrect username, email or password.');
 if(message==='username_unavailable')return localeText('Ten login jest zajęty. Wybierz inny.','This username is taken. Choose a different one.');
 if(message==='invalid_signup')return localeText('Sprawdź dopuszczalne znaki loginu i długość hasła.','Check the allowed username characters and password length.');
 if(message==='signup_unavailable')return localeText('Rejestracja jest chwilowo niedostępna. Spróbuj później.','Registration is temporarily unavailable. Try again later.');
 if(message.includes('Email not confirmed'))return localeText('Potwierdź adres e-mail przed logowaniem.','Confirm your email address before signing in.');
 if(message.includes('rate limit'))return localeText('Przekroczono limit prób. Spróbuj później.','Too many attempts. Try again later.');
 if(message.includes('invalid_logbook'))return localeText('Dziennik przekracza limit lub ma nieprawidłowe dane.','The log exceeds its limit or contains invalid data.');
 if(message.includes('forbidden'))return localeText('Brak dostępu. Odśwież panel.','Access denied. Refresh the dashboard.');
 if(message.includes('auth_client_unavailable'))return localeText('Moduł logowania jest niedostępny. Połącz się z internetem i odśwież stronę.','Sign-in is unavailable. Connect to the internet and refresh the page.');
 if(message.includes('session_expired'))return localeText('Sesja wygasła. Wyloguj się i zaloguj ponownie.','Your session has expired. Sign out and sign back in.');
 if(message.includes('glowacs_v3'))return localeText('Sprawdź konfigurację i skrypt 01-setup.sql.','Check the configuration and the 01-setup.sql script.');
 return localeText('Operacja nie powiodła się. Sprawdź połączenie, dane i konfigurację Supabase.','The operation failed. Check your connection, data and Supabase configuration.')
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
 catch{status(()=>localeText('Błąd zapisu lokalnego','Could not save on this device'));return false}
}
function changeCloud(){
 dirty=true;pending();status(()=>blocked?localeText('Konflikt · Konto','Conflict · Account'):localeText('Oczekuje na zapis','Waiting to save'));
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
    if(dirty)pending();else{localStorage.removeItem(pendingKey(a));status(()=>localeText('✓ Zapisano w chmurze','✓ Saved to the cloud'))}
   }catch(e){if(a===account){blocked=String(e.message).includes('version_conflict');status(()=>blocked?localeText('Konflikt · Konto','Conflict · Account'):localeText('Brak synchronizacji','Sync unavailable'));if(!a.warned||blocked)toast(cloudMessage(e));a.warned=true}return false}
  }
  return !dirty;
 })().finally(()=>pushing=null);
 return pushing
}
function aliasValue(value){
 const label=String(value||'').trim();
 return !label||/@|^Użytkownik\s+[0-9a-f]{8}$|^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(label)?'':label;
}
function displayAlias(value){return aliasValue(value)||localeText('Anonim','Anonymous')}
function loadAccount(session,r){
 if(r.id!==session.user.id)throw Error('session_expired');
 let local=null;
 try{local=JSON.parse(localStorage.getItem(pendingKey(r))||'null')}catch{}
 const next=normalize(local?.data||r.data||blank());
 account={id:r.id,email:session.user.email,name:r.name,role:r.role,rev:r.rev};
 db=next;dirty=!!local;blocked=dirty&&local.rev!==r.rev;
 planOpen='';stats.exercise='';report.exercise=report.plan='';
 status(()=>blocked?localeText('Konflikt · Konto','Conflict · Account'):dirty?localeText('Oczekuje na zapis','Waiting to save'):localeText('✓ Konto online','✓ Account online'));
}
async function restoreAccount(){
 if(!rememberAuth||!ready||loginBusy||account||recoveryMode)return;
 loginBusy=restoringAccount=true;
 status(()=>localeText('Przywracanie sesji…','Restoring session…'));render();
 try{
  const {data,error}=await auth().getSession();
  if(error)throw error;
  if(!data.session)return;
  const r=await rpc('open',{},data.session.user);
  loadAccount(data.session,r);
 }catch{
  toast(localeText('Nie udało się przywrócić sesji. Sprawdź połączenie lub zaloguj się z zakładki Konto.','Could not restore the session. Check your connection or sign in under Account.'));
 }finally{
  restoringAccount=loginBusy=false;
  if(!account)status(()=>localeText('Tryb gościa','Guest mode'));
  render();
 }
 if(account&&dirty&&!blocked)await sync();
}
function chooseRememberAuth(requested){
 if(!requested&&rememberAuth){
  try{localStorage.removeItem(authStorageKey)}catch{}
  memoryAuth.clear();
 }
 rememberAuth=requested;
}
function androidGoogle(){return window.glowacsRestAlarm?.platform==='android'&&location.origin==='https://appassets.androidplatform.net'}
// The Android app can be restarted while the system browser is open.
function googleFlowStorage(){return androidGoogle()?localStorage:sessionStorage}
function canUseGoogle(){return ready&&cfg.googleLogin===true&&(location.origin===googleOrigin||androidGoogle())}
let googleAvailability,googleNavigating=false;
async function showGoogleButton(){
 const section=$('googleAuth');
 if(!section||!canUseGoogle())return;
 googleAvailability??=fetch(base+'/auth/v1/settings',{headers:{apikey:cfg.key},cache:'no-store',signal:AbortSignal.timeout(8000)})
  .then(async response=>response.ok&&(await response.json()).external?.google===true)
  .catch(()=>{googleAvailability=null;return false});
 if(await googleAvailability&&section.isConnected){
  section.innerHTML=teamBtn('google-login',localeText('Zaloguj przez Google','Sign in with Google'),'google-auth-button');
 }
}
async function startGoogleLogin(button){
 if(!canUseGoogle()||loginBusy||account)return;
 loginBusy=button.disabled=true;
 try{
  const android=androidGoogle();
  googleFlowStorage().setItem(googleFlowKey,JSON.stringify({started:Date.now(),remember:!!$('rememberLogin')?.checked,plan:resumePlan}));
  const {data,error}=await auth().signInWithOAuth({provider:'google',options:{
   redirectTo:android?androidGoogleReturnUrl:googleReturnUrl,skipBrowserRedirect:true,queryParams:{prompt:'select_account'}
  }});
  if(error)throw error;
  const destination=new URL(data.url);
  if(destination.origin!==base||destination.pathname!=='/auth/v1/authorize')throw Error('invalid_oauth_url');
  googleNavigating=!android;
  location.assign(destination.href);
  if(android)loginBusy=button.disabled=false;
 }catch{
  clearGoogleFlow();
  googleNavigating=loginBusy=button.disabled=false;
  toast(localeText('Nie udało się otworzyć logowania Google. Spróbuj ponownie.','Could not open Google sign-in. Try again.'));
 }
}
function clearGoogleFlow(){
 try{const storage=googleFlowStorage();storage.removeItem(googleFlowKey);storage.removeItem(verifierKey)}catch{}
}
function pendingGoogleFlow(){
 try{
  const pending=JSON.parse(googleFlowStorage().getItem(googleFlowKey)||'null');
  const elapsed=Date.now()-pending?.started;
  if(elapsed>=0&&elapsed<=googleFlowLifetime)return pending;
 }catch{}
 clearGoogleFlow();
 return null;
}
async function restoreAccountOrGoogle(){
 if(recoveryReturn&&location.origin===googleOrigin)return beginPasswordRecovery();
 if(new URLSearchParams(location.search).get('auth')==='forgot'&&location.origin===googleOrigin){authView='forgot';history.replaceState(null,'',googleReturnPath);go('account');return;}
 if(androidGoogle())pendingGoogleFlow();
 if(!canUseGoogle()||location.pathname!==googleReturnPath||!location.search)return restoreAccount();
 const callback=new URL(location.href);
 if(callback.searchParams.get('auth')!=='google')return restoreAccount();
 history.replaceState(null,'',callback.pathname);
 await finishGoogleLogin(callback.searchParams.has('error')?null:callback.searchParams.get('code'));
}
function acceptAndroidGoogleReturn(code){
 if(androidGoogle()&&canUseGoogle()&&!account)finishGoogleLogin(code);
}
async function finishGoogleLogin(code){
 if(loginBusy||account)return;
 loginBusy=restoringAccount=true;
 tab='account';render();
 try{
  const pending=pendingGoogleFlow();
  if(!pending||typeof code!=='string'||!code)throw Error('invalid_oauth_callback');
  chooseRememberAuth(pending.remember===true);
  const {data,error}=await auth().exchangeCodeForSession(code);
  if(error)throw error;
  if(typeof pending.plan==='string')resumePlan=pending.plan;
  await openPasswordOrGoogleAccount(data,'',pending.remember===true);
 }catch{
  toast(localeText('Nie udało się zalogować przez Google. Spróbuj ponownie.','Google sign-in failed. Try again.'));
 }finally{
  clearGoogleFlow();
  restoringAccount=loginBusy=false;
  if(!account)status(()=>localeText('Tryb gościa','Guest mode'));
  render();
 }
}
function usernameAddress(value){
 const handle=value.toLowerCase();
 return /^[a-z0-9][a-z0-9_-]{2,29}$/.test(handle)?handle+usernameDomain:'';
}
async function openPasswordOrGoogleAccount(data,nick='',requested=false){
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
 if(aliasWarning)toast(localeText('Zalogowano. Nie udało się zapisać pseudonimu. Spróbuj w zakładce Konto.','Signed in. Could not save your nickname. Try again under Account.'));
 else if(requested&&!rememberAuth)toast(localeText('Zalogowano. Przeglądarka nie pozwoliła zapamiętać sesji.','Signed in. Your browser blocked saving the session.'));
 if(dirty&&!blocked)await sync();
}
async function login(register,emailSignup=false){
 if(loginBusy||account)return;
 const nick=$('loginAlias')?.value.trim()||'';
 if(nick&&!aliasValue(nick))return toast(localeText('Wybierz pseudonim bez adresu e-mail i identyfikatora.','Choose a nickname without an email address or account ID.'));
 const loginName=$('email').value.trim(),password=$('password').value;
 const usernameSignup=register&&!emailSignup&&cfg.usernameSignup===true;
 const email=!usernameSignup&&loginName.includes('@')?loginName:usernameAddress(loginName);
 if(!ready||!email||password.length<8){toast(localeText('Podaj prawidłowy login i hasło o długości co najmniej 8 znaków.','Enter a valid username and a password of at least 8 characters.'));return}
 if(usernameSignup&&new TextEncoder().encode(password).length>72)return toast(localeText('Hasło jest za długie.','The password is too long.'));
 loginBusy=true;status(()=>localeText('Łączenie…','Connecting…'));
 try{
  if(register&&!usernameSignup){
   if(!loginName.includes('@')||email.endsWith(usernameDomain))return toast(localeText('Podaj adres e-mail.','Enter an email address.'));
   const {data,error}=await auth().signUp({email,password,options:{data:nick?{glowacs_alias:nick}:{}}});
   if(error)throw error;
   if(data.session){await openPasswordOrGoogleAccount(data,nick,false);return}
   openModal(localeText('Sprawdź pocztę','Check your email'),'<p>'+localeText('Jeżeli serwer wymaga potwierdzenia, sprawdź wiadomość e-mail.','If the server requires verification, check your email.')+'</p>');return;
  }
  if(usernameSignup){
   await request('/functions/v1/glowacs-register',{username:loginName.toLowerCase(),password,nickname:nick});
  }
  const requested=!!$('rememberLogin')?.checked;
  chooseRememberAuth(requested);
  const {data,error}=await auth().signInWithPassword({email,password});
  if(error)throw error;
  await openPasswordOrGoogleAccount(data,nick,requested);
 }finally{loginBusy=false;if(!account)status(()=>localeText('Tryb gościa','Guest mode'))}
}
function resetAccount(){
 if(account)account.closed=true;
 clearTimeout(queued);
 account=null;dirty=blocked=false;team=[];roles=[];filterPerson=filterDate=filterStatus=searchWorkout='';planOpen='';
 db=load();report.exercise=report.plan=stats.exercise='';status(()=>localeText('Tryb gościa','Guest mode'));
 closeModal();$('modal').innerHTML='';go('account');
}
async function logout(){
 if(!account||loginBusy)return;
 loginBusy=true;
 try{
  if(dirty&&!await sync()&&!pending()){toast(localeText('Pobierz kopię JSON przed wylogowaniem.','Download a JSON backup before signing out.'));return}
  resetAccount();
  try{await auth().signOut({scope:'local'})}finally{clearLocalAuth()}
 }finally{loginBusy=false}
}
function teamBtn(action,title,css='',data=''){return '<button type="button" class="'+css+'" data-cloud="'+action+'" '+data+'>'+title+'</button>'}
const idx=(i,j='')=>'data-i="'+i+'" data-j="'+j+'"';
const isCoach=()=>['coach','admin'].includes(account?.role);
const rolePL=r=>({client:localeText('Podopieczny','Athlete'),coach:localeText('Trener','Coach'),admin:'Administrator'})[r]||'';
function showAuth(view){
 if(account){go('account');return}
 if(loginBusy||recoveryMode)return;
 const email=$('email')?.value||'';
 authView=view;
 go('account');
 if($('email')){$('email').value=email;$('email').focus()}
}
function authPage(){
 if(!ready)return heading(localeText('Konto','Account'),localeText('W trybie gościa treningi zapisują się w tej przeglądarce.','In guest mode, workouts are stored in this browser.'))+
  ('<div class="panel stack"><h2>'+localeText('Tryb lokalny','Local mode')+'</h2><p>'+localeText('Właściciel strony musi jeszcze połączyć aplikację z Supabase w pliku config.js.','The site owner still needs to connect the app to Supabase in config.js.')+'</p></div>');
 if(authView==='forgot'||authView==='reset')return recoveryPage();
 const signup=authView==='signup'||authView==='signup-email';
 const usernameSignup=authView==='signup'&&cfg.usernameSignup===true;
 const identifierLabel=usernameSignup?localeText('Login','Username'):signup?localeText('E-mail','Email'):localeText('Login lub e-mail','Username or email');
 return heading(signup?localeText('Załóż konto','Create account'):localeText('Zaloguj się','Sign in'),signup?localeText('Zapisuj treningi na koncie i korzystaj z nich na różnych urządzeniach.','Save workouts to your account and access them across devices.'):localeText('Otwórz swój dziennik treningowy.','Open your workout log.'))+
  '<form class="panel stack auth-panel" data-auth-form="'+authView+'">'+
  '<div id="googleAuth"></div>'+
  '<label>'+identifierLabel+'<input type="'+(signup&&!usernameSignup?'email':'text')+'" name="identifier" autocomplete="username" id="email" autocapitalize="none" spellcheck="false" required'+
  (usernameSignup?' minlength="3" maxlength="30" pattern="[A-Za-z0-9][A-Za-z0-9_\\-]{2,29}" aria-describedby="usernameHint"':'')+'></label>'+
  (usernameSignup?'<small id="usernameHint">'+localeText('Od 3 do 30 znaków: litery A–Z, cyfry, myślnik lub podkreślenie.','Use 3 to 30 characters: letters A–Z, numbers, a hyphen or an underscore.')+'</small>':'')+
  ('<label>'+localeText('Hasło','Password')+' ')+(signup?localeText('· minimum 8 znaków','· at least 8 characters'):'')+'<input type="password" name="password" autocomplete="'+(signup?'new-password':'current-password')+'" id="password" minlength="8" required></label>'+
  (signup?('<label>'+localeText('Pseudonim (opcjonalnie)','Nickname (optional)')+'<input name="nickname" autocomplete="nickname" maxlength="80" id="loginAlias" placeholder="'+localeText('np. KacperFit','e.g. KacperFit')+'"></label><small>'+localeText('Pseudonim jest widoczny przy udostępnianych planach i w zespole.','Your nickname appears on shared plans and in your team.')+'</small>'):
   '<label class="row"><input type="checkbox" id="rememberLogin" '+(rememberAuth?'checked':'')+('> '+localeText('Zapamiętaj mnie na tym urządzeniu','Remember me on this device')+'</label><small>'+localeText('Zaznacz tylko na zaufanym urządzeniu.','Select only on a trusted device.')+'</small>'))+
  '<button class="primary" type="submit">'+(signup?localeText('Załóż konto','Create account'):localeText('Zaloguj się','Sign in'))+'</button>'+
  (!signup?teamBtn('forgot-password',localeText('Nie pamiętasz hasła?','Forgot your password?'),'mini ghost'):'')+
  (signup&&cfg.usernameSignup===true?teamBtn(usernameSignup?'signup-email':'signup-username',usernameSignup?localeText('Zarejestruj e-mailem','Register with email'):localeText('Zarejestruj loginem','Register with username'),'mini ghost'):'')+
  '<div class="row auth-switch"><small>'+(signup?localeText('Masz już konto?','Already have an account?'):localeText('Nie masz jeszcze konta?','New here?'))+'</small>'+
  btn(signup?'show-login':'show-signup',signup?localeText('Przejdź do logowania','Go to sign in'):localeText('Przejdź do rejestracji','Go to registration'),'mini ghost')+'</div></form>';
}
function accountPage(){
 if(!account)return authPage();
 const a=account,guest=load(),hasGuest=guest.plans.length||guest.exercises.length||guest.history.length||guest.draft;
 const identifier=a.email?.endsWith(usernameDomain)?a.email.slice(0,-usernameDomain.length):a.email;
 return heading((localeText('Moje konto ·','My account ·')+' ')+esc(displayAlias(a.name)),esc(identifier),teamBtn('logout',localeText('Wyloguj','Sign out')))+
 '<div class="grid"><section class="panel stack"><div class="row spread"><span class="tag">'+rolePL(a.role)+'</span>'+teamBtn('refresh',localeText('Odśwież dane','Refresh data'),'mini')+('</div><label>'+localeText('Pseudonim widoczny przy planach i w zespole','Nickname shown on shared plans and in your team')+'<input maxlength="80" id="nickname" value="')+esc(aliasValue(a.name))+'"></label>'+teamBtn('rename',localeText('Zapisz pseudonim','Save nickname'))+('<details><summary>'+localeText('Weryfikacja konta dla trenera','Account verification for your coach')+'</summary>')+teamBtn('copy-id',localeText('Kopiuj ID konta','Copy account ID'),'mini')+'</details>'+
 (blocked?('<div class="stack"><h3>'+localeText('Konflikt wersji','Version conflict')+'</h3><p>'+localeText('Inne urządzenie zmieniło dziennik. Pobierz lokalną kopię przed wyborem wersji.','Another device changed the log. Download a local copy before choosing a version.')+'</p>')+btn('backup',localeText('Pobierz lokalny JSON','Download local JSON'))+teamBtn('remote',localeText('Wczytaj wersję z chmury','Load cloud version'))+teamBtn('overwrite',localeText('Zastąp chmurę lokalną wersją','Replace cloud with local version'),'danger')+'</div>':teamBtn('sync',localeText('Synchronizuj teraz','Sync now'),'primary'))+
 (hasGuest?teamBtn('migrate',localeText('Skopiuj dziennik gościa na konto','Copy guest log to your account')):'')+'<small>'+(rememberAuth?localeText('Sesja jest zapamiętana w tej przeglądarce.','Your session is remembered in this browser.'):localeText('Sesja jest aktywna do odświeżenia lub zamknięcia strony.','Your session lasts until you refresh or close this page.'))+(' '+localeText('Niewysłane zmiany pozostają na tym urządzeniu do ponownego połączenia.','Unsynced changes stay on this device until you reconnect.')+'</small></section>')+
 ('<section class="panel stack"><h2>'+localeText('Współpraca z trenerem','Work with a coach')+'</h2><label>'+localeText('Jednorazowy kod od trenera','One-time code from your coach')+'<input id="invite" autocomplete="off"></label>')+teamBtn('preview',localeText('Sprawdź zaproszenie','Check invitation'),'primary')+teamBtn('team',localeText('Otwórz zespół','Open team'))+
 (isCoach()?teamBtn('invite',localeText('Wygeneruj kod dla podopiecznego','Generate code for an athlete')):'')+
 (a.role==='admin'?teamBtn('roles',localeText('Zarządzaj trenerami','Manage coaches')):'')+'</section></div>'
}
async function refreshBook(force=false){
 if(!force&&dirty&&!await sync())return;
 const before=account.rev, r=await rpc('open');
 if(!force&&(dirty||account.rev!==before))return;
 db=normalize(r.data||blank());Object.assign(account,{rev:r.rev,name:r.name,role:r.role});
 localStorage.removeItem(pendingKey(account));dirty=blocked=false;status(()=>localeText('✓ Konto online','✓ Account online'));go('account')
}
function rolePage(){
 return heading(localeText('Uprawnienia','Permissions'),localeText('Przed zmianą porównaj pełne ID z identyfikatorem przekazanym przez użytkownika.','Before changing a role, compare the full ID with the ID the user provided.'),teamBtn('roles',localeText('Odśwież','Refresh')))+
 '<div class="panel">'+(roles.map((p,i)=>'<div class="record"><h3>'+esc(p.name)+' · '+rolePL(p.role)+('</h3><details><summary>'+localeText('Sprawdź ID przed zmianą roli','Verify the ID before changing the role')+'</summary><small style="overflow-wrap:anywhere">')+esc(p.id)+'</small></details>'+teamBtn('role',p.role==='coach'?localeText('Odbierz rolę trenera','Remove coach role'):localeText('Nadaj rolę trenera','Grant coach role'),p.role==='coach'?'danger':'',idx(i))+'</div>').join('')||empty(localeText('Brak innych zalogowanych dotąd użytkowników.','No other users have signed in yet.')))+'</div>'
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
 return heading(isCoach()?localeText('Panel trenera','Coach dashboard'):localeText('Mój zespół','My team'),localeText('Wspólna historia według daty treningu.','Shared history by workout date.'),teamBtn('team',localeText('Odśwież','Refresh')))+
 '<div class="stack"><div class="row">'+(isCoach()?teamBtn('invite',localeText('+ Zaproś podopiecznego','+ Invite an athlete'),'primary'):'')+(account.role==='admin'?teamBtn('roles',localeText('Uprawnienia','Permissions')):'')+'</div>'+
 (team.length?'<div class="grid">'+team.map((l,i)=>'<section class="panel stack"><h2>'+esc(l.name)+'</h2><small>'+(l.coaching?(localeText('Podopieczny ·','Athlete ·')+' ')+l.history.length+(' '+localeText('treningów','workouts')):localeText('Twój trener','Your coach'))+'</small>'+
 (l.coaching?'<div class="row">'+teamBtn('assign',localeText('Przydziel plan','Assign plan'),'primary',idx(i))+teamBtn('calendar',localeText('Plany i terminy','Plans and dates'),'mini',idx(i))+'</div>':'')+
 l.entries.map((e,j)=>e.kind==='plan'?'<div class="record"><b>'+esc(e.body.name)+'</b><small>'+esc(e.body.date||localeText('Bez terminu','No date'))+' · '+esc(arr(e.body.items).filter(Boolean).map(x=>txt(x.name)).join(', '))+'</small>'+(l.coaching?teamBtn('withdraw',localeText('Wycofaj propozycję','Withdraw assignment'),'mini',idx(i,j)):teamBtn('acceptplan',db.plans.some(p=>p.id==='sent-'+e.id)?localeText('Dodano do planów','Added to plans'):localeText('Dodaj do moich planów','Add to My plans'),'mini',idx(i,j)))+'</div>':'').join('')+teamBtn('leave',localeText('Zakończ współpracę','End coaching'),'mini danger',idx(i))+'</section>').join('')+'</div>'+
 ('<section class="panel stack"><h2>'+localeText('Treningi ·','Workouts ·')+' ')+rows.length+('</h2><div class="fields"><label>'+localeText('Osoba','Person')+'<select id="teamWho">')+opt('',localeText('Wszyscy','Everyone'),filterPerson)+team.map(l=>opt(l.id,l.name,filterPerson)).join('')+('</select></label><label>'+localeText('Dzień','Day')+'<input id="teamDate" type="date" value="')+esc(filterDate)+('"></label><label>'+localeText('Ocena','Review')+'<select id="teamReview">')+opt('',localeText('Wszystkie','All'),filterStatus)+opt('yes',localeText('Sprawdzone','Reviewed'),filterStatus)+opt('no',localeText('Do sprawdzenia','Needs review'),filterStatus)+('</select></label><label>'+localeText('Nazwa treningu','Workout name')+'<input id="teamQuery" value="')+esc(searchWorkout)+'"></label></div><div class="row">'+teamBtn('filter',localeText('Filtruj','Filter'),'primary')+teamBtn('reset',localeText('Wyczyść','Clear'))+teamBtn('report',localeText('Excel z listy','Export list to Excel'))+'</div>'+
 (rows.slice(0,pageLimit).map(({i,h,l,notes,reviewed},j)=>'<article class="record"><div class="row spread"><small>'+esc(datePL(h.date))+' · '+esc(l.coaching?l.name:(localeText('Ty /','You /')+' ')+l.name)+'</small><span class="tag '+(reviewed?'':'gold')+'">'+(reviewed?localeText('Sprawdzony','Reviewed'):localeText('Do sprawdzenia','Needs review'))+'</span></div><h3>'+esc(h.name)+('</h3><details><summary>'+localeText('Serie i notatki','Sets and notes')+'</summary>')+h.items.map(x=>'<p><b>'+esc(x.name)+'</b> '+esc(x.progression)+'</p><p>'+esc(summarizeItem(x))+'</p><small>'+esc(x.desc)+'</small>').join('')+'</details>'+notes.slice().reverse().map(e=>'<p><b>'+esc(e.mine?localeText('Ty','You'):l.name)+'</b> · '+esc(e.body)+'</p>').join('')+'<div class="row">'+teamBtn('note',localeText('Komentarz','Comment'),'mini',idx(i,j))+(l.coaching&&!reviewed?teamBtn('review',localeText('Oznacz jako sprawdzony','Mark reviewed'),'mini',idx(i,j)):'')+'</div></article>').join('')||empty(localeText('Brak zapisanych treningów dla tych filtrów.','No workouts match these filters.')))+(rows.length>pageLimit?teamBtn('more',localeText('Pokaż więcej','Show more')):'')+'</section>':empty(localeText('Brak aktywnych współprac. W zakładce Konto możesz wpisać kod trenera.','No active coaching connections. Enter a coach code under Account.')))+'</div>'
}
function coachReport(){
 const rows=[];
 for(const {h,l} of feed())for(const x of h.items)x.sets.forEach((s,k)=>rows.push([h.date,localeText('Wykonany','Completed'),(l.coaching?l.name:(localeText('Ty /','You /')+' ')+l.name)+' · '+h.name,x.name,x.progression,x.mode==='hold'?localeText('Izometria','Isometric hold'):localeText('Powtórzenia','Reps'),k+1,x.mode==='hold'?'':s.reps,x.mode==='hold'?s.seconds:'',s.weight,s.rest,s.superset,s.rir,s.rpe,s.tempo,x.desc,s.done?localeText('Tak','Yes'):'']));
 if(rows.length)download(xlsx(rows),'glowacs-zespol-'+today()+'.xlsx');else toast(localeText('Brak serii do eksportu.','No sets to export.'))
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
 case 'copy-id':toast(await copyText(account.id)?localeText('Skopiowano ID','ID copied'):localeText('Skopiuj ID ręcznie','Copy the ID manually'));break;
 case 'sync':if(await sync())toast(localeText('Zmiany zapisane. Odśwież dane, aby pobrać zmiany z innych urządzeń.','Changes saved. Refresh to load changes from other devices.'));else render();break;
 case 'refresh':return refreshBook();
 case 'remote':return ask(localeText('Pobrać dziennik z chmury?','Load the log from the cloud?'),localeText('Lokalne zmiany zostaną zastąpione.','Local changes will be replaced.'),()=>refreshBook(true));
 case 'overwrite':{
  const fresh=await rpc('open');
  return ask(localeText('Nadpisać wersję w chmurze?','Overwrite the cloud version?'),localeText('Zastąpisz nowsze dane wersją z tego urządzenia.','You will replace newer data with the version on this device.'),async()=>{account.rev=fresh.rev;blocked=false;changeCloud();await sync();render()})
 }
 case 'rename':{
  const name=$('nickname').value.trim();if(!aliasValue(name))return toast(localeText('Wpisz pseudonim bez adresu e-mail i identyfikatora.','Enter a nickname without an email address or account ID.'));
  await rpc('rename',{name});account.name=name;render();toast(localeText('Zapisano pseudonim','Nickname saved'));break
 }
 case 'migrate':{
  if(blocked)return toast(localeText('Najpierw rozwiąż konflikt.','Resolve the conflict first.'));
  if(db.history.length||db.plans.length||db.exercises.length||db.draft||db.schedule.length)return toast(localeText('Konto zawiera dane. Import zastępujący jest dostępny w zakładce Eksport.','The account already has data. To replace it, use the import option under Export.'));
  return ask(localeText('Skopiować dane gościa?','Copy guest data?'),localeText('Skopiujesz lokalny dziennik na to konto. Jego historia będzie widoczna dla połączonych trenerów.','This will copy the local log to this account. Connected coaches will be able to see its history.'),async()=>{db=load();db.timer=null;changeCloud();await sync();go('session')})
 }
 case 'team':return getTeam();
 case 'roles':return showRoles();
 case 'role':{
  const p=roles[i],remove=p.role==='coach';
  return ask(remove?localeText('Odebrać rolę trenera?','Remove coach role?'):localeText('Nadać rolę trenera?','Grant coach role?'),p.name+(remove?(' '+localeText('• Usunie powiązania trenerskie, zaproszenia i komentarze z tych współprac.','• This removes coaching connections, invitations and comments from those connections.')):''),async()=>{await rpc('role',{id:p.id,role:remove?'client':'coach'});team=[];await showRoles()})
 }
 case 'invite':{
  const {code}=await rpc('invite');
  openModal(localeText('Kod zaproszenia','Invitation code'),('<p>'+localeText('Przekaż kod prywatnie jednej osobie. Jest ważny przez 24 godziny. Nowy kod unieważnia poprzedni.','Share the code privately with one person. It is valid for 24 hours. A new code invalidates the previous one.')+'</p><input aria-label="'+localeText('Kod','Code')+'" readonly id="newCode" value="')+esc(code)+'">'+teamBtn('copy-code',localeText('Kopiuj kod','Copy code'),'primary'));break
 }
 case 'copy-code':toast(await copyText($('newCode').value)?localeText('Kod skopiowany','Code copied'):localeText('Zaznacz i skopiuj kod ręcznie','Select and copy the code manually'));break;
 case 'preview':{
  const code=$('invite').value.trim(),p=await rpc('preview',{code});
  return ask((localeText('Połączyć z trenerem','Connect with your coach')+' ')+displayAlias(p.name)+'?', localeText('Upewnij się, że kod pochodzi od Twojego trenera. Udostępnisz wszystkie dotychczasowe i przyszłe zapisane treningi, notatki, plany oraz terminy. Trener może pobrać raport i przydzielać plany. Dostęp wyłączysz w Zespole.','Make sure the code came from your coach. You will share past and future saved workouts, notes, plans and dates. Your coach can download a report and assign plans. You can remove access under Team.'),async()=>{await rpc('join',{code});await getTeam()})
 }
 case 'leave':return ask(localeText('Zakończyć współpracę?','End coaching?'),l.name+(' '+localeText('straci połączenie z Twoim kontem. Wspólne komentarze i propozycje znikną. Wcześniej pobrane kopie pozostaną.','will lose access to your account. Shared comments and assignments will disappear. Previously downloaded copies will remain.')),async()=>{await rpc('leave',{link:l.id});team=[];render();await getTeam()});
 case 'calendar':return openModal((localeText('Plany ·','Plans ·')+' ')+l.name,l.plans.map(p=>'<div class="record"><b>'+esc(p.name)+'</b><small>'+esc(arr(p.items).filter(Boolean).map(x=>txt(x.name)).join(', '))+'</small><p>'+esc(l.schedule.filter(s=>s?.planId===p.id).map(s=>datePL(txt(s.date))).join(' · '))+'</p></div>').join('')||empty(localeText('Brak planów','No plans')));
 case 'assign':{
  if(!db.plans.some(p=>p.items.length))return toast(localeText('Utwórz plan z ćwiczeniami w zakładce Plany.','Create a plan with exercises under Plans.'));
  openModal((localeText('Plan dla','Plan for')+' ')+l.name,('<label>'+localeText('Wybierz swój plan','Choose a plan')+'<select id="sendPlan">')+db.plans.filter(p=>p.items.length).map(p=>opt(p.id,p.name,'')).join('')+('</select></label><label>'+localeText('Termin (opcjonalny)','Date (optional)')+'<input type="date" id="sendDate"></label><small>'+localeText('Podopieczny dostanie kopię z seriami i notatkami. Może ją dodać do kalendarza.','The athlete will get a copy with sets and notes. They can add it to their calendar.')+'</small>')+teamBtn('send',localeText('Przydziel','Assign'),'primary',idx(i)));break
 }
 case 'send':{
  const p=planBy($('sendPlan').value);
  await rpc('plan',{link:l.id,data:{name:p.name,items:p.items,date:$('sendDate').value}});closeModal();await getTeam();break
 }
 case 'withdraw':return ask(localeText('Wycofać propozycję?','Withdraw assignment?'),localeText('Dodana już kopia planu pozostanie u podopiecznego.','The athlete will keep any copy they already added.'),async()=>{await rpc('withdraw',{link:l.id,id:entry.id});await getTeam()});
 case 'acceptplan':{
  const id='sent-'+entry.id;if(planBy(id))return toast(localeText('Plan już dodany.','Plan already added.'));
  const p={id,name:txt(entry.body.name),items:arr(entry.body.items).filter(Boolean).map(raw=>({...cleanItem(raw),id:uid()}))};
  for(const x of p.items){
   let ex=db.exercises.find(e=>e.name.toLowerCase()===x.name.toLowerCase()&&e.mode===x.mode);
   if(!ex){ex={id:uid(),name:x.name,mode:x.mode,desc:x.desc};db.exercises.push(ex)}
   x.exerciseId=ex.id
  }
  db.plans.push(p);if(validDate(entry.body.date))db.schedule.push({id:uid(),planId:id,date:entry.body.date});
  persist();planOpen=id;go('plans');toast(localeText('Dodano plan','Plan added'));break
 }
 case 'note':openModal(localeText('Dodaj komentarz','Add comment'),('<label>'+localeText('Wiadomość','Message')+'<textarea maxlength="2000" id="message"></textarea></label>')+teamBtn('comment',localeText('Wyślij','Send'),'primary',idx(i,j)));break;
 case 'comment':case 'review':{
  const text=act==='comment'?$('message').value.trim():'';
  if(act==='comment'&&!text)return toast(localeText('Wpisz treść.','Enter a message.'));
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
 try{await guarded(()=>form.dataset.authForm==='forgot'?sendPasswordRecovery():form.dataset.authForm==='reset'?finishPasswordRecovery():login(form.dataset.authForm.startsWith('signup'),form.dataset.authForm==='signup-email'))}
 finally{button.disabled=false}
});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-cloud]');if(!b||!b.dataset.cloud||b.disabled)return;
 if(b.dataset.cloud==='google-login'){startGoogleLogin(b);return}
 const views={'forgot-password':'forgot','back-login':'login','signup-email':'signup-email','signup-username':'signup'};
 if(views[b.dataset.cloud]){showAuth(views[b.dataset.cloud]);return}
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
 status(()=>localeText('✓ Zsynchronizowano','✓ Synced'));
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
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return;
 if(googleNavigating){googleNavigating=loginBusy=false;clearGoogleFlow();render()}
 if(!account&&!recoveryMode)restoreAccount();else if(account)liveBook(true);
});
setInterval(()=>{if(account&&dirty&&!blocked&&navigator.onLine)sync()},30000);
