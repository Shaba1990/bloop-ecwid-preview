/* Bloop Holiday Glow Event (Dec 19, 2026 - Jan 2, 2027), scheduled in America/Chicago.
   Sets data-holiday on <html>:
     gift   Dec 19 - Dec 25, 2026  Free Gift With Every Order
     10off  Dec 26, 2026 - Jan 2, 2027  10% Off   (the timeline still shows "Dec 25 - Jan 2")
     off    any other date: holiday bar, snowfall and spotlight are hidden
   Preview overrides: ?holiday=gift | ?holiday=10off | ?holiday=off
   The static HTML is written for the "gift" phase, so the page looks right before this runs. */
(function(){
  var root=document.documentElement;
  var START='2026-12-19', GIFT_LAST='2026-12-25', END='2027-01-02';

  function ctDate(){
    try{
      var parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
      var o={};parts.forEach(function(p){o[p.type]=p.value});
      return o.year+'-'+o.month+'-'+o.day;
    }catch(e){
      var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    }
  }
  function phaseFor(day){
    if(day<START||day>END)return 'off';
    return day<=GIFT_LAST?'gift':'10off';
  }
  function override(){
    try{
      var v=(new URLSearchParams(location.search).get('holiday')||'').toLowerCase();
      if(v==='gift'||v==='10off'||v==='off')return v;
    }catch(e){}
    return null;
  }
  var phase=override()||phaseFor(ctDate());
  root.setAttribute('data-holiday',phase);
  window.BLOOP_HOLIDAY=phase;

  var FLAKE='<svg class="hb-flake" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M12 5.2l-2-2M12 5.2l2-2M12 18.8l-2 2M12 18.8l2 2M6.1 8.6l-2.7.3M6.1 8.6l-.3-2.7M17.9 15.4l2.7-.3M17.9 15.4l.3 2.7M6.1 15.4l-2.7-.3M6.1 15.4l-.3 2.7M17.9 8.6l2.7.3M17.9 8.6l.3-2.7"/></svg>';

  function applyBar(){
    var bar=document.querySelector('.promo');
    if(!bar||phase==='off')return;
    var offer=phase==='10off'
      ? '<b>10% Off</b><span class="hb-long"></span> · Dec 25 – Jan 2'
      : '<b>Free Gift</b> With Every Order<span class="hb-long"> · Dec 19 – 25</span>';
    bar.classList.add('hbar');
    bar.innerHTML='<span class="hb-in">'+FLAKE+'<span class="hb-ev">Holiday Glow Event</span><span class="hb-sep" aria-hidden="true">✦</span><span class="hb-offer">'+offer+'</span><span class="hb-ship">Same-day shipping on orders before 3 PM CT</span><a class="hb-link" href="shop.html">Shop All <span aria-hidden="true">›</span></a></span>';
  }

  function applySpotlight(){
    var spot=document.getElementById('holiday');
    if(!spot||phase==='off')return;
    var gift=spot.querySelector('[data-hol-card="gift"]'), off=spot.querySelector('[data-hol-card="10off"]');
    var gs=spot.querySelector('[data-hol-status="gift"]'), os=spot.querySelector('[data-hol-status="10off"]');
    var lead=spot.querySelector('[data-hol-lead]');
    if(phase==='10off'){
      if(gift){gift.classList.remove('is-active');gift.classList.add('is-past')}
      if(off){off.classList.add('is-active');off.classList.remove('is-next')}
      if(gs)gs.textContent='Ended';
      if(os)os.textContent='Active now';
      if(lead)lead.textContent='Our holiday thank-you continues: enjoy 10% off through January 2, with same-day shipping on orders before 3 PM CT.';
    }
  }

  function snowfall(){
    if(phase==='off'||document.querySelector('.hsnow'))return;
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    var c=document.createElement('canvas');
    c.className='hsnow';c.setAttribute('aria-hidden','true');
    var ctx=c.getContext&&c.getContext('2d');if(!ctx)return;
    document.body.appendChild(c);
    var W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2),flakes=[],raf=null,last=0;
    function size(){
      W=document.documentElement.clientWidth;H=window.innerHeight;
      c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      var n=W<700?16:34;
      flakes=[];
      for(var i=0;i<n;i++)flakes.push({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2.1,s:.25+Math.random()*.55,d:Math.random()*Math.PI*2,a:.35+Math.random()*.4});
    }
    function draw(t){
      raf=null;
      if(document.hidden){return}
      var dt=Math.min(40,t-last||16);last=t;
      ctx.clearRect(0,0,W,H);
      for(var i=0;i<flakes.length;i++){
        var f=flakes[i];
        f.y+=f.s*dt/16*1.1;f.d+=.01*dt/16;f.x+=Math.sin(f.d)*.35;
        if(f.y>H+4){f.y=-4;f.x=Math.random()*W}
        if(f.x>W+4)f.x=-4;if(f.x<-4)f.x=W+4;
        ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);
        ctx.fillStyle='rgba(198,170,112,'+(f.a*.8)+')';ctx.fill();
        ctx.lineWidth=.6;ctx.strokeStyle='rgba(255,255,255,'+(f.a*.9)+')';ctx.stroke();
      }
      raf=requestAnimationFrame(draw);
    }
    function start(){if(!raf&&!document.hidden){last=0;raf=requestAnimationFrame(draw)}}
    size();start();
    window.addEventListener('resize',size,{passive:true});
    document.addEventListener('visibilitychange',start);
  }

  function init(){applyBar();applySpotlight();snowfall();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
