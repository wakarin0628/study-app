
(()=>{
const DEMO={id:'ST-DEMO01',name:'テスト花子'};
let fb,db,user,pairs=[],open='',msgs={},subs={},stopPairs,status='';
const on=()=>page()=='online';
const redraw=()=>{if(on()&&!['oid','om','mail','pass'].includes(document.activeElement?.id))views.online()};
const say=t=>{status=t;const p=$('#os');if(p)p.textContent=t};
const fail=e=>say('エラー：'+(e.code||e.message));
window.notify=async(title,body)=>{try{if(!('Notification'in window)||Notification.permission!='granted')return false;const r=await navigator.serviceWorker.ready;await r.showNotification(title,{body,icon:'icon-192.png'});return true}catch(e){return false}};
async function start(){
if(!window.FIREBASE_CONFIG)return;
try{
const v='https://www.gstatic.com/firebasejs/10.14.1/firebase-';
const [a,au,fs]=await Promise.all(['app','auth','firestore'].map(n=>import(v+n+'.js')));
fb={...au,...fs};
const app=a.initializeApp(window.FIREBASE_CONFIG);
fb.auth=au.getAuth(app);
db=fs.getFirestore(app);
au.onAuthStateChanged(fb.auth,async u=>{
user=u;
stopPairs?.();
Object.values(subs).forEach(f=>f());
subs={};msgs={};pairs=[];
if(u){
try{
await fb.setDoc(fb.doc(db,'ids',d.id),{uid:u.uid,name:d.name||u.displayName||u.email||'名前なし'});
stopPairs=fb.onSnapshot(fb.query(fb.collection(db,'pairs'),fb.where('members','array-contains',u.uid)),s=>{
pairs=s.docs.map(x=>({key:x.id,...x.data()}));
pairs.filter(p=>p.status=='ok').forEach(listen);
redraw();
},fail);
}catch(e){fail(e)}
}
redraw();
});
}catch(e){fail(e)}
}
const other=p=>p.names[p.members.find(x=>x!=user.uid)]||'友達';
function listen(p){
if(subs[p.key])return;
let first=true;
subs[p.key]=fb.onSnapshot(fb.query(fb.collection(db,'pairs',p.key,'msgs'),fb.orderBy('at')),s=>{
msgs[p.key]=s.docs.map(x=>x.data());
if(!first)s.docChanges().forEach(c=>{
const x=c.doc.data();
if(c.type=='added'&&x.from!=user.uid)notify(other(p),x.text);
});
first=false;
redraw();
},fail);
}
async function request(raw){
const id=raw.toUpperCase().match(/ST-[A-Z0-9]+/)?.[0];
if(!id)return say('IDの形が違います。');
if(id==d.id)return say('これは自分のIDです。');
if(id==DEMO.id){
d.demoFriend=d.demoFriend||[];
save();
say('テスト花子を追加しました（架空の友達）。');
return views.online();
}
if(!user)return say('本物の友達の追加には、先にログインが必要です。');
try{
const s=await fb.getDoc(fb.doc(db,'ids',id));
if(!s.exists())return say('そのIDは見つかりません。');
const to=s.data(),members=[user.uid,to.uid].sort(),key=members.join('_');
if(pairs.some(p=>p.key==key))return say('すでに申請済みか、友達です。');
await fb.setDoc(fb.doc(db,'pairs',key),{
members,from:user.uid,status:'req',
names:{[user.uid]:d.name||user.displayName||user.email||'名前なし',[to.uid]:to.name}
});
say('申請しました。');
}catch(e){fail(e)}
}
function scan(f){
const im=new Image(),u=URL.createObjectURL(f);
im.onerror=()=>say('画像を開けませんでした。');
im.onload=()=>{
URL.revokeObjectURL(u);
const z=Math.min(1,1200/Math.max(im.width,im.height)),c=document.createElement('canvas');
c.width=im.width*z;c.height=im.height*z;
const x=c.getContext('2d');
x.drawImage(im,0,0,c.width,c.height);
const r=window.jsQR?.(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);
r?request(r.data):say('QRコードを読み取れませんでした。');
};
im.src=u;
}
async function send(text){
if(open==DEMO.id){
d.demoFriend.push({me:1,text});
save();
views.online();
setTimeout(()=>{
const t='届いたよ！「'+text+'」';
d.demoFriend.push({text:t});
save();
notify(DEMO.name,t);
redraw();
},5000);
return;
}
try{
await fb.addDoc(fb.collection(db,'pairs',open,'msgs'),{from:user.uid,text,at:Date.now()});
}catch(e){fail(e)}
}
views.online=()=>{
const p=pairs.find(x=>x.key==open),demo=open==DEMO.id;
if(open&&(p||demo)){
const list=demo?d.demoFriend:(msgs[open]||[]).map(x=>({me:x.from==user.uid,text:x.text}));
m.innerHTML=`<button id="ob">‹ 戻る</button><h1>${esc(demo?DEMO.name:other(p))}</h1>${list.map(x=>`<div class="msg${x.me?' me_':''}"><span class="bb">${esc(x.text)}</span></div>`).join('')}<form><input id="om" placeholder="メッセージ" required maxlength="300"><button>送る</button></form><p id="os">${esc(status)}</p>`;
$('#ob').onclick=()=>{open='';views.online()};
$('form').onsubmit=e=>{e.preventDefault();const t=$('#om').value;document.activeElement.blur();send(t)};
return;
}
const perm='Notification'in window?{granted:'許可済み',denied:'ブロック中',default:'未設定'}[Notification.permission]:'このブラウザは非対応';
m.innerHTML=`<a class="back" href="#friends">‹ 友達に戻る</a><h1>接続テスト</h1><p id="os" role="status">${esc(status)}</p>
<h2>Google連携</h2>
${!window.FIREBASE_CONFIG?'<p class="tip">未設定です。READMEの手順で firebase-config.js を編集してください。</p>':user?`<p>${esc(user.email||'ログイン中')}</p><button id="out">ログアウト</button>`:`<button id="in" class="go">Googleでログイン</button>
<h3>メールアドレスでログイン</h3>
<input id="mail" type="email" placeholder="メールアドレス" autocomplete="email">
<input id="pass" type="password" placeholder="パスワード" autocomplete="current-password">
<button id="mailIn">ログイン</button>
<button id="mailUp">新規登録</button>`}
<h2>スマホの通知</h2><p>状態：${perm}</p><button id="nt">5秒後にテスト通知</button>
<h2>友達追加</h2><p>自分のID：${esc(d.id)}</p><button data-copy="${esc(link())}">自分のリンクをコピー</button> <button id="qrme">QRコード</button><div id="qrbox"></div><form><input id="oid" placeholder="友達のIDかリンク" required value="${esc(window.invite||'')}"><button>申請</button></form><label class="scan">📷 QRコードの写真を読み取る<input type="file" id="of" accept="image/*" hidden></label>
<h2>友達</h2>${d.demoFriend?`<button class="row" data-o="${DEMO.id}">テスト花子（架空）</button>`:''}${user?pairs.map(p=>p.status=='ok'?`<button class="row" data-o="${esc(p.key)}">${esc(other(p))}</button>`:`<div class="row"><span>${esc(other(p))}<small>${p.from==user.uid?'申請中':'申請が来ています'}</small></span>${p.from==user.uid?'':`<button data-ok="${esc(p.key)}">承認</button>`}</div>`).join(''):''}`;
if($('#in'))$('#in').onclick=()=>fb?fb.signInWithPopup(fb.auth,new fb.GoogleAuthProvider()).catch(fail):say('読み込み中です。少し待ってください。');
if($('#mailIn'))$('#mailIn').onclick=()=>{
const email=$('#mail').value.trim(),pass=$('#pass').value;
if(!email||!pass)return say('メールアドレスとパスワードを入力してください。');
fb.signInWithEmailAndPassword(fb.auth,email,pass).catch(fail);
};
if($('#mailUp'))$('#mailUp').onclick=()=>{
const email=$('#mail').value.trim(),pass=$('#pass').value;
if(!email||!pass)return say('メールアドレスとパスワードを入力してください。');
if(pass.length<6)return say('パスワードは6文字以上にしてください。');
fb.createUserWithEmailAndPassword(fb.auth,email,pass).catch(fail);
};
if($('#out'))$('#out').onclick=()=>fb.signOut(fb.auth);
$('#nt').onclick=async()=>{
if(!('Notification'in window))return say('通知に対応していません。');
if(await Notification.requestPermission()!='granted')return say('通知が許可されていません。');
say('5秒後に通知します。ホーム画面に戻って確認してください。');
setTimeout(async()=>{if(!await notify('勉強アプリ','テスト通知です'))say('通知を出せませんでした。')},5000);
};
$('#qrme').onclick=()=>{
try{
const q=qrcode(0,'M');
q.addData(link());q.make();
$('#qrbox').innerHTML='<div style="background:#fff;width:220px;margin:8px 0">'+q.createSvgTag({cellSize:5,margin:16,scalable:true})+'</div>';
}catch(e){say('QRコードを作れませんでした。')}
};
$('form').onsubmit=e=>{
e.preventDefault();
window.invite='';
const v=$('#oid').value;
document.activeElement.blur();
request(v);
};
$('#of').onchange=e=>e.target.files[0]&&scan(e.target.files[0]);
m.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{open=b.dataset.o;views.online()});
m.querySelectorAll('[data-ok]').forEach(b=>b.onclick=()=>fb.updateDoc(fb.doc(db,'pairs',b.dataset.ok),{status:'ok'}).catch(fail));
};
window.invite=new URLSearchParams(location.search).get('id')||'';
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
if(window.invite)location.hash='online';
show();
start();
})();
