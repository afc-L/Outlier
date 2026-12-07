// Runs first. A downloaded copy (file://) opens the live website instead, so it is always the newest
// version and online play runs on a normal secure web page. Progress travels along in the link.
// With no internet the copy inside this file is played.
(function(){
  var SITE='https://afc-l.github.io/outlier/';
  var KEYS=['stats','ach','skin','name','sound'];
  // On the website: pick up progress handed over by a downloaded copy.
  var h=location.hash;
  if(h.indexOf('#carry=')===0){
    try{window.OUTLIER_CARRY=JSON.parse(decodeURIComponent(h.slice(7)))}catch(e){}
    try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  }
  if(location.protocol!=='file:'||/[?&]local\b/.test(location.search))return;
  document.documentElement.className+=' launching';
  var done=false;
  function stay(){if(done)return;done=true;document.documentElement.className=document.documentElement.className.replace(' launching','')}
  setTimeout(stay,5000); // offline or slow: play the copy in this file
  fetch(SITE+'version.json?t='+Date.now(),{cache:'no-store'}).then(function(r){
    if(!r.ok||done)return stay();
    var carry={};
    KEYS.forEach(function(k){try{var v=localStorage.getItem('outlier3-'+k);if(v!=null)carry[k]=JSON.parse(v)}catch(e){}});
    done=true;
    location.replace(SITE+'#carry='+encodeURIComponent(JSON.stringify(carry)));
  }).catch(stay);
})();
