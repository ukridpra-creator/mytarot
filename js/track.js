/* mytarot.vip — Vercel Analytics custom events (click tracking). Safe: never throws, never blocks clicks. */
(function(){
  try{
    window.va=window.va||function(){(window.vaq=window.vaq||[]).push([].slice.call(arguments));};
    function ev(name,data){try{window.va('event',{name:name,data:data});}catch(e){}}
    window.mtTrack=ev;
    var page=location.pathname.replace(/^\/pages\//,'').replace(/\.html$/,'')||'home';
    document.addEventListener('click',function(e){
      try{
        var t=e.target&&e.target.closest?e.target.closest('button,a'):null;
        if(!t)return;
        if(t.classList.contains('btn-google')){ev('login_click',{page:page});return;}
        if(t.classList.contains('opt')&&t.dataset&&t.dataset.kind){ev('reading_option',{page:page,kind:t.dataset.kind});return;}
        var id=t.id||'';
        if(id==='fuBtn'||id==='followupBtn'){ev('followup_click',{page:page});return;}
        if(id==='readBtn'||id==='btnAsk'||t.classList.contains('btn-calc')){ev('read_click',{page:page});return;}
      }catch(err){}
    },true);
  }catch(e){}
})();
