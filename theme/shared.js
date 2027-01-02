/* One theme for every tool: dark by default, shared across tabs and frames. */
(function(){
  var KEY="imtools.theme", R=document.documentElement, mq=matchMedia("(prefers-color-scheme: dark)"), mode="light", subs=[];
  try{ if(window.self!==window.top) R.classList.add("framed"); }catch(e){ R.classList.add("framed"); }
  R.setAttribute("data-tool",window.IM_TOOL||"");
  function read(){ try{ return localStorage.getItem(KEY)||"light"; }catch(e){ return "light"; } }
  function apply(){
    var t = mode==="auto" ? (mq.matches?"dark":"light") : mode;
    R.setAttribute("data-theme",t);
    var m=document.querySelector('meta[name="theme-color"]'); if(m) m.content = t==="dark"?"#0b0c17":"#f3f0f6";
    var b=document.getElementById("btn-theme");
    if(b){ b.textContent=mode.charAt(0).toUpperCase()+mode.slice(1); b.setAttribute("aria-label","Theme: "+mode+". Change theme"); }
    subs.forEach(function(f){ f(mode,t); });
  }
  function cycle(){
    mode = mode==="dark"?"light":mode==="light"?"auto":"dark";
    try{ localStorage.setItem(KEY,mode); }catch(e){}
    apply();
  }
  mode=read(); apply();
  mq.addEventListener("change",apply);
  addEventListener("storage",function(e){ if(e.key===KEY){ mode=read(); apply(); } });
  document.addEventListener("DOMContentLoaded",function(){
    var b=document.getElementById("btn-theme"); if(b) b.addEventListener("click",cycle);
    apply();
  });
  window.IMTheme={cycle:cycle,watch:function(f){ subs.push(f); f(mode,R.getAttribute("data-theme")); }};
})();
