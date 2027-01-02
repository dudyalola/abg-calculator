/* The tool header. Where the tool works on one number, a ring shows where that
   number sits; no number, no arc. The others keep their object. */
(function(){
  var $=function(s){ return document.querySelector(s); };
  var num=function(s){ var n=parseFloat(s); return isFinite(n)?n:null; };
  var OBJ={
    capsule:'<path d="M-15-46v-26a15 15 0 0 1 30 0v26z" fill="url(#gBody)"/><path d="M-15-42v26a15 15 0 0 0 30 0v-26z" fill="url(#gCap)"/><rect x="-15" y="-46" width="30" height="5" fill="#3f6ff5"/><path d="M-8-74v20" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>',
    book:'<path d="M0-12C-14-22-34-24-52-20V-66C-34-70-14-68 0-58z" fill="url(#gBody)"/><path d="M0-12C14-22 34-24 52-20V-66C34-70 14-68 0-58z" fill="url(#gBook)"/><path d="M0-58V-12" stroke="var(--sc-lo)" stroke-width="1.6"/><path d="M26-67v24l6-6 6 6v-24z" fill="#3f6ff5"/>',
    page:'<rect x="-31" y="-64" width="62" height="61" rx="8" fill="url(#gBody)"/><path d="M-31-49v-7a8 8 0 0 1 8-8h46a8 8 0 0 1 8 8v7z" fill="#3f6ff5"/><path d="M-15-70v11M15-70v11" stroke="var(--sc-mid)" stroke-width="4" stroke-linecap="round"/><text y="-15" style="font-size:28px;font-weight:700;letter-spacing:-.04em;fill:#171612">'+new Date().getDate()+'</text>'
  };
  var TOOLS={
    abg:{lab:"pH",from:7.4,el:".mast",watch:"#verdict",min:6.9,max:7.7,ok:[7.35,7.45],okl:"normal 7.35\u20137.45",
      
      at:function(){ var p=num($("#pH").value); return p===null?null:{v:p,c:p<7.35?"var(--n-red)":p>7.45?"var(--n-violet)":"var(--n-mint)",n:p.toFixed(2)}; }},
    liver:{lab:"MELD-Na",el:".mast",watch:"#strip",min:6,max:40,okl:"MELD-Na, 6 to 40",
      at:function(){ var m=null; if($("#strip").hidden) return null;
        document.querySelectorAll("#strip .cell").forEach(function(c){ if(c.querySelector(".k").textContent==="MELD-Na") m=num(c.querySelector(".v").textContent); });
        return m===null?null:{v:m,c:m>=20?"var(--n-red)":m>=10?"var(--n-amber)":"var(--n-mint)",n:m}; }},
    preop:{lab:"RCRI",el:".mast",watch:"#chip-rcri-v",min:0,max:6,okl:"RCRI, out of 6",
      at:function(){ var r=num($("#chip-rcri-v").textContent); return r===null?null:{v:r,c:r>=2?"var(--n-red)":r===1?"var(--n-amber)":"var(--n-mint)",n:r}; }},
    abx:{obj:"capsule",el:".mast"},
    learn:{obj:"book",el:".mast",plain:function(){ var n=(window.LEARN||[]).length; return n?"<b>"+n+"</b> saved":""; }},
    cal:{obj:"page",el:".masthead",plain:function(){
      var c={}, a=ALL_PATIENTS.filter(function(p){ return isISO(p.date)&&p.date>=TODAY; }).map(function(p){ c[p.date]=(c[p.date]||0)+1; return p.date; }).sort()[0];
      return a?"Next clinic <b>"+parseISO(a).toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})+"</b>, "+c[a]+(c[a]===1?" patient":" patients"):"No clinic days booked"; }}
  };
  var T=TOOLS[window.IM_TOOL], host, box, q=0;
  function pos(v){ return Math.max(0,Math.min(100,(v-T.min)/(T.max-T.min)*100)); }
  /* 270 degrees, open at the foot */
  var ARC='<path pathLength="100" d="M27.47 92.53A46 46 0 1 1 92.53 92.53" ';
  function dash(a,b){ return 'stroke-dasharray:'+(b-a).toFixed(2)+' 200;stroke-dashoffset:'+(-a).toFixed(2); }
  function build(){
    if(T.lab){
      host.insertAdjacentHTML("afterbegin",'<svg class="ring idle" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="gNum" x2="0" y2="1"><stop offset=".2" stop-color="var(--n-acc)"/><stop offset="1" stop-color="var(--n-ink)"/></linearGradient></defs>'+
        ARC+'class="tr"/>'+(T.ok?ARC+'class="okz" style="'+dash(pos(T.ok[0]),pos(T.ok[1]))+'"/>':'')+ARC+'class="arc"/><g class="tip"><circle cx="106" cy="60" r="5"/></g><text class="num" x="60" y="68">\u2013</text><text x="60" y="86">'+T.lab+'</text></svg>');
      box=document.createElement("p"); box.className="side"; box.textContent=T.okl;
    } else {
      host.insertAdjacentHTML("afterbegin",'<svg class="obj" viewBox="-56 -98 112 102" aria-hidden="true"><defs><linearGradient id="gBody"><stop stop-color="var(--sc-hi)"/><stop offset=".55" stop-color="var(--sc-hi)"/><stop offset="1" stop-color="var(--sc-mid)"/></linearGradient><linearGradient id="gCap"><stop stop-color="#53a5f9"/><stop offset="1" stop-color="#2e43f7"/></linearGradient><linearGradient id="gBook"><stop stop-color="#8fb6ff"/><stop offset="1" stop-color="#3550ee"/></linearGradient></defs><ellipse cy="1" rx="46" ry="5" fill="#2e43f7" opacity=".16"/>'+OBJ[T.obj]+'</svg>');
    }
    if(T.plain){ box=document.createElement("p"); box.className="plain"; }
    if(box) host.insertBefore(box,host.querySelector("#btn-theme,.mast-actions"));
  }
  function draw(){
    if(T.plain){ box.innerHTML=T.plain(); return; }
    if(!T.lab) return;
    var a=T.at(), r=host.querySelector(".ring"), arc=r.querySelector(".arc");
    r.classList.toggle("idle",!a); r.querySelector(".num").textContent=a?a.n:"\u2013";
    if(!a){ host.style.removeProperty("--live"); return; }
    var p=pos(a.v), f=T.from?pos(T.from):0;
    host.style.setProperty("--live",a.c);
    arc.style.cssText=dash(Math.min(p,f),Math.max(p,f));
    r.querySelector(".tip").style.transform="rotate("+(135+2.7*p).toFixed(2)+"deg)";
  }
  /* a new reading arrives; the same one being retyped does not */
  var last=null;
  function arrive(){ var v=$("#verdict"), d=$("#v-dx"); if(!v||!d) return; var t=d.textContent; if(last!==null&&t!==last){ v.classList.remove("new"); void v.offsetWidth; v.classList.add("new"); } last=t; }
  function refresh(){ if(host&&!q) q=requestAnimationFrame(function(){ q=0; draw(); arrive(); }); }
  window.IMHero={refresh:refresh};
  document.addEventListener("DOMContentLoaded",function(){
    if(!T||!(host=$(T.el))) return;
    build();
    if(T.watch) new MutationObserver(refresh).observe($(T.watch),{subtree:true,childList:true,characterData:true,attributes:true});
    if(T.lab) document.addEventListener("input",refresh);
    refresh();
  });
})();
