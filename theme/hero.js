/* The tool header. Each tool keeps its instrument; where the tool works on one
   number, a scale shows where that number sits. Nothing here is decoration only:
   no number, no marker. */
(function(){
  var $=function(s){ return document.querySelector(s); };
  var num=function(s){ var n=parseFloat(s); return isFinite(n)?n:null; };
  var OBJ={
    syringe:'<path d="M0-94V-70" stroke="var(--sc-mid)" stroke-width="1.6"/><path d="M-4-62l2-9h4l2 9z" fill="var(--sc-mid)"/><rect x="-12" y="-62" width="24" height="46" rx="4" fill="url(#gBody)"/><rect x="-8" y="-44" width="16" height="24" rx="2" fill="var(--n-mint)"/><path d="M4-56h5M4-50h5M4-38h5M4-32h5" stroke="var(--sc-lo)"/><rect x="-17" y="-17" width="34" height="4" rx="2" fill="var(--sc-mid)"/><rect x="-4" y="-13" width="8" height="9" fill="var(--sc-lo)"/><rect x="-13" y="-4" width="26" height="4" rx="2" fill="var(--sc-hi)"/>',
    liver:'<path d="M-48-34C-52-66-20-78 8-73 32-69 58-68 56-57 53-42 26-38 8-24-10-10-44-6-48-34z" fill="url(#gBody)"/><path d="M12-72C4-58 3-42 9-25" fill="none" stroke="var(--sc-lo)" stroke-width="1.6"/><path d="M-10-15c-2 7 1 12 6 12s8-6 7-17z" fill="var(--n-mint)"/><path d="M-30 0H30" stroke="var(--sc-mid)" stroke-width="3" stroke-linecap="round"/>',
    lamp:'<path d="M46 0V-88H8" fill="none" stroke="var(--sc-mid)" stroke-width="3" stroke-linejoin="round"/><path d="M-14-76L-40-28H40L14-76z" fill="url(#gBeam)"/><path d="M-22-76c0-10 10-15 22-15s22 5 22 15z" fill="url(#gBody)"/><circle cy="-78" r="3" fill="var(--n-mint)"/><rect x="-40" y="-28" width="80" height="7" rx="3.5" fill="var(--sc-hi)"/><path d="M0-21V-3M-20-1H20" stroke="var(--sc-mid)" stroke-width="5" stroke-linecap="round"/>',
    capsule:'<path d="M-15-46v-26a15 15 0 0 1 30 0v26z" fill="url(#gBody)"/><path d="M-15-42v26a15 15 0 0 0 30 0v-26z" fill="var(--sc-lo)"/><rect x="-15" y="-46" width="30" height="5" fill="var(--n-mint)"/><path d="M-8-74v20" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>',
    book:'<path d="M0-12C-14-22-34-24-52-20V-66C-34-70-14-68 0-58z" fill="url(#gBody)"/><path d="M0-12C14-22 34-24 52-20V-66C34-70 14-68 0-58z" fill="var(--sc-mid)"/><path d="M0-58V-12" stroke="var(--sc-lo)" stroke-width="1.6"/><path d="M26-67v24l6-6 6 6v-24z" fill="var(--n-mint)"/>',
    page:'<rect x="-31" y="-64" width="62" height="61" rx="8" fill="url(#gBody)"/><path d="M-31-49v-7a8 8 0 0 1 8-8h46a8 8 0 0 1 8 8v7z" fill="var(--n-mint)"/><path d="M-15-70v11M15-70v11" stroke="var(--sc-mid)" stroke-width="4" stroke-linecap="round"/><text y="-15" style="font-size:28px;font-weight:700;letter-spacing:-.04em;fill:#171612">'+new Date().getDate()+'</text>'
  };
  var TOOLS={
    abg:{obj:"syringe",el:".mast",watch:"#verdict",min:6.9,max:7.7,ok:[7.35,7.45],okl:"normal 7.35\u20137.45",
      ticks:[6.9,7.1,7.3,7.5,7.7],dp:1,idle:"No pH yet",
      at:function(){ var p=num($("#pH").value); return p===null?null:{v:p,read:"pH <b>"+p.toFixed(2)+"</b>"}; }},
    liver:{obj:"liver",el:".mast",watch:"#strip",min:6,max:40,okl:"6 to 40",ticks:[6,15,20,30,40],dp:0,idle:"No MELD-Na yet",
      at:function(){ var m=null; if($("#strip").hidden) return null;
        document.querySelectorAll("#strip .cell").forEach(function(c){ if(c.querySelector(".k").textContent==="MELD-Na") m=num(c.querySelector(".v").textContent); });
        return m===null?null:{v:m,read:"MELD-Na <b>"+m+"</b>"}; }},
    preop:{obj:"lamp",el:".mast",watch:"#chip-rcri-v",min:0,max:6,okl:"out of 6",ticks:[0,1,2,3,4,5,6],dp:0,idle:"",
      at:function(){ var r=num($("#chip-rcri-v").textContent); return r===null?null:{v:r,read:"RCRI <b>"+r+"</b>"}; }},
    abx:{obj:"capsule",el:".mast"},
    learn:{obj:"book",el:".mast",plain:function(){ var n=(window.LEARN||[]).length; return n?"<b>"+n+"</b> saved":""; }},
    cal:{obj:"page",el:".masthead",plain:function(){
      var c={}, a=ALL_PATIENTS.filter(function(p){ return isISO(p.date)&&p.date>=TODAY; }).map(function(p){ c[p.date]=(c[p.date]||0)+1; return p.date; }).sort()[0];
      return a?"Next clinic <b>"+parseISO(a).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})+"</b>, "+c[a]+(c[a]===1?" patient":" patients"):"No clinic days booked"; }}
  };
  var T=TOOLS[window.IM_TOOL], host, box, q=0;
  function pos(v){ return Math.max(0,Math.min(100,(v-T.min)/(T.max-T.min)*100)); }
  function build(){
    host.insertAdjacentHTML("afterbegin",'<svg class="obj" viewBox="-56 -98 112 102" aria-hidden="true"><defs><linearGradient id="gBody"><stop stop-color="var(--sc-hi)"/><stop offset=".55" stop-color="var(--sc-hi)"/><stop offset="1" stop-color="var(--sc-mid)"/></linearGradient><linearGradient id="gBeam" x2="0" y2="1"><stop stop-color="var(--sc-hi)" stop-opacity=".5"/><stop offset="1" stop-color="var(--sc-hi)" stop-opacity=".08"/></linearGradient></defs>'+OBJ[T.obj]+'</svg>');
    if(T.plain){ box=document.createElement("p"); box.className="plain"; }
    else if(T.ticks){ box=document.createElement("div"); box.className="gauge-wrap"; box.setAttribute("aria-hidden","true");
      box.innerHTML='<p class="read"><span></span><span>'+T.okl+'</span></p><div class="scale">'+(T.ok?'<i class="ok" style="left:'+pos(T.ok[0])+'%;width:'+(pos(T.ok[1])-pos(T.ok[0]))+'%"></i>':'')+'<i class="mk" hidden></i></div><div class="ticks">'+
        T.ticks.map(function(t){ return '<span style="left:'+pos(t)+'%">'+t.toFixed(T.dp)+'</span>'; }).join("")+'</div>'; }
    if(box) host.insertBefore(box,host.querySelector("#btn-theme,.mast-actions"));
  }
  function draw(){
    if(T.plain){ box.innerHTML=T.plain(); return; }
    if(!T.ticks) return;
    var a=T.at(), m=box.querySelector(".mk");
    box.querySelector(".read span").innerHTML=a?a.read:T.idle;
    m.hidden=!a; if(a) m.style.left=pos(a.v)+"%";
  }
  function refresh(){ if(host&&!q) q=requestAnimationFrame(function(){ q=0; draw(); }); }
  window.IMHero={refresh:refresh};
  document.addEventListener("DOMContentLoaded",function(){
    if(!T||!(host=$(T.el))) return;
    build();
    if(T.watch) new MutationObserver(refresh).observe($(T.watch),{subtree:true,childList:true,characterData:true,attributes:true});
    if(T.ticks) document.addEventListener("input",refresh);
    refresh();
  });
})();
