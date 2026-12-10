// スマホ用WEB版だけで読み込む動きの調整。本体の中から触る必要があるもの(文字の大きさなど)は make_sp.py が本体の最後に足す
(function(){
  var coarse=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
  // 縦持ちのときは「横にしてください」を出す
  function rot(){var r=document.getElementById('spRot');if(!r){
      r=document.createElement('div');r.id='spRot';
      r.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#eee" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/></svg><div>スマホを横向きにして遊んでください</div>';
      document.body.appendChild(r);}
    r.style.display=innerHeight>innerWidth?'flex':'none';}
  addEventListener('resize',rot);addEventListener('orientationchange',function(){setTimeout(rot,250);});
  document.addEventListener('DOMContentLoaded',rot);
  // 2本指の拡大と、2回タップの拡大を止める(iPhone は viewport の指定だけでは止まらない)
  document.addEventListener('gesturestart',function(e){e.preventDefault();});
  document.addEventListener('dblclick',function(e){e.preventDefault();},{passive:false});
  // 全画面: 最初のタップで全画面にして横向きに固定する(Android など、できる端末だけ。iPhone は何もしない)
  // ファイル選択や別のアプリから戻ると全画面が解けることがあるので、解けていたら「全画面に戻す」ボタンを出す
  // (ブラウザが指の操作なしでは全画面にさせないため、戻ったときに自動ではかけ直さない)
  var fsTried=false;
  // ホーム画面のアイコンから開いたとき(アプリとして開いたとき)は、最初から全画面なので、ブラウザの全画面を使わない(Chromeの「全画面表示を終了するには…」の案内が出ないように)
  var appMode=false;try{appMode=matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){}
  if(/^https?:$/.test(location.protocol)&&'serviceWorker' in navigator)addEventListener('load',function(){if(window.TENJO_PACK)return;navigator.serviceWorker.register('sw.js').catch(function(){});});   // 画像・音をまとめた版では、まとめた版の読み込み側が sw.js を受け持つ
  function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement||null;}
  function fsCan(){var el=document.documentElement;return !!(el.requestFullscreen||el.webkitRequestFullscreen);}
  function enterFull(){
    var el=document.documentElement,f=el.requestFullscreen||el.webkitRequestFullscreen;if(!f)return;fsTried=true;
    try{var p=f.call(el,{navigationUI:'hide'});
      if(p&&p.then)p.then(function(){try{screen.orientation.lock('landscape').catch(function(){});}catch(e){}fsCheck();}).catch(function(){fsCheck();});}catch(e){}
  }
  function fsBtn(){var b=document.getElementById('spFull');if(!b){
      b=document.createElement('button');b.id='spFull';b.type='button';b.textContent='全画面に戻す';
      b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();enterFull();},true);
      ['pointerdown','pointerup','mousedown','touchstart'].forEach(function(t){b.addEventListener(t,function(e){e.stopPropagation();},true);});
      document.body.appendChild(b);}
    return b;}
  function fsCheck(){
    if(!coarse||appMode||!fsTried||!fsCan()||!document.body)return;
    var on=!!fsEl(),b=fsBtn();b.style.display=on?'none':'block';
    if(on&&window.SP_FIT&&!isTxt(document.activeElement))setTimeout(function(){if(!isTxt(document.activeElement))SP_FIT();},150);   // 文字入力中はキーボード用の位置合わせを優先する
  }
  document.addEventListener('pointerup',function(){if(fsTried||!coarse||appMode)return;enterFull();},true);
  document.addEventListener('fullscreenchange',fsCheck);document.addEventListener('webkitfullscreenchange',fsCheck);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(fsCheck,300);});
  addEventListener('pageshow',function(){setTimeout(fsCheck,300);});addEventListener('focus',function(){setTimeout(fsCheck,300);});

  function isTxt(a){return a&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&!/^(range|file|button|checkbox|radio|submit)$/i.test(a.type||'')));}
  window.SP_TYPING=function(){return isTxt(document.activeElement);};

  // キーボードで入力欄が隠れるときは、画面ごと上にずらす。入力欄だけでなく、その下の「決定」などのボタンまで見えるようにする
  function lowEnd(a){   // 入力欄と一緒に見せたいものの下端
    if(a.id==='nm'){var bb=document.getElementById('bBegin');return bb?bb.getBoundingClientRect().bottom:a.getBoundingClientRect().bottom;}
    var c=a.closest('#conPan')?a.closest('.cRow'):a.closest('.pan');return (c||a).getBoundingClientRect().bottom;}
  function shift(){var w=document.getElementById('wrap');if(!w)return;var a=document.activeElement;
    w.style.transform='';w.style.transformOrigin='';if(!isTxt(a))return;
    var vv=window.visualViewport,top=vv?vv.offsetTop:0,h=vv?vv.height:innerHeight;
    var t=a.getBoundingClientRect().top,btm=Math.max(lowEnd(a),a.getBoundingClientRect().bottom);
    if(btm+12<=top+h)return;   // そのままで全部見えている
    var need=btm-t+22,sc=need>h?h/need:1;   // 入るだけの高さがなければ、少し縮めて入れる
    var d=sc<1?(t*sc-top-8):Math.min(btm+12-(top+h),t-top-8);if(d<0)d=0;
    w.style.transformOrigin='50% 0';w.style.transform='translateY('+(-d)+'px)'+(sc<1?' scale('+sc.toFixed(3)+')':'');}
  document.addEventListener('focusin',function(e){if(isTxt(e.target)){if(!e.target.getAttribute('enterkeyhint'))e.target.setAttribute('enterkeyhint','done');setTimeout(shift,350);setTimeout(shift,800);}});
  document.addEventListener('focusout',function(){setTimeout(function(){if(!isTxt(document.activeElement)){var w=document.getElementById('wrap');if(w)w.style.transform='';if(window.SP_FIT)SP_FIT();}},100);});
  if(window.visualViewport)visualViewport.addEventListener('resize',function(){if(isTxt(document.activeElement))shift();});

  // 歯車のメニューは文章の窓に重なって開くので、項目を押したら閉じる。メニューの外をタップしたときも、文章は進めずにメニューだけ閉じる
  function mOpen(){var m=document.getElementById('mrow');return m&&m.style.display&&m.style.display!=='none';}
  function mClose(){var g=document.getElementById('bGear');if(mOpen()&&g)g.click();}
  document.addEventListener('click',function(e){if(!mOpen())return;var t=e.target;
    if(t.closest&&t.closest('#bGear'))return;
    if(t.closest&&t.closest('#mrow')){if(t.closest('button')&&!t.closest('#bSkipMode,#bGuide,#bSkipCh,#spSet,#spGuide,#spBack,#spHide'))setTimeout(mClose,0);return;}   // 「未読も飛ばす」の切り替えと「ガイド」(下に項目が開く)では閉じない
    if(t.closest&&t.closest('#bVol,#bHideWin,#spSaveR,#spLoadR,#skipBadge')){mClose();return;}   // 赤い「■ 停止」もメニューを閉じたうえで、そのまま押した扱いにする(1回で止まる)   // 音量・目のマークを押したら、メニューは閉じてその操作はそのまま通す(音量の窓がメニューに重ならないように)
    if(t.closest&&t.closest('.ov,#vol'))return;
    {var mr=document.getElementById('mrow').getBoundingClientRect(),k=mr.width/(document.getElementById('mrow').offsetWidth||mr.width)||1,pad=12*k;if(e.clientX>=mr.left-pad&&e.clientX<=mr.right+pad&&e.clientY>=mr.top-pad&&e.clientY<=mr.bottom+pad){e.preventDefault();e.stopPropagation();return;}}   // メニューの枠のすぐ外(12px)は押し損ねとみなして、閉じずに何もしない
    e.preventDefault();e.stopPropagation();mClose();},true);

  // 歯車メニュー(スマホ版)の組み立て
  //  会話画面の右側: 上から セーブ・ロード・歯車(目と音量のボタンは歯車の中へ)
  //  歯車を開いてすぐ: ログ・選択肢まで戻る・スキップ開始 / 文章を隠す・設定・ガイド
  //  設定: 音量・未読も飛ばす・選択肢を選んだあともスキップを続ける・詳細設定・タイトルへ / ガイド: 操作方法・遊び方・キャラ一覧
  //  「選択肢後もスキップ」はスマホ版では設定(ON/OFF)にする。ONなら「スキップ開始」で、選んだあともスキップを続ける
  (function(){var KEY='tenjo_sp_skipch';function pref(){try{return localStorage.getItem(KEY)==='1';}catch(e){return false;}}
    function $i(id){return document.getElementById(id);}
    function lbl(){var c=$i('bSkipCh');if(c){c.textContent='選択肢を選んだあともスキップを続ける：'+(pref()?'ON':'OFF');c.classList.toggle('on',pref());}var s=$i('bSkip');if(s)s.textContent='スキップ開始';}
    function syncVol(){[['spVolS','volr'],['spVolB','bgmr']].forEach(function(x){var a=$i(x[0]),b=$i(x[1]);if(a&&b)a.value=b.value;});}
    function view(v){var m=$i('mrow');m.classList.remove('spSet','spGuide');if(v)m.classList.add(v);if(v==='spSet')syncVol();}
    function add(){var m=$i('mrow');if(!m||$i('spSet'))return;
      function mk(tag,id,cls,tx){var d=document.createElement(tag);d.id=id;d.className=cls;if(tx!=null)d.textContent=tx;if(tag==='button')d.type='button';m.appendChild(d);return d;}
      mk('button','spHide','mb','文章を隠す');mk('button','spSet','mb','設定');mk('button','spGuide','mb','ガイド');
      mk('div','spmhV','spmh','音量');
      var vb=mk('div','spVolBox','spvol');vb.innerHTML='<label>効果音<input id="spVolS" type="range" min="0" max="100"></label><label>BGM<input id="spVolB" type="range" min="0" max="100"></label>';
      $i('spVolS').addEventListener('input',function(e){var o=$i('volr');o.value=e.target.value;o.dispatchEvent(new Event('input'));});
      $i('spVolB').addEventListener('input',function(e){var o=$i('bgmr');o.value=e.target.value;o.dispatchEvent(new Event('input'));});
      mk('div','spmhA','spmh','スキップ');mk('div','spmhO','spmh','その他');mk('div','spmhG','spmh','ガイド');mk('button','spBack','mb','← もどる');
      var col=$i('menu'),g=$i('bGear');[['spSaveR','セーブ','bSave'],['spLoadR','ロード','bLoad']].forEach(function(x){var b=document.createElement('button');b.id=x[0];b.className='sq sptx';b.type='button';b.textContent=x[1];
        b.addEventListener('click',function(e){e.stopPropagation();var o=$i(x[2]);if(o)o.click();});col.insertBefore(b,g);});
      lbl();new MutationObserver(function(){if(m.style.display==='none')view(null);lbl();}).observe(m,{attributes:true,attributeFilter:['style']});}
    if($i('mrow'))add();else document.addEventListener('DOMContentLoaded',add);
    document.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;
      if(t.closest('#spSet')){e.stopPropagation();view('spSet');return;}
      if(t.closest('#spGuide')){e.stopPropagation();view('spGuide');return;}
      if(t.closest('#spBack')){e.stopPropagation();view(null);return;}
      if(t.closest('#spVolBox')){e.stopPropagation();return;}
      if(t.closest('#spHide')){e.stopPropagation();$i('mrow').style.display='none';setTimeout(function(){var h=$i('bHideWin');if(h)h.click();},60);return;}   // メニューを閉じてから文章を隠す
      if(t.closest('#bSkipCh')){e.stopImmediatePropagation();e.preventDefault();try{localStorage.setItem(KEY,pref()?'0':'1');}catch(x){}var g=window.__g;if(g&&g.uiFlags&&g.uiFlags.skip){g.uiFlags.skipCh=pref();if(g.updMenu)g.updMenu();}lbl();return;}   // スキップ中に切り替えたら、今のスキップにもすぐ反映する
      if(t.closest('#bSkip')&&pref()){e.stopImmediatePropagation();e.preventDefault();var c=$i('bSkipCh');if(c&&c.onclick)c.onclick(e);setTimeout(lbl,0);return;}
    },true);
    window.__spOpenVol=function(){var m=$i('mrow');if(m&&!(m.style.display&&m.style.display!=='none')){var g=$i('bGear');if(g)g.click();}setTimeout(function(){view('spSet');},0);};   // 15日目のお告げ「音量を操作してください」: 歯車 → 設定(音量)を開く
    setInterval(lbl,500);   // スキップの状態が変わると本編側がボタンの色を付け直すので、表示を合わせ直す
    setInterval(function(){var b=$i('spSaveR');if(b&&window.__canSave)b.classList.toggle('spOff',!window.__canSave());},300);   // ギャラリーで読み返している間は「セーブ」を薄くする(押すと理由を出す)
  })();

  // 選択肢の誤タップ防止: 文章を読み進める連打のまま選択肢を押してしまわないよう、選択肢が出る直前(0.6秒以内)に本文をタップしていたときだけ、出てから0.4秒は選択肢へのタップを受け付けない。手を止めて読んでいた人はすぐ押せる
  (function(){var until=0,had=false,lastTap=0;function chk(){var c=document.getElementById('choices');if(!c)return;var has=!!c.querySelector('button');if(has&&!had)until=(Date.now()-lastTap<=600)?Date.now()+400:0;had=has;}
    function att(){var c0=document.getElementById('choices');if(c0&&window.MutationObserver)new MutationObserver(chk).observe(c0,{childList:true,subtree:true});}
    if(document.getElementById('choices'))att();else document.addEventListener('DOMContentLoaded',att);
    document.addEventListener('pointerdown',function(e){var t=e.target;if(t.closest&&!t.closest('#choices,#menu,#mrow,.ov'))lastTap=Date.now();},true);
    document.addEventListener('click',function(e){var t=e.target;if(Date.now()<until&&t.closest&&t.closest('#choices button')){e.preventDefault();e.stopPropagation();}},true);})();

  // 右上のハートの好感度一覧: 一覧の中をタップしても文章は進めない。外をタップしたときは一覧を閉じるだけにする
  document.addEventListener('click',function(e){var p=document.getElementById('heartPanel');if(!p||getComputedStyle(p).display==='none')return;
    var t=e.target;if(t.closest&&t.closest('#heartBtn'))return;
    e.preventDefault();e.stopPropagation();
    if(t.closest&&t.closest('#heartPanel'))return;
    p.style.display='none';var b=document.getElementById('heartBtn');if(b)b.classList.remove('on');},true);

  // ノルマの札を、日付・場所の札のすぐ右に同じ高さで置く(場所の名前の長さで札の幅が変わるため)
  document.addEventListener('DOMContentLoaded',function(){
    var c=document.getElementById('chip'),q=document.getElementById('quota');if(!c||!q)return;
    function place(){q.style.left=(c.offsetLeft+c.offsetWidth+10)+'px';q.style.height=c.offsetHeight+'px';}
    if(window.ResizeObserver)new ResizeObserver(place).observe(c);
    new MutationObserver(place).observe(c,{childList:true,subtree:true,characterData:true,attributes:true});place();
  });

  // 長い文が文章の窓からはみ出すときだけ、その文の文字を少し小さくする(次の文で元に戻す)
  document.addEventListener('DOMContentLoaded',function(){
    var t=document.getElementById('txt'),w=document.getElementById('win');if(!t||!w||!window.ResizeObserver)return;
    var last=0,busy=false;
    function over(){var a=t.getBoundingClientRect(),b=w.getBoundingClientRect(),k=b.height/w.offsetHeight||1;return a.bottom>b.bottom-8*k;}
    function chk(){if(busy)return;busy=true;
      var n=t.textContent.length;if(n<last)t.style.fontSize='';last=n;
      var base=parseFloat(getComputedStyle(t).fontSize),sz=base,g=0;
      while(over()&&g<8){sz*=0.94;t.style.fontSize=sz.toFixed(1)+'px';g++;}
      busy=false;}
    new ResizeObserver(chk).observe(t);
    new MutationObserver(function(){if(t.textContent.length<last){t.style.fontSize='';last=t.textContent.length;}}).observe(t,{childList:true,characterData:true,subtree:true});
  });

  // 記録・ギャラリーのエンドの条件(マウスを合わせると出る説明)を、タップでも出す
  // 見たエンドのボタン(「もう一度見る」)は、表示どおり1回のタップで再生する(条件の説明は出さない)。まだ見ていないエンドは、タップで条件を出す
  var armed=null;
  document.addEventListener('pointerup',function(e){var c=e.target.closest&&e.target.closest('[data-tip]');if(c&&c.tagName==='BUTTON')c=null;
    if(!c){var t=document.getElementById('tip');if(t&&t.style.display!=='none'){t.style.display='none';armed=null;}return;}   // 条件の外をタップしたら、説明だけ閉じる
    c.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,clientX:e.clientX,clientY:e.clientY}));},true);
  document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('button[data-tip]');if(!c)return;var t=document.getElementById('tip');if(t)t.style.display='none';},true);
})();
