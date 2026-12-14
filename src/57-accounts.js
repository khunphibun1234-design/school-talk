/* ===== Accounts on this device (owner request, 12 Dec 2026) =====
   Log in / Register / Continue as guest. LOCAL ONLY: accounts and progress stay on this phone; nothing is sent anywhere,
   no server. Register asks: academic year, nickname, student ID, class, number and a 5-digit PIN (only its hash is saved).
   Each account has its own progress: the progress keys below are swapped when another account logs in (then the page reloads).
   Research records (sanor-town-research-*) are NOT touched and are not split by account. */
const AC_KEY='sanor-town-accounts-v1';
const AC_PROG=['sanor-town-app-v1','sanor-town-avatar-v1','sanor-town-core-missions-v1','sanor-town-daily-missions-v1','sanor-town-rewards-v1'];
const AC_CLASSES=Array.from({length:15},(_,i)=>'ม.2/'+(i+1));
/* academic years (Thai B.E.), starting 2569 (owner request, 13 Dec 2026); the list grows with the calendar so a new year is always there */
const AC_YEARS=(()=>{let now=2569;try{const d=new Date(),y=d.getFullYear()+543;now=d.getMonth()>=4?y:y-1}catch(e){}const top=Math.max(2569,now)+1,a=[];for(let y=2569;y<=top;y++)a.push(String(y));return a})();
/* PIN: only a SHA-256 hash of (account id + PIN) is saved, never the PIN itself */
function acHash(m){const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const b=Array.from(new TextEncoder().encode(m)),l=b.length*8;b.push(0x80);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(Math.floor(l/Math.pow(2,8*i))&255);
 let H=[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];const r=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let o=0;o<b.length;o+=64){const w=new Array(64);for(let i=0;i<16;i++)w[i]=(b[o+4*i]<<24)|(b[o+4*i+1]<<16)|(b[o+4*i+2]<<8)|b[o+4*i+3];
  for(let i=16;i<64;i++){const s0=r(w[i-15],7)^r(w[i-15],18)^(w[i-15]>>>3),s1=r(w[i-2],17)^r(w[i-2],19)^(w[i-2]>>>10);w[i]=(w[i-16]+s0+w[i-7]+s1)|0}
  let [a,c,d,e,f,g,h,k]=H;for(let i=0;i<64;i++){const S1=r(f,6)^r(f,11)^r(f,25),ch=(f&g)^(~f&h),t1=(k+S1+ch+K[i]+w[i])|0,S0=r(a,2)^r(a,13)^r(a,22),mj=(a&c)^(a&d)^(c&d),t2=(S0+mj)|0;k=h;h=g;g=f;f=(e+t1)|0;e=d;d=c;c=a;a=(t1+t2)|0}
  H=[H[0]+a,H[1]+c,H[2]+d,H[3]+e,H[4]+f,H[5]+g,H[6]+h,H[7]+k].map(x=>x|0)}
 return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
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
 /* Welcome page (owner design, 14 Dec 2026): picture on top, logo, title, Log in / Register / Guest, privacy note */
 const ico=d=>{const sp=el('span',{class:'acico','aria-hidden':'true'});sp.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';return sp};
 const IC={book:'<path d="M2 5a2 2 0 0 1 2-2h5a3 3 0 0 1 3 3v15a2 2 0 0 0-2-2H2z"/><path d="M22 5a2 2 0 0 0-2-2h-5a3 3 0 0 0-3 3v15a2 2 0 0 1 2-2h8z"/>',login:'<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/>',
  reg:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/><path d="M19 8v6M16 11h6"/>',
  lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1"/>'};
 function home(){msg.textContent='';wrap.classList.add('achome');
  const big=(cls,act,icon,en,th,fn)=>el('button',{class:'btn acbig acwbtn '+cls,type:'button','data-ac':act,onclick:fn},ico(IC[icon]),el('span',{class:'acwt'},el('b',{},en),el('small',{},th)));
  card.replaceChildren(
   el('div',{class:'acwhero'},el('img',{src:'img/welcome-hero.jpg',alt:'A student waves and says Hello in front of the school.',width:'851',height:'650'})),
   el('div',{class:'acwbody'},
    el('div',{class:'acwlogo'},el('img',{src:'img/sanor-town-logo-light.png',alt:'School Talk',width:'120',height:'117'})),
    el('h2',{},'Welcome to School Talk'),el('p',{class:'acsub'},'ยินดีต้อนรับสู่ School Talk'),el('p',{class:'acschool'},'Phibunmangsahan School'),
    big('cta','login','login','Log in','เข้าสู่ระบบ',login),
    big('acsec','register','reg','Register','ลงทะเบียน',register),
    el('button',{class:'btn tx acguest',type:'button','data-ac':'guest',onclick:()=>done('guest')},'Continue as guest⁣เข้าใช้โดยไม่มีบัญชี'),
    el('button',{class:'btn acguide',type:'button','data-ac':'guide',onclick:guide},ico(IC.book),el('span',{},'How to register⁣วิธีลงทะเบียน / คู่มือการใช้งาน')),
    el('div',{class:'acwfoot'},ico(IC.lock),el('p',{class:'acnote'},'Your account and progress are saved on this phone only. Nothing is sent anywhere.⁣บัญชีและความก้าวหน้าบันทึกในโทรศัพท์เครื่องนี้เท่านั้น ไม่ส่งไปที่ใด'))))}
 const pinIn=(name,lab)=>el('input',{type:'password',inputmode:'numeric',autocomplete:'off',maxlength:'5',pattern:'[0-9]*',name,'aria-label':lab});
 const pinOK=v=>/^\d{5}$/.test(v);
 /* picture-on-top layout shared by Welcome and Log in */
 const heroPage=(img,w,h,alt,title,th,...rest)=>{wrap.classList.add('achome');wrap.classList.remove('acreg');return [
   el('div',{class:'acwhero'},el('img',{src:img,alt,width:String(w),height:String(h),style:'aspect-ratio:'+w+'/'+h})),
   el('div',{class:'acwbody'},el('div',{class:'acwlogo'},el('img',{src:'img/sanor-town-logo-light.png',alt:'School Talk',width:'120',height:'117'})),
    el('h2',{},title),el('p',{class:'acsub'},th),el('p',{class:'acschool'},'Phibunmangsahan School'),...rest)]};
 IC.user='<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>';
 IC.eye='<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
 IC.eyeoff='<path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>';
 const iconIn=(icon,input,eye)=>{const box=el('div',{class:'acin'},ico(IC[icon]),input);
  if(eye){const t=el('button',{class:'acieye',type:'button','aria-label':'Show PIN','data-ac':'pin-eye'});t.append(ico(IC.eye));
   t.onclick=()=>{const show=input.type==='password';input.type=show?'text':'password';t.setAttribute('aria-label',show?'Hide PIN':'Show PIN');t.replaceChildren(ico(show?IC.eyeoff:IC.eye))};box.append(t)}
  return box};
 /* registration guide, opened from the Welcome page (14 Dec 2026) */
 function guide(){wrap.classList.remove('achome','acreg');msg.textContent='';
  const step=(n,t)=>el('li',{class:'acgstep'},el('span',{class:'acgn','aria-hidden':'true'},String(n)),el('div',{},t));
  const tip=t=>el('li',{},t);
  card.replaceChildren(...head(['How to register','วิธีลงทะเบียนและใช้งาน']),
   el('div',{class:'acguidebox'},
    el('h3',{},'First time⁣ใช้ครั้งแรก'),
    el('ol',{class:'acgsteps'},
     step(1,'Tap Register.⁣กดปุ่ม Register (ลงทะเบียน) ที่หน้าแรก'),
     step(2,'Choose the academic year. Type your nickname, student ID, class and number.⁣เลือกปีการศึกษา กรอกชื่อเล่น รหัสประจำตัวนักเรียน ห้อง และเลขที่'),
     step(3,'Make a 5-digit PIN and type it again. Remember your PIN.⁣ตั้งรหัส PIN ตัวเลข 5 หลัก แล้วกรอกซ้ำอีกครั้ง จำรหัสไว้ให้ดี'),
     step(4,'Tap Register. You can start right away.⁣กด Register แล้วเริ่มใช้งานได้ทันที')),
    el('h3',{},'Next time⁣ครั้งต่อไป'),
    el('p',{},'Tap Log in. Type your student ID and PIN.⁣กด Log in แล้วกรอกรหัสประจำตัวนักเรียนและ PIN'),
    el('h3',{},'Forgot your PIN?⁣ลืมรหัส PIN'),
    el('p',{},'On the Log in page, tap Forgot PIN? Type your student ID, nickname, class and number. Then make a new PIN.⁣ที่หน้า Log in กด Forgot PIN? กรอกรหัสประจำตัวนักเรียน ชื่อเล่น ห้อง และเลขที่ให้ตรงกับตอนลงทะเบียน แล้วตั้ง PIN ใหม่'),
    el('h3',{},'Good to know⁣ควรรู้'),
    el('ul',{class:'acgtips'},
     tip('Your account is on this phone only. On another phone, register again. Your progress does not move.⁣บัญชีอยู่ในโทรศัพท์เครื่องนี้เท่านั้น ถ้าใช้เครื่องอื่นต้องลงทะเบียนใหม่ และความก้าวหน้าไม่ย้ายตามไป'),
     tip('One phone can have many accounts. Each account has its own progress.⁣โทรศัพท์หนึ่งเครื่องมีได้หลายบัญชี ความก้าวหน้าแยกกัน'),
     tip('Do not tell anyone your PIN.⁣อย่าบอกรหัส PIN ให้คนอื่นรู้'),
     tip('If you clear the browser data or remove the app, your account and progress will be deleted.⁣ถ้าล้างข้อมูลเบราว์เซอร์หรือลบแอปออก บัญชีและความก้าวหน้าจะหายไป'),
     tip('Continue as guest: use the app without an account.⁣Continue as guest: เข้าใช้ได้โดยไม่มีบัญชี'))),
   el('button',{class:'btn cta acbig',type:'button','data-ac':'guide-register',onclick:register},'Register now⁣ลงทะเบียนเลย'),
   el('button',{class:'btn tx',type:'button',onclick:home},'◀ Back⁣กลับ'));card.parentNode.scrollTop=0}
 function login(){msg.textContent='';const d=acLoad();
  const sid=el('input',{type:'text',inputmode:'numeric',autocomplete:'off',maxlength:'10',name:'sid','aria-label':'Student ID'});
  const pin=pinIn('pin','PIN');
  const go=()=>{const v=sid.value.trim(),p=pin.value.trim();const a=d.accounts.find(x=>x.sid===v);
     if(!/^\d{3,10}$/.test(v)){msg.textContent='Please type your student ID (numbers only). · กรุณากรอกรหัสประจำตัวนักเรียน (ตัวเลขเท่านั้น)';sid.focus();return}
     if(!a){msg.textContent='No account with this student ID on this phone. Please register first. · ยังไม่มีบัญชีรหัสนี้ในเครื่องนี้ กรุณาลงทะเบียนก่อน';return}
     if(!a.pin){setPin(a);return}/* account made before PINs (12 Dec): set a PIN now */
     if(!pinOK(p)){msg.textContent='PIN: 5 numbers. · รหัส PIN ตัวเลข 5 หลัก';pin.focus();return}
     if(acHash(a.id+'|'+p)!==a.pin){msg.textContent='Wrong PIN. Please try again. · รหัส PIN ไม่ถูกต้อง ลองใหม่อีกครั้ง';pin.value='';pin.focus();return}
     done(a.id)};
  pin.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
  card.replaceChildren(...heroPage('img/login-hero.jpg',852,525,'Two students smile in front of the school.','Log in','เข้าสู่ระบบ',
   field('Student ID','รหัสประจำตัวนักเรียน',iconIn('user',sid)),field('PIN (5 digits)','รหัส PIN 5 หลัก',iconIn('lock',pin,true)),msg,
   el('button',{class:'btn cta acbig',type:'button','data-ac':'login-go',onclick:go},'Log in⁣เข้าสู่ระบบ'),
   el('button',{class:'btn tx',type:'button','data-ac':'forgot',onclick:forgot},'Forgot PIN?⁣ลืมรหัส PIN'),
   el('button',{class:'btn tx',type:'button',onclick:register},'No account? Register⁣ยังไม่มีบัญชี ลงทะเบียน'),
   el('button',{class:'btn tx',type:'button',onclick:home},'◀ Back⁣กลับ')));sid.focus()}
 /* set (or reset) the PIN of account a */
 function setPin(a,title){wrap.classList.remove('achome','acreg');msg.textContent='';const p1=pinIn('pin1','New PIN'),p2=pinIn('pin2','Type the PIN again');
  card.replaceChildren(...head(title||['Set your PIN','ตั้งรหัส PIN']),el('p',{class:'acsub'},a.nick+' · '+a.cls+' No. '+a.no),
   field('New PIN (5 digits)','รหัส PIN ใหม่ 5 หลัก',p1),field('Type the PIN again','กรอกรหัส PIN อีกครั้ง',p2),msg,
   el('button',{class:'btn cta acbig',type:'button','data-ac':'pin-go',onclick:()=>{const v1=p1.value.trim(),v2=p2.value.trim();
     if(!pinOK(v1)){msg.textContent='PIN: 5 numbers. · รหัส PIN ตัวเลข 5 หลัก';p1.focus();return}
     if(v1!==v2){msg.textContent='The two PINs are not the same. · รหัส PIN ทั้งสองช่องไม่ตรงกัน';p2.value='';p2.focus();return}
     const d=acLoad(),x=d.accounts.find(y=>y.id===a.id);if(!x)return home();x.pin=acHash(x.id+'|'+v1);
     if(!acSave(d)){msg.textContent='Cannot save on this phone. · บันทึกในเครื่องนี้ไม่ได้';return}
     done(x.id)}},'Save PIN⁣บันทึกรหัส PIN'),
   el('button',{class:'btn tx',type:'button',onclick:home},'◀ Back⁣กลับ'));p1.focus()}
 /* forgot PIN: the same student ID, nickname, class and number as at registration → set a new PIN */
 function forgot(){wrap.classList.remove('achome','acreg');msg.textContent='';
  const sid=el('input',{type:'text',inputmode:'numeric',autocomplete:'off',maxlength:'10',name:'sid','aria-label':'Student ID'});
  const nick=el('input',{type:'text',autocomplete:'off',maxlength:'20',name:'nick','aria-label':'Nickname'});
  const cls=el('select',{name:'cls','aria-label':'Class'},el('option',{value:''},'—'),...AC_CLASSES.map(c=>el('option',{value:c},c)));
  const no=el('input',{type:'number',inputmode:'numeric',min:'1',max:'60',name:'no','aria-label':'Number'});
  card.replaceChildren(...head(['Forgot PIN','ลืมรหัส PIN']),el('p',{class:'acnote'},'Type the same details you used to register.⁣กรอกข้อมูลเดียวกับตอนลงทะเบียน'),
   field('Student ID','รหัสประจำตัวนักเรียน',sid),field('Nickname','ชื่อเล่น',nick),el('div',{class:'acrow'},field('Class','ห้อง',cls),field('Number','เลขที่',no)),msg,
   el('button',{class:'btn cta acbig',type:'button','data-ac':'forgot-go',onclick:()=>{const d=acLoad(),a=d.accounts.find(x=>x.sid===sid.value.trim());
     if(!a||a.nick.toLowerCase()!==nick.value.trim().toLowerCase()||a.cls!==cls.value||a.no!==parseInt(no.value,10)){msg.textContent='These details do not match an account on this phone. · ข้อมูลไม่ตรงกับบัญชีในเครื่องนี้';return}
     setPin(a,['Set a new PIN','ตั้งรหัส PIN ใหม่'])}},'Next ▶⁣ต่อไป'),
   el('button',{class:'btn tx',type:'button',onclick:login},'◀ Back⁣กลับ'));sid.focus()}
 function register(){wrap.classList.remove('achome','acreg');msg.textContent='';
  const nick=el('input',{type:'text',autocomplete:'off',maxlength:'20',name:'nick','aria-label':'Nickname'});
  const sid=el('input',{type:'text',inputmode:'numeric',autocomplete:'off',maxlength:'10',name:'sid','aria-label':'Student ID'});
  const cls=el('select',{name:'cls','aria-label':'Class'},el('option',{value:''},'—'),...AC_CLASSES.map(c=>el('option',{value:c},c)));
  const no=el('input',{type:'number',inputmode:'numeric',min:'1',max:'60',name:'no','aria-label':'Number'});
  const p1=pinIn('pin1','PIN'),p2=pinIn('pin2','Type the PIN again');
  const yr=el('select',{name:'year','aria-label':'Academic year'},...AC_YEARS.map(y=>el('option',{value:y},y)));
  card.replaceChildren(...heroPage('img/register-hero.jpg',887,420,'A smiling student with a school bag in front of the school.','Register','ลงทะเบียน',
   field('Academic year','ปีการศึกษา',yr),field('Nickname','ชื่อเล่น',nick),field('Student ID','รหัสประจำตัวนักเรียน',sid),
   el('div',{class:'acrow'},field('Class','ห้อง',cls),field('Number','เลขที่',no)),
   field('PIN (5 digits)','รหัส PIN 5 หลัก',iconIn('lock',p1,true)),field('Type the PIN again','กรอกรหัส PIN อีกครั้ง',iconIn('lock',p2,true)),msg,
   el('button',{class:'btn cta acbig',type:'button','data-ac':'register-go',onclick:()=>{const d=acLoad();
     const n=nick.value.trim(),s=sid.value.trim(),c=cls.value,k=parseInt(no.value,10),v1=p1.value.trim(),v2=p2.value.trim(),yy=yr.value;
     if(!AC_YEARS.includes(yy)){msg.textContent='Please choose the academic year. · กรุณาเลือกปีการศึกษา';yr.focus();return}
     if(!n){msg.textContent='Please type your nickname. · กรุณากรอกชื่อเล่น';nick.focus();return}
     if(!/^\d{3,10}$/.test(s)){msg.textContent='Student ID: numbers only. · รหัสประจำตัวนักเรียน: ตัวเลขเท่านั้น';sid.focus();return}
     if(!c){msg.textContent='Please choose your class. · กรุณาเลือกห้อง';cls.focus();return}
     if(!(k>=1&&k<=60)){msg.textContent='Number: 1–60. · เลขที่ 1–60';no.focus();return}
     if(!pinOK(v1)){msg.textContent='PIN: 5 numbers. · รหัส PIN ตัวเลข 5 หลัก';p1.focus();return}
     if(v1!==v2){msg.textContent='The two PINs are not the same. · รหัส PIN ทั้งสองช่องไม่ตรงกัน';p2.value='';p2.focus();return}
     if(d.accounts.some(a=>a.sid===s)){msg.textContent='This student ID is already registered on this phone. Please log in. · รหัสนี้ลงทะเบียนในเครื่องนี้แล้ว กรุณาเข้าสู่ระบบ';return}
     const id='u'+Date.now().toString(36);const a={id,year:yy,nick:n,sid:s,cls:c,no:k,pin:acHash(id+'|'+v1),created:new Date().toISOString()};d.accounts.push(a);
     if(!acSave(d)){msg.textContent='Cannot save on this phone. · บันทึกในเครื่องนี้ไม่ได้';return}
     done(a.id)}},'Register⁣ลงทะเบียน'),
   el('button',{class:'btn tx',type:'button',onclick:login},'Have an account? Log in⁣มีบัญชีแล้ว เข้าสู่ระบบ'),
   el('button',{class:'btn tx',type:'button',onclick:home},'◀ Back⁣กลับ')));wrap.classList.add('acreg');nick.focus()}
 home()}
