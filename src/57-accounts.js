/* ===== Accounts on this device (owner request, 12 Dec 2026) =====
   Log in / Register / Continue as guest. LOCAL ONLY: accounts and progress stay on this phone; nothing is sent anywhere,
   no password, no server. Register asks: nickname, student ID, class, number.
   Each account has its own progress: the progress keys below are swapped when another account logs in (then the page reloads).
   Research records (sanor-town-research-*) are NOT touched and are not split by account. */
const AC_KEY='sanor-town-accounts-v1';
const AC_PROG=['sanor-town-app-v1','sanor-town-avatar-v1','sanor-town-core-missions-v1','sanor-town-daily-missions-v1','sanor-town-rewards-v1'];
const AC_CLASSES=Array.from({length:15},(_,i)=>'ม.2/'+(i+1));
function acLoad(){try{const d=JSON.parse(localStorage.getItem(AC_KEY)||'null');if(d&&Array.isArray(d.accounts)&&d.snaps&&typeof d.snaps==='object')return d}catch(e){}
 return {v:1,accounts:[],active:null,live:null,snaps:{}}}
function acSave(d){try{localStorage.setItem(AC_KEY,JSON.stringify(d));return true}catch(e){return false}}
const acGuest={id:'guest',nick:'Guest'};
function acFind(d,id){return id==='guest'?acGuest:d.accounts.find(a=>a.id===id)||null}
function acActive(){const d=acLoad();return d.active?acFind(d,d.active):null}
/* switch the live progress to account id; returns true when the page must reload */
function acSwitch(id){const d=acLoad();
 if(d.live===null||d.live===id){d.live=id;d.active=id;acSave(d);return false}/* first account on this phone keeps the progress already here */
 const snap={};AC_PROG.forEach(k=>{try{const v=localStorage.getItem(k);if(v!==null)snap[k]=v}catch(e){}});d.snaps[d.live]=snap;
 const next=d.snaps[id]||{};AC_PROG.forEach(k=>{try{if(next[k]!==undefined)localStorage.setItem(k,next[k]);else localStorage.removeItem(k)}catch(e){}});
 delete d.snaps[id];d.live=id;d.active=id;acSave(d);return true}
function acLogout(){const d=acLoad();d.active=null;acSave(d);location.reload()}
function acLabel(a){return a.id==='guest'?'Guest · ผู้เยี่ยมชม':a.nick+' · '+a.cls+' No. '+a.no}
/* the Log in / Register / Guest screen (shown when nobody is logged in) */
function acGate(){if(document.getElementById('acgate'))return;
 const wrap=el('div',{id:'acgate',class:'acgate',role:'dialog','aria-modal':'true','aria-label':'Log in'});
 const card=el('div',{class:'accard'});wrap.append(card);document.body.append(wrap);
 const done=id=>{if(acSwitch(id)){location.reload();return}wrap.remove();if(typeof DREW!=='undefined'&&DREW&&typeof render==='function')render()};
 const msg=el('p',{class:'acmsg',role:'alert','aria-live':'polite'});
 const field=(lab,th,input)=>el('label',{class:'acf'},el('span',{},lab,el('small',{},th)),input);
 const head=sub=>[el('img',{class:'aclogo',src:'img/sanor-town-logo-light.png',alt:'School Talk',width:'120',height:'117'}),el('h2',{},sub[0]),el('p',{class:'acsub'},sub[1])];
 function home(){msg.textContent='';
  card.replaceChildren(...head(['Welcome to School Talk','ยินดีต้อนรับสู่ School Talk']),
   el('button',{class:'btn cta acbig',type:'button','data-ac':'login',onclick:login},'Log in⁣เข้าสู่ระบบ'),
   el('button',{class:'btn acbig acsec',type:'button','data-ac':'register',onclick:register},'Register⁣ลงทะเบียน'),
   el('button',{class:'btn tx acguest',type:'button','data-ac':'guest',onclick:()=>done('guest')},'Continue as guest⁣เข้าใช้โดยไม่มีบัญชี'),
   el('p',{class:'acnote'},'Your account and progress are saved on this phone only. Nothing is sent anywhere.⁣บัญชีและความก้าวหน้าบันทึกในโทรศัพท์เครื่องนี้เท่านั้น ไม่ส่งไปที่ใด'))}
 function login(){msg.textContent='';const d=acLoad();
  const sid=el('input',{type:'text',inputmode:'numeric',autocomplete:'off',maxlength:'10',name:'sid','aria-label':'Student ID'});
  card.replaceChildren(...head(['Log in','เข้าสู่ระบบ']),
   field('Student ID','รหัสประจำตัวนักเรียน',sid),msg,
   el('button',{class:'btn cta acbig',type:'button','data-ac':'login-go',onclick:()=>{const v=sid.value.trim();const a=d.accounts.find(x=>x.sid===v);
     if(!/^\d{3,10}$/.test(v)){msg.textContent='Please type your student ID (numbers only). · กรุณากรอกรหัสประจำตัวนักเรียน (ตัวเลขเท่านั้น)';sid.focus();return}
     if(!a){msg.textContent='No account with this student ID on this phone. Please register first. · ยังไม่มีบัญชีรหัสนี้ในเครื่องนี้ กรุณาลงทะเบียนก่อน';return}
     done(a.id)}},'Log in⁣เข้าสู่ระบบ'),
   el('button',{class:'btn tx',type:'button',onclick:register},'No account? Register⁣ยังไม่มีบัญชี ลงทะเบียน'),
   el('button',{class:'btn tx',type:'button',onclick:home},'◀ Back⁣กลับ'));sid.focus()}
 function register(){msg.textContent='';
  const nick=el('input',{type:'text',autocomplete:'off',maxlength:'20',name:'nick','aria-label':'Nickname'});
  const sid=el('input',{type:'text',inputmode:'numeric',autocomplete:'off',maxlength:'10',name:'sid','aria-label':'Student ID'});
  const cls=el('select',{name:'cls','aria-label':'Class'},el('option',{value:''},'—'),...AC_CLASSES.map(c=>el('option',{value:c},c)));
  const no=el('input',{type:'number',inputmode:'numeric',min:'1',max:'60',name:'no','aria-label':'Number'});
  card.replaceChildren(...head(['Register','ลงทะเบียน']),
   field('Nickname','ชื่อเล่น',nick),field('Student ID','รหัสประจำตัวนักเรียน',sid),
   el('div',{class:'acrow'},field('Class','ห้อง',cls),field('Number','เลขที่',no)),msg,
   el('button',{class:'btn cta acbig',type:'button','data-ac':'register-go',onclick:()=>{const d=acLoad();
     const n=nick.value.trim(),s=sid.value.trim(),c=cls.value,k=parseInt(no.value,10);
     if(!n){msg.textContent='Please type your nickname. · กรุณากรอกชื่อเล่น';nick.focus();return}
     if(!/^\d{3,10}$/.test(s)){msg.textContent='Student ID: numbers only. · รหัสประจำตัวนักเรียน: ตัวเลขเท่านั้น';sid.focus();return}
     if(!c){msg.textContent='Please choose your class. · กรุณาเลือกห้อง';cls.focus();return}
     if(!(k>=1&&k<=60)){msg.textContent='Number: 1–60. · เลขที่ 1–60';no.focus();return}
     if(d.accounts.some(a=>a.sid===s)){msg.textContent='This student ID is already registered on this phone. Please log in. · รหัสนี้ลงทะเบียนในเครื่องนี้แล้ว กรุณาเข้าสู่ระบบ';return}
     const a={id:'u'+Date.now().toString(36),nick:n,sid:s,cls:c,no:k,created:new Date().toISOString()};d.accounts.push(a);
     if(!acSave(d)){msg.textContent='Cannot save on this phone. · บันทึกในเครื่องนี้ไม่ได้';return}
     done(a.id)}},'Register⁣ลงทะเบียน'),
   el('button',{class:'btn tx',type:'button',onclick:login},'Have an account? Log in⁣มีบัญชีแล้ว เข้าสู่ระบบ'),
   el('button',{class:'btn tx',type:'button',onclick:home},'◀ Back⁣กลับ'));nick.focus()}
 home()}
