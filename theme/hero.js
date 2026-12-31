/* The hero scene. An instrument stands on the pad; a dotted arc carries the
   tool's own scale and the mint marker sits at the value being worked on. */
(function(){
  var $=function(s){ return document.querySelector(s); };
  var tick=function(v,a,b,l){ return {t:(v-a)/(b-a),l:l==null?String(v):l}; };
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
    abg:{obj:"syringe",el:".mast",watch:"#verdict",
      ticks:function(){ return [6.9,7,7.1,7.2,7.3,7.4,7.5,7.6,7.7].map(function(v){ return tick(v,6.9,7.7,v.toFixed(1)); }); },
      at:function(){ var p=num($("#pH").value); return p===null?null:{t:(p-6.9)/.8,l:p.toFixed(2),read:"<b>"+p.toFixed(2)+"</b> pH"}; }, idle:"Enter a pH to place it on the arc"},
    liver:{obj:"liver",el:".mast",watch:"#verdict",
      ticks:function(){ return [6,10,15,20,25,30,35,40].map(function(v){ return tick(v,6,40); }); },
      at:function(){ var m=null; document.querySelectorAll("#strip .cell").forEach(function(c){ if(c.querySelector(".k").textContent==="MELD-Na") m=num(c.querySelector(".v").textContent); });
        return m===null||$("#strip").hidden?null:{t:(m-6)/34,l:String(m),read:"<b>"+m+"</b> MELD-Na"}; }, idle:"Enter the labs to score"},
    preop:{obj:"lamp",el:".mast",watch:"#chip-rcri-v",
      ticks:function(){ return [0,1,2,3,4,5,6].map(function(v){ return tick(v,0,6); }); },
      at:function(){ var r=num($("#chip-rcri-v").textContent); return r===null?null:{t:r/6,l:String(r),read:"<b>"+r+"</b> of 6 RCRI"}; }, idle:"Score the patient below"},
    abx:{obj:"capsule",el:".mast",watch:"nav.panes",
      ticks:function(){ return ["Map","Spectrum","Empiric","Renal","Drugs","WHONET"].map(function(l,i){ return {t:i/5,l:l}; }); },
      at:function(){ var b=[].slice.call(document.querySelectorAll("nav.panes button")), i=b.findIndex(function(x){ return x.getAttribute("aria-selected")==="true"; });
        return i<0?null:{t:i/5,l:"",read:"<b>"+b[i].firstChild.textContent.trim()+"</b>"}; }, idle:""},
    learn:{obj:"book",el:".mast",
      ticks:function(){ var d=new Date(), out=[], n={}; (window.LEARN||[]).forEach(function(r){ var k=r.date.slice(0,7); n[k]=(n[k]||0)+1; });
        for(var i=0;i<12;i++){ var m=new Date(d.getFullYear(),d.getMonth()-11+i,1), k=m.getFullYear()+"-"+String(m.getMonth()+1).padStart(2,"0");
          out.push({t:i/11.5,l:"JFMAMJJASOND"[m.getMonth()],r:n[k]?Math.min(innerWidth<620?3.6:6,2+Math.sqrt(n[k])*.6):0}); }
        return out; },
      at:function(){ var n=(window.LEARN||[]).length; return n?{t:11/11.5,l:"",read:"<b>"+n+"</b> saved"}:null; }, idle:""},
    cal:{obj:"page",el:".masthead",moon:true,
      ticks:function(){ var d=new Date(), out=[], n={};
        ALL_PATIENTS.forEach(function(p){ if(isISO(p.date)&&p.date>=TODAY){ var k=p.date.slice(0,7); n[k]=(n[k]||0)+1; } });
        for(var i=0;i<12;i++){ var m=new Date(d.getFullYear(),d.getMonth()+i,1), k=m.getFullYear()+"-"+String(m.getMonth()+1).padStart(2,"0");
          out.push({t:i/11.5,l:"JFMAMJJASOND"[m.getMonth()],r:n[k]?Math.min(innerWidth<620?3.6:6,2+Math.sqrt(n[k])*.6):0}); }
        return out; },
      at:function(){ var c={}, a=ALL_PATIENTS.filter(function(p){ return isISO(p.date)&&p.date>=TODAY; }).map(function(p){ c[p.date]=(c[p.date]||0)+1; return p.date; }).sort()[0];
        if(!a) return null; var d=new Date(), x=parseISO(a), mo=(x.getFullYear()-d.getFullYear())*12+x.getMonth()-d.getMonth();
        return {t:mo/11.5,l:"",read:"Next clinic <b>"+x.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})+"</b> · "+c[a]+(c[a]===1?" patient":" patients")}; },
      idle:"No clinic days booked"}
  };
  var T=TOOLS[window.IM_TOOL], host, svg, rd;
  function stars(W,H){ var s="",x=7; for(var i=0;i<34;i++){ x=(x*73+41)%997; var y=(x*31)%991; s+='<circle cx="'+(W*.42+x/997*W*.58).toFixed(1)+'" cy="'+(y/991*(H-60)+6).toFixed(1)+'" r="'+(i%5?.7:1.2)+'" opacity="'+(i%3?.35:.7)+'"/>'; } return '<g fill="var(--sc-mid)">'+s+'</g>'; }
  function draw(){
    var box=svg.getBoundingClientRect(), W=box.width, H=box.height; if(!W||!H) return;
    var sm=W<620, gy=H-(sm?20:26), px=W*(sm?.65:.5), k=sm?.74:1.05;
    /* phone: the arc passes over the instrument; wide: it leaves the pad to the right */
    var A=sm?[W*.5,66]:[px+92,gy-44], B=sm?[W*.72,-16]:[px+92+W*.1,T.moon?46:14], C=sm?[W-22,62]:[W-W*.07,T.moon?96:80];
    var pt=function(t){ t=Math.max(0,Math.min(1,t)); var u=1-t; return [u*u*A[0]+2*u*t*B[0]+t*t*C[0],u*u*A[1]+2*u*t*B[1]+t*t*C[1]]; };
    var g='<defs><linearGradient id="gBody"><stop stop-color="var(--sc-hi)"/><stop offset=".55" stop-color="var(--sc-hi)"/><stop offset="1" stop-color="var(--sc-mid)"/></linearGradient>'+
      '<linearGradient id="gBeam" x2="0" y2="1"><stop stop-color="var(--sc-hi)" stop-opacity=".42"/><stop offset="1" stop-color="var(--sc-hi)" stop-opacity=".04"/></linearGradient>'+
      '<radialGradient id="gGlow"><stop stop-color="var(--sc-hi)" stop-opacity=".26"/><stop offset="1" stop-color="var(--sc-hi)" stop-opacity="0"/></radialGradient></defs>'+stars(W,H);
    if(T.moon) g+='<g transform="translate('+(W-(sm?30:W*.07))+' '+(gy-(sm?14:30))+')"><circle r="'+(sm?38:62)+'" fill="url(#gGlow)"/><circle r="'+(sm?15:25)+'" fill="url(#gBody)"/><g fill="var(--sc-mid)" opacity=".45"><circle cx="-5" cy="-4" r="3.5"/><circle cx="5" cy="5" r="2.4"/></g></g>';
    g+='<path d="M'+W*(sm?.46:.32)+' '+gy+'H'+W+'" stroke="var(--sc-line)" stroke-opacity=".7"/>';
    g+='<g transform="translate('+px+' '+gy+') scale('+k+')"><ellipse cy="-36" rx="84" ry="56" fill="url(#gGlow)"/>';
    [-1,1].forEach(function(s){ g+='<g transform="scale('+s+' 1)"><path d="M62 0V-44" stroke="var(--sc-line)" stroke-width="1.5"/><path d="M60-49L10-66V-6z" fill="url(#gBeam)" opacity=".35"/><circle cx="62" cy="-47" r="3.5" fill="var(--sc-hi)"/></g>'; });
    g+=OBJ[T.obj]+'</g>';
    g+='<path d="M'+A+'Q'+B+' '+C+'" fill="none" stroke="var(--sc-line)" stroke-width="1.4" stroke-dasharray="1 5" stroke-linecap="round"/>';
    var tk=T.ticks();
    var a=T.at();
    tk.forEach(function(q){ var p=pt(q.t), on=a&&Math.abs(q.t-a.t)<.01; g+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(on?0:q.r||1.8)+'" fill="'+(q.r?"var(--sc-dot)":"var(--sc-line)")+'"/>'; if(!sm) g+='<text x="'+p[0]+'" y="'+(p[1]+19)+'">'+q.l+'</text>'; });
    if(a){ var p=pt(a.t); g+='<g class="mk" transform="translate('+p[0]+' '+p[1]+')"><circle r="11" fill="var(--n-mint)" opacity=".2"/><path d="M0-6L6 5H-6z" fill="var(--n-mint)"/>'+(a.l&&!sm?'<text y="-14">'+a.l+'</text>':'')+'</g>'; }
    svg.innerHTML=g;
    rd.innerHTML=a?a.read:T.idle; rd.hidden=!(a?a.read:T.idle);
  }
  var q=0;
  function refresh(){ if(svg&&!q) q=requestAnimationFrame(function(){ q=0; draw(); }); }
  window.IMHero={refresh:refresh};
  document.addEventListener("DOMContentLoaded",function(){
    if(!T||!(host=$(T.el))) return;
    svg=document.createElementNS("http://www.w3.org/2000/svg","svg"); svg.setAttribute("class","scene"); svg.setAttribute("aria-hidden","true"); host.prepend(svg);
    rd=document.createElement("p"); rd.className="hero-read"; rd.setAttribute("aria-hidden","true"); host.appendChild(rd);
    new ResizeObserver(refresh).observe(host);
    if(T.watch) new MutationObserver(refresh).observe($(T.watch),{subtree:true,childList:true,characterData:true,attributes:true});
    refresh();
  });
})();
