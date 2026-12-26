/* Bloop New Year Sale - 10% off everything with code HELLO2027.
   Visible Dec 26, 2026 through Jan 2, 2027 (America/Chicago); off on Jan 3, 2027.
   Sets data-holiday on <html>:
     nye    Dec 26, 2026 - Jan 2, 2027  New Year Sale
     off    any other date: New Year bar and spotlight are hidden
   Preview overrides: ?holiday=nye | ?holiday=on | ?holiday=off
   The static HTML is written for the "nye" phase, so the page looks right before this runs. */
(function(){
  var root=document.documentElement;
  var START='2026-12-26', END='2027-01-02';
  var CODE='HELLO2027';

  function ctDate(){
    try{
      var parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
      var o={};parts.forEach(function(p){o[p.type]=p.value});
      return o.year+'-'+o.month+'-'+o.day;
    }catch(e){
      var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    }
  }
  function phaseFor(day){return (day<START||day>END)?'off':'nye'}
  function override(){
    try{
      var v=(new URLSearchParams(location.search).get('holiday')||'').toLowerCase();
      if(v==='nye'||v==='on'||v==='10off')return 'nye';
      if(v==='off')return 'off';
    }catch(e){}
    return null;
  }
  var phase=override()||phaseFor(ctDate());
  root.setAttribute('data-holiday',phase);
  window.BLOOP_HOLIDAY=phase;

  var SPARK='<svg class="hb-spark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.6 13.7 8.3 20.4 10 13.7 11.7 12 18.4 10.3 11.7 3.6 10 10.3 8.3Z"/><path d="M18.6 14.2 19.4 17.1 22.3 17.9 19.4 18.7 18.6 21.6 17.8 18.7 14.9 17.9 17.8 17.1Z" opacity=".85"/></svg>';

  function copyCode(btn){
    var label=btn.getAttribute('data-copy-label')||btn.textContent;
    function done(){
      btn.textContent='Copied';
      btn.classList.add('is-copied');
      setTimeout(function(){btn.textContent=label;btn.classList.remove('is-copied')},1600);
    }
    function fallback(){
      try{
        var ta=document.createElement('textarea');
        ta.value=CODE;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.left='-9999px';
        document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);done();
      }catch(e){}
    }
    if(navigator.clipboard&&navigator.clipboard.writeText){
      navigator.clipboard.writeText(CODE).then(done).catch(fallback);
    }else fallback();
  }

  function bindCopy(scope){
    (scope||document).querySelectorAll('[data-copy-code]').forEach(function(btn){
      if(btn.getAttribute('data-copy-bound'))return;
      btn.setAttribute('data-copy-bound','1');
      btn.addEventListener('click',function(ev){
        ev.preventDefault();
        copyCode(btn);
      });
    });
  }

  function applyBar(){
    var bar=document.querySelector('.promo');
    if(!bar||phase==='off')return;
    bar.classList.add('hbar');
    bar.innerHTML='<span class="hb-in">'+SPARK+'<span class="hb-ev">New Year Sale</span><span class="hb-sep" aria-hidden="true">✦</span><span class="hb-offer"><b>10% off everything</b> with code <button type="button" class="hb-code" data-copy-code data-copy-label="HELLO2027" aria-label="Copy code HELLO2027">HELLO2027</button><span class="hb-long"> · Ends Jan 2</span></span><span class="hb-ship">Same-day shipping on orders before 3 PM CT</span><a class="hb-link" href="shop.html">Shop All <span aria-hidden="true">›</span></a></span>';
    bindCopy(bar);
  }

  function init(){applyBar();bindCopy(document);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
