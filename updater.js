// Update check: a downloaded copy compares its build with the live site's version.json
// and offers to replace itself with the newest file.
(function(){
  var SITE='https://afc-l.github.io/outlier/', BUILD='/*BUILDID*/';
  if(location.href.indexOf(SITE)===0) return; // the live site is always current
  var box=document.getElementById('upd'), go=document.getElementById('upd-go'),
      later=document.getElementById('upd-later'), msg=document.getElementById('updmsg'), note=document.getElementById('updnote');
  function skipKey(b){return 'outlier3-skip-'+b}
  fetch(SITE+'version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(v){
    if(!v||!v.build||v.build===BUILD) return;
    try{if(sessionStorage.getItem(skipKey(v.build)))return}catch(e){}
    if(v.date) msg.textContent='A newer Outlier ('+v.date+') is out'+(v.added?' with '+v.added+' new prompts':'')+'.';
    if(!window.showSaveFilePicker) note.textContent='Your browser will download the new file. You can then delete the old one.';
    box.hidden=false; go.focus();
  }).catch(function(){});
  // Write this copy's progress into the new file so nothing is lost, even if the new file
  // ends up with a different name or the browser keeps its storage separately.
  function withProgress(html){
    var carry={};
    ['stats','ach','skin','name','sound'].forEach(function(k){
      try{var v=localStorage.getItem('outlier3-'+k);if(v!=null)carry[k]=JSON.parse(v)}catch(e){}
    });
    var js='<script>window.OUTLIER_CARRY='+JSON.stringify(carry).replace(/</g,'\\u003c')+';</'+'script>';
    var i=html.indexOf('<head>');
    return i<0?html:html.slice(0,i+6)+js+html.slice(i+6);
  }
  later.onclick=function(){box.hidden=true};
  go.onclick=function(){
    go.disabled=true; go.textContent='Downloading…';
    var name=decodeURIComponent((location.pathname.split('/').pop()||'outlier.html'));
    if(!/\.html?$/i.test(name)) name='outlier.html';
    fetch(SITE+'index.html?t='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(html){
      html=withProgress(html);
      if(window.showSaveFilePicker){
        return showSaveFilePicker({suggestedName:name,types:[{description:'Outlier game',accept:{'text/html':['.html']}}]})
          .then(function(h){return h.createWritable()}).then(function(w){return w.write(html).then(function(){return w.close()})})
          .then(function(){msg.textContent='Updated! Reloading…';note.textContent='';setTimeout(function(){location.reload()},700)});
      }
      var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=name;
      document.body.appendChild(a);a.click();a.remove();
      msg.textContent='Downloaded. Open the new file, and delete this old one.';note.textContent='';
      go.textContent='Done';
    }).catch(function(e){
      if(e&&e.name==='AbortError'){go.disabled=false;go.textContent='Update game';return}
      msg.textContent='Could not download right now. Get the newest version at '+SITE;go.textContent='Update game';go.disabled=false;
    });
  };
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!box.hidden)box.hidden=true});
})();
