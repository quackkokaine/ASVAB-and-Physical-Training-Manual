/* Shared: subject checklist (top right, under the study timer) + ASVAB-style "Test your skills" quiz.
   Page setup: <script src="../quiz.js" data-key="math" data-label="..." data-pace="70" defer></script>
   Question sources: window.QUIZ_SRC = {ids:[...], gen:function(id){...}}  (generators)  or  window.PQ_BANK (bank files). */
(function(){
var SCR=document.currentScript;
var KEY=(SCR&&SCR.getAttribute('data-key'))||'page';
var LABEL=(SCR&&SCR.getAttribute('data-label'))||'ASVAB';
var PACE=Number(SCR&&SCR.getAttribute('data-pace'))||60;
var STORE='asvab-check-v1';
var ri=function(a,b){return Math.floor(Math.random()*(b-a+1))+a};
var shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=ri(0,i),t=a[i];a[i]=a[j];a[j]=t}return a};
function load(){try{return JSON.parse(localStorage.getItem(STORE))||{}}catch(e){return {}}}
function save(o){try{localStorage.setItem(STORE,JSON.stringify(o))}catch(e){}}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}

function init(){
  var SRC=window.QUIZ_SRC,BANK=window.PQ_BANK,subjects=[],gens={};
  function title(id){var s=document.getElementById(id),h=s&&s.querySelector('h3');if(!h)return id;var c=h.cloneNode(true);c.querySelectorAll('.tag').forEach(function(t){t.remove()});return c.textContent.replace(/\s+/g,' ').trim()||id}
  if(SRC){SRC.ids.forEach(function(id){if(document.getElementById(id)){subjects.push({id:id,title:title(id)});gens[id]=function(){return SRC.gen(id)}}})}
  else if(BANK){Object.keys(BANK).forEach(function(id){
    var list=(BANK[id]||[]).filter(function(e){return e.type!=='text'});
    if(!list.length||!document.getElementById(id))return;
    subjects.push({id:id,title:title(id)});
    gens[id]=function(){
      for(var k=0;k<10;k++){
        var en=list[ri(0,list.length-1)];
        var w=en.w?en.w.slice():shuffle((en.pool||[]).filter(function(x){return x!==en.a}));
        var seen={};seen[en.a]=1;w=w.filter(function(x){if(seen[x])return false;seen[x]=1;return true});
        if(w.length<3)continue;
        var ch=shuffle([en.a].concat(w.slice(0,3)));
        return {q:en.q,p:en.p||'',vis:en.img?'<img src="'+en.img+'" alt="">':'',choices:ch,answer:ch.indexOf(en.a),expl:en.e||''};
      }
      return null;
    };
  })}
  if(!subjects.length)return;

  var checked=load();
  var ck=function(id){return !!checked[KEY+':'+id]};
  var count=function(){return subjects.filter(function(s){return ck(s.id)}).length};

  /* ---------- styles ---------- */
  var st=document.createElement('style');
  st.textContent=
'.ckl{position:fixed;top:calc(21px + env(safe-area-inset-top,0px));right:112px;z-index:66;transition:opacity .3s}\n'
+'html.scrolled .ckl:not(.open){opacity:.6}\n'
+'.ckl-b{display:flex;align-items:center;gap:6px;height:30px;padding:0 10px;white-space:nowrap;border:1px solid var(--line);border-radius:999px;background:rgba(120,120,125,.18);color:var(--ink);font:600 12.5px system-ui,sans-serif;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}\n'
+'.ckl-b{color:var(--band-ink,#fff);border-color:rgba(255,255,255,.35)}html.scrolled .ckl-b{color:var(--ink);border-color:var(--line)}\n.ckl-b:hover{border-color:var(--accent)}\n'
+'.ckl-b svg{width:14px;height:14px}\n'
+'.ckl-p{position:fixed;top:calc(62px + env(safe-area-inset-top,0px));right:max(12px,env(safe-area-inset-right,0px));width:min(310px,calc(100vw - 24px));max-height:calc(100vh - 150px);max-height:calc(100dvh - 150px);overflow:auto;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--surface);background:color-mix(in srgb,var(--surface) 90%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);box-shadow:0 8px 28px rgba(0,0,0,.28);color:var(--ink)}\n'
+'.ckl-p[hidden]{display:none}\n'
+'.ckl-h{margin:0 0 2px;font-size:14px;font-weight:700}\n'
+'.ckl-s{margin:0 0 8px;font-size:12.5px;color:var(--muted);line-height:1.4}\n'
+'.ckl-tools{display:flex;gap:8px;margin-bottom:8px}\n'
+'.ckl-tools button{font:600 12px system-ui,sans-serif;padding:4px 10px;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--accent);cursor:pointer}\n'
+'.ckl-l{display:flex;flex-direction:column;gap:2px}\n'
+'.ckl-l label{display:flex;align-items:flex-start;gap:9px;padding:6px 4px;border-radius:6px;font-size:13.5px;line-height:1.35;cursor:pointer}\n'
+'.ckl-l label:hover{background:var(--accent-bg)}\n'
+'.ckl-l input{flex:none;width:18px;height:18px;margin:1px 0 0;accent-color:var(--accent)}\n'
+'.ckl-go{width:100%;margin-top:10px;min-height:40px;border:2px solid var(--accent);border-radius:6px;background:var(--accent);color:var(--bg);font:700 14px system-ui,sans-serif;cursor:pointer}\n'
+'.ckl-go:disabled,.ts-go:disabled{opacity:.45;cursor:not-allowed}\n'
+'.ts{margin:36px 0 12px;padding:22px 20px;border:1px solid var(--line);border-left:4px solid var(--accent);border-radius:8px;background:var(--surface)}\n'
+'.ts h3{margin:0 0 6px;font-size:22px}\n'
+'.ts p{margin:0 0 12px;line-height:1.55;color:var(--muted)}\n'
+'.ts-go{min-height:48px;padding:10px 26px;border:2px solid var(--accent);border-radius:6px;background:var(--accent);color:var(--bg);font:700 16px system-ui,sans-serif;cursor:pointer}\n'
+'.ts-n{display:block;margin-top:10px;font-size:13.5px;color:var(--muted)}\n'
/* test overlay */
+'html.qz-open{overflow:hidden}\n'
+'.qz{position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font-family:inherit}\n'
+'.qz-top{flex:none;display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px max(16px,env(safe-area-inset-right,0px)) 10px max(16px,env(safe-area-inset-left,0px));padding-top:calc(10px + env(safe-area-inset-top,0px));background:var(--band,#26282b);color:var(--band-ink,#fff)}\n'
+'.qz-ttl{flex:1 1 160px;min-width:0;font-weight:700;font-size:15px;letter-spacing:.02em}\n'
+'.qz-clock{font:700 16px ui-monospace,Menlo,Consolas,monospace;padding:4px 10px;border:1px solid rgba(255,255,255,.35);border-radius:6px}\n'
+'.qz-clock.low{color:#ff8a7a;border-color:#ff8a7a}\n'
+'.qz button{font:inherit;cursor:pointer}\n'
+'.qz-x{padding:6px 12px;border:1px solid rgba(255,255,255,.4);border-radius:6px;background:transparent;color:inherit;font-size:14px;font-weight:600}\n'
+'.qz-bar{flex:none;height:5px;background:var(--line)}\n.qz-bar i{display:block;height:100%;width:0;background:var(--accent);transition:width .25s}\n'
+'.qz-main{flex:1;overflow:auto;-webkit-overflow-scrolling:touch}\n'
+'.qz-in{max-width:760px;margin:0 auto;padding:22px max(16px,env(safe-area-inset-right,0px)) 30px max(16px,env(safe-area-inset-left,0px))}\n'
+'.qz-no{margin:0 0 12px;font-size:12.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}\n'
+'.qz-pass{background:var(--hl);border-left:3px solid var(--accent);padding:14px 16px;margin:0 0 16px;font-size:16px;line-height:1.65}\n'
+'.qz-vis{margin:0 0 14px;display:flex;justify-content:center}\n.qz-vis svg{width:100%;max-width:320px;height:auto;overflow:visible}\n.qz-vis img{max-width:min(100%,280px);max-height:220px;object-fit:contain;background:#fff;border-radius:6px;padding:8px}\n'
+'.qz-q{margin:0 0 18px;font-size:19px;line-height:1.55}\n'
+'.qz-ch{display:flex;flex-direction:column;gap:10px}\n'
+'.qz-c{display:flex;align-items:center;gap:14px;text-align:left;min-height:52px;padding:10px 14px;border:2px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font-size:17px;line-height:1.4}\n'
+'.qz-c:hover{border-color:var(--accent)}\n'
+'.qz-b{flex:none;width:32px;height:32px;border-radius:50%;border:2px solid var(--muted);display:grid;place-items:center;font-size:14px;font-weight:700;color:var(--muted)}\n'
+'.qz-c.sel{border-color:var(--accent);background:var(--accent-bg)}\n.qz-c.sel .qz-b{background:var(--accent);border-color:var(--accent);color:var(--bg)}\n'
+'.qz-foot{flex:none;border-top:1px solid var(--line);background:var(--surface);padding:10px max(16px,env(safe-area-inset-right,0px)) calc(10px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}\n'
+'.qz-nav{max-width:760px;margin:0 auto;display:flex;gap:10px;align-items:center}\n'
+'.qz-btn{min-height:44px;padding:8px 18px;border:2px solid var(--accent);border-radius:6px;background:transparent;color:var(--accent);font-weight:700;font-size:15px}\n'
+'.qz-btn.pri{background:var(--accent);color:var(--bg)}\n.qz-btn:disabled{opacity:.4;cursor:default}\n.qz-sp{flex:1}\n'
+'.qz-grid{max-width:760px;margin:0 auto 10px;display:flex;flex-wrap:nowrap;gap:6px;overflow-x:auto;padding-bottom:4px}.qz-g{flex:none}\n'
+'.qz-g{min-width:36px;height:36px;padding:0 6px;border:2px solid var(--line);border-radius:6px;background:var(--bg);color:var(--muted);font-weight:700;font-size:13px}\n'
+'.qz-g.done{background:var(--accent-bg);border-color:var(--accent);color:var(--ink)}\n.qz-g.cur{outline:2px solid var(--ink);outline-offset:1px}\n'
+'.qz-warn{max-width:760px;margin:0 auto 10px;padding:12px 14px;border:2px solid var(--accent);border-radius:8px;background:var(--accent-bg);line-height:1.5}\n.qz-warn .qz-nav{margin-top:10px}\n'
+'.qz-score{margin:0 0 4px;font-size:44px;font-weight:800;line-height:1.1}\n.qz-pct{margin:0 0 18px;font-size:17px;color:var(--muted)}\n'
+'.qz-tab{width:100%;border-collapse:collapse;margin:0 0 22px;font-size:15px}\n.qz-tab th,.qz-tab td{padding:8px 10px;border-bottom:1px solid var(--line);text-align:left}\n.qz-tab th{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}\n'
+'.qz-rev{margin:0 0 14px;padding:14px 16px;border:1px solid var(--line);border-left:4px solid var(--muted);border-radius:8px;background:var(--surface)}\n.qz-rev.ok{border-left-color:var(--good)}\n.qz-rev.bad{border-left-color:#c0392b}\n'
+'.qz-rev .qz-q{font-size:16px;margin:0 0 8px}\n.qz-rev p{margin:4px 0;font-size:15px;line-height:1.5}\n.qz-rev .lab{font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}\n'
+'.qz-fil{display:flex;gap:8px;margin:0 0 14px;flex-wrap:wrap}\n'
+'@media(max-width:520px){.qz-q{font-size:17.5px}.qz-c{font-size:16px}}\n';
  document.head.appendChild(st);

  /* ---------- checklist ---------- */
  var box=document.createElement('div');box.className='ckl';
  box.innerHTML='<button type="button" class="ckl-b" aria-expanded="false" aria-label="Open subject checklist"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 12.5l3 3 5-6"/></svg><span class="ckl-t"></span></button>'
   +'<div class="ckl-p" hidden><p class="ckl-h">Subjects I feel confident in</p><p class="ckl-s">Check what you have finished. Your quiz uses only the checked subjects.</p><div class="ckl-tools"><button type="button" data-a="all">Check all</button><button type="button" data-a="none">Clear</button></div><div class="ckl-l"></div><button type="button" class="ckl-go">Test your skills</button></div>';
  var btn=box.querySelector('.ckl-b'),panel=box.querySelector('.ckl-p'),list=box.querySelector('.ckl-l'),lt=box.querySelector('.ckl-t'),go=box.querySelector('.ckl-go');
  list.innerHTML=subjects.map(function(s,i){return '<label><input type="checkbox" data-id="'+s.id+'"><span>'+esc(s.title)+'</span></label>'}).join('');
  document.body.appendChild(box);

  /* ---------- test-your-skills section ---------- */
  var ts=document.createElement('section');ts.className='ts';ts.id='testskills';
  ts.innerHTML='<h3>Test your skills</h3><p>Take a mixed practice test built from the subjects you checked off in the checklist (top right). Questions are shuffled together and shown one at a time with lettered choices, a countdown clock and an answer review at the end, much like the real ASVAB.</p><button type="button" class="ts-go">Test your skills</button><span class="ts-n" role="status"></span>';
  var host=document.querySelector('main')||document.body;host.appendChild(ts);
  var tsn=ts.querySelector('.ts-n'),tsgo=ts.querySelector('.ts-go');

  function refresh(){
    var c=count();
    lt.textContent=(innerWidth<480?'':'Checklist ')+c+'/'+subjects.length;
    list.querySelectorAll('input').forEach(function(i){i.checked=ck(i.getAttribute('data-id'))});
    go.disabled=tsgo.disabled=!c;
    tsn.textContent=c?(c+' subject'+(c>1?'s':'')+' checked. Your test will have '+qcount(c)+' questions.'):'Check at least one subject in the checklist first.';
  }
  function qcount(c){return Math.max(10,Math.min(40,c*3))}
  function setOpen(o){panel.hidden=!o;box.classList.toggle('open',o);btn.setAttribute('aria-expanded',o?'true':'false')}
  btn.addEventListener('click',function(){setOpen(panel.hidden)});
  document.addEventListener('click',function(e){if(!box.contains(e.target))setOpen(false)});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')setOpen(false)});
  list.addEventListener('change',function(e){var i=e.target;if(!i.matches('input'))return;if(i.checked)checked[KEY+':'+i.getAttribute('data-id')]=1;else delete checked[KEY+':'+i.getAttribute('data-id')];save(checked);refresh()});
  box.querySelector('.ckl-tools').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;subjects.forEach(function(s){if(b.getAttribute('data-a')==='all')checked[KEY+':'+s.id]=1;else delete checked[KEY+':'+s.id]});save(checked);refresh()});
  window.addEventListener('storage',function(){checked=load();refresh()});
  go.addEventListener('click',function(){setOpen(false);start()});
  tsgo.addEventListener('click',start);
  function place(){if(innerWidth<560){box.style.top='calc(62px + env(safe-area-inset-top,0px))';box.style.right='max(12px,env(safe-area-inset-right,0px))';return}box.style.top='';var t=document.querySelector('.stimer');if(t){var r=t.getBoundingClientRect();if(r.width)box.style.right=Math.round(innerWidth-r.left+8)+'px'}}
  place();addEventListener('resize',place);setTimeout(place,300);setTimeout(place,1200);
  refresh();

  /* ---------- quiz ---------- */
  var Q=null,ov=null,idx=0,ans=[],endAt=0,tick=null,startedAt=0,finished=false;
  function makeTest(){
    var subs=shuffle(subjects.filter(function(s){return ck(s.id)}));if(!subs.length)return [];
    var n=qcount(subs.length),out=[],seenQ={},guard=0;
    while(out.length<n&&guard<n*30){
      var s=subs[guard%subs.length];guard++;
      var r=gens[s.id]();if(!r||seenQ[r.q+'|'+r.choices[r.answer]])continue;
      seenQ[r.q+'|'+r.choices[r.answer]]=1;r.sid=s.id;r.stitle=s.title;out.push(r);
    }
    return shuffle(out);
  }
  function fmtT(s){s=Math.max(0,s);var m=Math.floor(s/60),x=s%60;return (m<10?'0':'')+m+':'+(x<10?'0':'')+x}
  function start(){
    if(!count())return;
    Q=makeTest();if(!Q.length)return;
    idx=0;ans=Q.map(function(){return -1});finished=false;startedAt=Date.now();endAt=startedAt+Q.length*PACE*1000;
    if(ov)ov.remove();
    ov=document.createElement('div');ov.className='qz';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Practice test');
    ov.innerHTML='<div class="qz-top"><div class="qz-ttl">'+esc(LABEL)+' · Practice test</div><div class="qz-clock" aria-label="Time remaining"></div><button type="button" class="qz-x">Exit</button></div><div class="qz-bar"><i></i></div><div class="qz-main"><div class="qz-in"></div></div><div class="qz-foot"></div>';
    document.body.appendChild(ov);document.documentElement.classList.add('qz-open');
    ov.addEventListener('click',onClick);
    clearInterval(tick);tick=setInterval(clock,500);clock();render();
  }
  function clock(){
    if(!ov||finished)return;var left=Math.round((endAt-Date.now())/1000);
    var c=ov.querySelector('.qz-clock');c.textContent=fmtT(left);c.classList.toggle('low',left<=60);
    if(left<=0)finish();
  }
  function closeTest(){clearInterval(tick);finished=true;if(ov){ov.remove();ov=null}document.documentElement.classList.remove('qz-open');Q=null}
  function answered(){return ans.filter(function(a){return a>=0}).length}
  function render(){
    var q=Q[idx],inn=ov.querySelector('.qz-in'),foot=ov.querySelector('.qz-foot');
    ov.querySelector('.qz-bar i').style.width=(answered()/Q.length*100)+'%';
    var h='<p class="qz-no">Question '+(idx+1)+' of '+Q.length+'</p>'+(q.p?'<div class="qz-pass">'+q.p+'</div>':'')+(q.vis?'<div class="qz-vis">'+q.vis+'</div>':'')+'<p class="qz-q">'+q.q+'</p><div class="qz-ch" role="radiogroup" aria-label="Answer choices">';
    q.choices.forEach(function(c,i){h+='<button type="button" class="qz-c'+(ans[idx]===i?' sel':'')+'" role="radio" aria-checked="'+(ans[idx]===i)+'" data-i="'+i+'"><span class="qz-b">'+'ABCD'[i]+'</span><span>'+c+'</span></button>'});
    inn.innerHTML=h+'</div>';
    var g='<div class="qz-grid" aria-label="Question navigator">';
    for(var i=0;i<Q.length;i++)g+='<button type="button" class="qz-g'+(ans[i]>=0?' done':'')+(i===idx?' cur':'')+'" data-go="'+i+'" aria-label="Question '+(i+1)+(ans[i]>=0?', answered':', unanswered')+'">'+(i+1)+'</button>';
    foot.innerHTML=g+'</div><div class="qz-warn" hidden></div><div class="qz-nav"><button type="button" class="qz-btn" data-n="-1"'+(idx?'':' disabled')+'>Previous</button><span class="qz-sp"></span>'+(idx<Q.length-1?'<button type="button" class="qz-btn pri" data-n="1">Next</button>':'<button type="button" class="qz-btn pri" data-fin="1">Finish</button>')+'<button type="button" class="qz-btn" data-fin="1">Submit</button></div>';
    if(idx===Q.length-1)foot.querySelector('.qz-nav [data-fin].qz-btn:not(.pri)').hidden=true;
    ov.querySelector('.qz-main').scrollTop=0;
  }
  function askSubmit(){
    var w=ov.querySelector('.qz-warn'),un=Q.length-answered();
    w.hidden=false;w.innerHTML=(un?'<b>You have '+un+' unanswered question'+(un>1?'s':'')+'.</b> Unanswered questions count as wrong.':'<b>All questions answered.</b>')+' Submit your test now?<div class="qz-nav"><button type="button" class="qz-btn" data-wc="0">Keep working</button><span class="qz-sp"></span><button type="button" class="qz-btn pri" data-wc="1">Submit</button></div>';
  }
  function askExit(){
    var w=ov.querySelector('.qz-warn');if(!w){return}
    w.hidden=false;w.innerHTML='<b>Leave this test?</b> Your answers will be lost.<div class="qz-nav"><button type="button" class="qz-btn" data-wc="0">Keep working</button><span class="qz-sp"></span><button type="button" class="qz-btn pri" data-wc="x">Leave test</button></div>';
  }
  function onClick(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.classList.contains('qz-x')){if(finished)closeTest();else askExit();return}
    if(finished){
      if(b.hasAttribute('data-close'))closeTest();
      else if(b.hasAttribute('data-retake'))start();
      else if(b.hasAttribute('data-fil')){showResults(b.getAttribute('data-fil')==='miss')}
      return;
    }
    if(b.classList.contains('qz-c')){ans[idx]=Number(b.getAttribute('data-i'));render();return}
    if(b.hasAttribute('data-go')){idx=Number(b.getAttribute('data-go'));render();return}
    if(b.hasAttribute('data-n')){idx=Math.max(0,Math.min(Q.length-1,idx+Number(b.getAttribute('data-n'))));render();return}
    if(b.hasAttribute('data-fin')){askSubmit();return}
    if(b.hasAttribute('data-wc')){var v=b.getAttribute('data-wc');if(v==='1')finish();else if(v==='x')closeTest();else ov.querySelector('.qz-warn').hidden=true}
  }
  document.addEventListener('keydown',function(e){
    if(!ov||finished||e.target.closest&&e.target.closest('input,textarea'))return;
    var k=e.key.toLowerCase(),i='abcd'.indexOf(k);
    if(i>=0&&k.length===1){ans[idx]=i;render()}
    else if(e.key==='ArrowRight'&&idx<Q.length-1){idx++;render()}
    else if(e.key==='ArrowLeft'&&idx>0){idx--;render()}
  });
  function finish(){
    if(finished)return;finished=true;clearInterval(tick);
    ov.querySelector('.qz-clock').textContent=fmtT(Math.round((Date.now()-startedAt)/1000));
    ov.querySelector('.qz-clock').classList.remove('low');
    ov.querySelector('.qz-bar i').style.width='100%';
    showResults(false);
  }
  function showResults(missOnly){
    var inn=ov.querySelector('.qz-in'),foot=ov.querySelector('.qz-foot');
    var right=0,by={};
    Q.forEach(function(q,i){var ok=ans[i]===q.answer;if(ok)right++;var s=by[q.sid]||(by[q.sid]={t:q.stitle,r:0,n:0});s.n++;if(ok)s.r++});
    var pct=Math.round(right/Q.length*100);
    var h='<p class="qz-no">Test complete</p><p class="qz-score">'+right+' / '+Q.length+'</p><p class="qz-pct">'+pct+'% correct · time used '+fmtT(Math.round((Date.now()-startedAt)/1000))+' of '+fmtT(Q.length*PACE)+'</p>';
    h+='<table class="qz-tab"><tr><th>Subject</th><th>Correct</th></tr>'+Object.keys(by).map(function(k){var s=by[k];return '<tr><td>'+esc(s.t)+'</td><td>'+s.r+' / '+s.n+' ('+Math.round(s.r/s.n*100)+'%)</td></tr>'}).join('')+'</table>';
    h+='<div class="qz-fil"><button type="button" class="qz-btn'+(missOnly?'':' pri')+'" data-fil="all">All questions</button><button type="button" class="qz-btn'+(missOnly?' pri':'')+'" data-fil="miss">Missed only</button></div>';
    var shown=0;
    Q.forEach(function(q,i){
      var ok=ans[i]===q.answer;if(missOnly&&ok)return;shown++;
      h+='<div class="qz-rev '+(ok?'ok':'bad')+'"><p class="qz-no">Question '+(i+1)+' · '+(ok?'Correct':(ans[i]<0?'Not answered':'Incorrect'))+'</p>'+(q.p?'<div class="qz-pass">'+q.p+'</div>':'')+(q.vis?'<div class="qz-vis">'+q.vis+'</div>':'')+'<p class="qz-q">'+q.q+'</p>'
       +'<p><span class="lab">Your answer</span><br>'+(ans[i]<0?'(none)':'<b>'+'ABCD'[ans[i]]+'.</b> '+q.choices[ans[i]])+'</p>'
       +(ok?'':'<p><span class="lab">Correct answer</span><br><b>'+'ABCD'[q.answer]+'.</b> '+q.choices[q.answer]+'</p>')
       +(q.expl?'<p><span class="lab">Why</span><br>'+q.expl+'</p>':'')+'</div>';
    });
    if(!shown)h+='<p>Nothing missed. Nice work!</p>';
    inn.innerHTML=h;
    foot.innerHTML='<div class="qz-nav"><button type="button" class="qz-btn" data-close="1">Close</button><span class="qz-sp"></span><button type="button" class="qz-btn pri" data-retake="1">New test</button></div>';
    ov.querySelector('.qz-main').scrollTop=0;
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
