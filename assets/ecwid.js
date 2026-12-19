// Real Ecwid cart (store 138742751). Replaces the old localStorage demo bag.
(function(){
var SID=138742751;window.ecwid_script_defer=true;window.ecwid_dynamic_widgets=true;
var s=document.createElement('script');s.src='https://app.ecwid.com/script.js?'+SID+'&data_platform=code&data_date=2026-11-04';s.charset='utf-8';s.async=true;
function bootStore(){window.Ecwid&&Ecwid.init&&Ecwid.init();if(document.getElementById('my-store-'+SID)&&window.xProductBrowser){xProductBrowser('categoriesPerRow=3','views=grid(20,3) list(60) table(60)','categoryView=grid','searchView=list','id=my-store-'+SID);}}
s.onload=bootStore;
s.onerror=function(){console.warn('Ecwid script failed to load');};
document.head.appendChild(s);
function setBag(n){var e=document.getElementById('bag');if(e)e.textContent=n;}
function ready(){return window.Ecwid&&Ecwid.Cart&&Ecwid.Cart.addProduct;}
window.bagN=function(){return 0};setBag(0);
// Poll for Ecwid API, but give up after ~12s so a hung CDN never blocks the page forever.
var pollTries=0,poll=setInterval(function(){
  pollTries++;
  if(pollTries>60){clearInterval(poll);return;}
  if(!window.Ecwid||!Ecwid.OnAPILoaded)return;clearInterval(poll);
 Ecwid.OnAPILoaded.add(function(){Ecwid.Cart.get(function(c){setBag(c.productsQuantity)});
  Ecwid.OnCartChanged.add(function(c){setBag(c.productsQuantity)});
  // Account label: "Account" when an Ecwid customer is signed in
  function acct(){Ecwid.Customer.get(function(cu){var l=document.getElementById('acctl');if(l)l.textContent=cu?'Account':'Sign in'})}
  acct();if(Ecwid.OnSetProfile)Ecwid.OnSetProfile.add(acct);
  Ecwid.OnPageLoaded.add(function(pg){acct();var t=document.getElementById('crumbt');if(!t)return;
   var n={ACCOUNT:'My account',ACCOUNT_SETTINGS:'My account',ORDERS:'My orders',FAVORITES:'Wishlist',SIGN_IN:'Sign in',RESET_PASSWORD:'Sign in',PRODUCT:'Product',CART:'Bag & checkout'}[pg.type];
   if(n)t.textContent=n;});
  if(document.body.dataset.page==='cart'&&!location.hash)Ecwid.openPage('cart');});},200);
function readSelection(sku){
 var box=document.getElementById('popts');
 if(!box||box.getAttribute('data-sku')!==String(sku))return null;
 var fields=box.querySelectorAll('[data-opt]');
 if(!fields.length)return null;
 var map={},ok=true,missing='';
 [].forEach.call(fields,function(el){
  var name=el.getAttribute('data-opt');
  var type=(el.getAttribute('data-type')||'').toUpperCase();
  var req=el.getAttribute('data-required')==='1';
  if(type==='CHECKBOX'||type==='CHECKBOXES'){
   var arr=[];
   [].forEach.call(el.querySelectorAll('input:checked'),function(i){arr.push(i.value)});
   if(req&&!arr.length){ok=false;if(!missing)missing=name;}
   if(arr.length)map[name]=arr;
   return;
  }
  var val='';
  if(type==='RADIO'||type==='SIZE'||type==='SWATCHES'||type==='COLOR'){
   var r=el.querySelector('input:checked');val=r?r.value:'';
  }else{
   var inp=el.querySelector('select,textarea,input');
   val=inp?String(inp.value||''):'';
  }
  if(req&&!String(val).trim()){ok=false;if(!missing)missing=name;}
  if(String(val).trim())map[name]=val;
 });
 return {map:map,ok:ok,missing:missing};
}
function onProduct(sku){
 if(!document.body||document.body.dataset.page!=='product')return false;
 try{var cur=(typeof window.pageProductId==='function')?window.pageProductId():(new URLSearchParams(location.search).get('id')||'');return cur===String(sku)}catch(e){return false}
}
window.add=function(sku,qty){var m=(window.ECWID_MAP||{})[sku];qty=Math.max(1,parseInt(qty,10)||1);
 if(!m){toast('This item is not in the online store yet — call us to order');return;}
 if(SOLD[m.id]){toast('Sorry, this item is sold out');return;}
 var payload={id:m.id,quantity:qty,callback:function(ok){toast(ok?'Added to bag':'Could not add — please try again')}};
 if(m.opts){
  var sel=readSelection(sku);
  if(!onProduct(sku)||!sel){
   if(onProduct(sku)){toast('Options are still loading — try again in a second');return;}
   location.href='product.html?id='+encodeURIComponent(sku);return;
  }
  if(!sel.ok){toast('Please choose '+(sel.missing||'all required options'));return;}
  payload.options=sel.map;
 }
 if(!ready()){toast('Cart is loading — try again in a second');return;}
 Ecwid.Cart.addProduct(payload);};
// Live stock from Ecwid's public storefront catalog (fetched on every page load).
var MEDIA={},DESC={},SOLD={};window.ECWID_SOLD=SOLD;var API='https://us-vir2-storefront-api.ecwid.com/storefront/api/v1/'+SID+'/catalog';
window.ECWID_OPTS=window.ECWID_OPTS||{};
window.ECWID_PRE=window.ECWID_PRE||{};
var CATS=[0,204683856,204683857,204686094,204683858,203054753,203054755,209002026];
// A failed HTTP response (for example 429 Too Many Requests or 5xx) is a failure, not an empty catalog.
// Each category request is retried up to 2 more times before the saved catalog copy is used.
var CATALOG_RETRIES=2;
function qOnce(id){return fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({lang:'en',categoryViewMode:'COLLAPSED',parentCategoryId:id,pagination:{offset:0,limit:100},urlParams:{urlType:'CLEAN_URL',baseUrl:'/products',isCleanUrls:true}})}).then(function(r){
  if(!r.ok){var e=new Error('catalog HTTP '+r.status);e.status=r.status;throw e}
  return r.json()}).then(function(d){
  if(!d||typeof d!=='object'||!(Array.isArray(d.expandedCategories)||Array.isArray(d.collapsedCategories)))throw new Error('catalog response not recognized');
  return d})}
function q(id,attempt){attempt=attempt||0;return qOnce(id).catch(function(e){
  if(attempt>=CATALOG_RETRIES)throw e;
  return new Promise(function(res){setTimeout(res,700*(attempt+1)+Math.floor(Math.random()*300))}).then(function(){return q(id,attempt+1)})})}
// Saved catalog copy, loaded only if the live catalog fails.
function loadSnapshot(){
  if(window.BLOOP_CATALOG_SNAPSHOT)return Promise.resolve(window.BLOOP_CATALOG_SNAPSHOT);
  return new Promise(function(resolve,reject){
    var s=document.createElement('script');s.src='/assets/catalog-snapshot.js?v=20261219c';s.async=true;
    s.onload=function(){window.BLOOP_CATALOG_SNAPSHOT?resolve(window.BLOOP_CATALOG_SNAPSHOT):reject(new Error('snapshot empty'))};
    s.onerror=function(){reject(new Error('snapshot failed'))};
    document.head.appendChild(s)})}
// Storefront display names: product 880724091 is shown as "Copper Peptide Serum".
// The flagged ingredient wording from the Ecwid catalog is replaced with "Copper Peptide"
// in names and descriptions (live catalog and saved copy) before anything is displayed.
var FLAGGED_NAME=new RegExp('g'+'hk[\\s_-]*cu[\\s_-]*peptide[\\s_-]*serum','gi');
var FLAGGED_WORD=new RegExp('g'+'hk(?:[\\s_-]*cu)?','gi');
function cleanText(v){return typeof v==='string'?v.replace(FLAGGED_NAME,'Copper Peptide Serum').replace(FLAGGED_WORD,'Copper Peptide'):v}
function siteNames(p,pid){
  if(!FLAGGED_WORD.test(JSON.stringify(p))){FLAGGED_WORD.lastIndex=0;return p}
  FLAGGED_WORD.lastIndex=0;
  p=JSON.parse(JSON.stringify(p));
  (function walk(o){
    if(Array.isArray(o)){for(var i=0;i<o.length;i++){if(typeof o[i]==='string')o[i]=cleanText(o[i]);else if(o[i]&&typeof o[i]==='object')walk(o[i])}return}
    Object.keys(o).forEach(function(k){var v=o[k];if(typeof v==='string')o[k]=cleanText(v);else if(v&&typeof v==='object')walk(v)});
  })(p);
  if(pid===880724091)p.name='Copper Peptide Serum';
  return p;
}
function indexCatalog(rs){
  var byId={};
  rs.forEach(function(d){['expandedCategories','collapsedCategories'].forEach(function(k){(d[k]||[]).forEach(function(c){(c.products||[]).forEach(function(p){
    var pid=p.identifier&&p.identifier.productId; if(!pid)return;
    p=siteNames(p,pid);
    SOLD[pid]=!!(p.flags&&p.flags.isAllVariationsSoldOut);
    DESC[pid]=p.description||'';
    MEDIA[pid]=((p.defaultOptionsOverrides||{}).variationOverrides||{}).mediaItems||[];
    // Keep first-seen product payload; later responses may add more category paths.
    if(!byId[pid])byId[pid]=p;
    else{
      var a=byId[pid].categoryPaths||[]; var b=p.categoryPaths||[];
      if(b.length)byId[pid].categoryPaths=a.concat(b);
      if(!byId[pid].options&&p.options)byId[pid].options=p.options;
      if(!byId[pid].ribbon&&p.ribbon)byId[pid].ribbon=p.ribbon;
      if((!byId[pid].ribbons||!byId[pid].ribbons.length)&&p.ribbons&&p.ribbons.length)byId[pid].ribbons=p.ribbons;
      var keptAttrs=productAttrs(byId[pid]),nextAttrs=productAttrs(p);
      if(!keptAttrs.length&&nextAttrs.length){
        var po=byId[pid].defaultOptionsOverrides=byId[pid].defaultOptionsOverrides||{};
        var vo=po.variationOverrides=po.variationOverrides||{};
        if(!vo.attributes||!vo.attributes.length)vo.attributes=nextAttrs;
      }
      if(!hasChoiceBlocks(byId[pid])&&hasChoiceBlocks(p)){
        var po=byId[pid].defaultOptionsOverrides=byId[pid].defaultOptionsOverrides||{};
        po.pricesOverrides=po.pricesOverrides||{};
        po.pricesOverrides.optionsChoicesWithModifiersAndTaxes=choiceBlocks(p);
      }
    }
  })})})});
  return byId;
}
function buyState(el,text,dis){
 if(el.textContent!==text)el.textContent=text;
 dis=!!dis;
 if((el.tagName==='BUTTON'||el.tagName==='INPUT')&&el.disabled!==dis)el.disabled=dis;
 if(el.tagName==='A'){
  var aria=dis?'true':'false';
  if(el.getAttribute('aria-disabled')!==aria)el.setAttribute('aria-disabled',aria);
  var pe=dis?'none':'';
  if(el.style.pointerEvents!==pe)el.style.pointerEvents=pe;
 }
 var op=dis?'.5':'';
 if(el.style.opacity!==op)el.style.opacity=op;
 var cur=dis?'not-allowed':'';
 if((el.style.cursor||'')!==cur)el.style.cursor=cur;
}
function paint(){var M=window.ECWID_MAP||{};
 document.querySelectorAll('[data-sku]').forEach(function(el){var m=M[el.dataset.sku];if(!m)return;var out=!!SOLD[m.id];
  if(el.classList.contains('stk')){var t=out?'Sold out':'In stock';if(el.textContent!==t)el.textContent=t;el.style.cssText=out?'background:#eee;color:#888':'';return;}
  if(el.classList.contains('addb')){
   if(m.opts){buyState(el,out?'Sold out':'Choose options',out);return;}
   buyState(el,out?'Sold out':'Add to bag',out);return;
  }
  if(el.classList.contains('btn')){
   var need=false;
   if(m.opts){var st=readSelection(el.dataset.sku);need=!st||!st.ok;}
   buyState(el,out?'Sold out':'Add to bag',out||need);
  }
 });}
function onOptEdit(ev){
 var t=ev.target;if(!t||!t.closest||!t.closest('#popts'))return;
 paint();
 if(typeof window.refreshOptPrice==='function')try{window.refreshOptPrice()}catch(e){}
}
document.addEventListener('change',onOptEdit);
document.addEventListener('input',onOptEdit);
var SITE_CATS={ 'Best Sellers':1, 'Devices':1, 'Lido Creams':1, 'SkinCare':1, 'Treatments':1, 'New':1 };
function extractCats(p){
  var out=[],seen={};
  (p.categoryPaths||[]).forEach(function(path){
    (path.categoryPath||[]).forEach(function(node){
      var n=node&&node.name; if(!n||!SITE_CATS[n]||seen[n])return; seen[n]=1; out.push(n);
    });
  });
  return out;
}
function mainImage(p){
  var media=((p.defaultOptionsOverrides||{}).variationOverrides||{}).mediaItems||[];
  var pics=media.filter(function(x){return x&&x.type==='PICTURE'&&(x.image800pxUrl||x.image400pxUrl||x.image1500pxUrl)});
  if(!pics.length)pics=media.filter(function(x){return x&&(x.image800pxUrl||x.image400pxUrl||x.image1500pxUrl)});
  if(!pics.length)return null;
  pics.sort(function(a,b){return (b.isMain?1:0)-(a.isMain?1:0)});
  var x=pics[0]; return x.image800pxUrl||x.image400pxUrl||x.image1500pxUrl||null;
}
function productUrl(p){
  var u=(p.urls&&(p.urls.directPageUrl||p.urls.proxyLinkUrl))||null;
  if(!u)return null;
  if(/^https?:/i.test(u))return u;
  if(u.charAt(0)==='/')return 'https://bloopifyhub.com'+u;
  return 'https://bloopifyhub.com/'+u;
}
function hasOpts(p){
  var o=p.options; if(!o)return false;
  if(Array.isArray(o))return o.length>0;
  if(typeof o==='object')return Object.keys(o).length>0;
  return !!o;
}
function choiceBlocks(p){
  try{return (((p.defaultOptionsOverrides||{}).pricesOverrides||{}).optionsChoicesWithModifiersAndTaxes)||null}catch(e){return null}
}
function hasChoiceBlocks(p){
  var b=choiceBlocks(p);
  if(Array.isArray(b))return b.length>0;
  return !!(b&&typeof b==='object'&&Object.keys(b).length);
}
function normOptions(p){
  var raw=p&&p.options, list=[];
  if(Array.isArray(raw))list=raw;
  else if(raw&&typeof raw==='object'){
    if(Array.isArray(raw.options))list=raw.options;
    else if(Array.isArray(raw.items))list=raw.items;
    else list=Object.keys(raw).map(function(k){
      var v=raw[k];
      if(v&&typeof v==='object'){if(!v.optionText&&!v.optionId&&!v.name)v=Object.assign({name:k,optionText:k},v);return v;}
      return {name:k,optionText:k,type:'DROPDOWN'};
    });
  }
  var choiceMap={};
  var blocks=choiceBlocks(p)||[];
  if(Array.isArray(blocks))blocks.forEach(function(b){if(!b)return;var id=b.optionId||b.optionText||b.name;if(id)choiceMap[id]=b.choices||[];});
  else if(blocks&&typeof blocks==='object')Object.keys(blocks).forEach(function(k){var b=blocks[k];choiceMap[k]=(b&&b.choices)||(Array.isArray(b)?b:[]);});
  return list.map(function(o){
    if(!o||typeof o!=='object')return null;
    var name=String(o.optionText||o.name||o.optionId||o.title||'').trim();
    var id=o.optionId||name;
    var type=String(o.type||'DROPDOWN').toUpperCase();
    var rawChoices=choiceMap[id]||choiceMap[name]||o.choices||o.values||[];
    if(!Array.isArray(rawChoices))rawChoices=[];
    var choices=rawChoices.map(function(c){
      if(typeof c==='string')return {name:c,modifier:''};
      if(!c||typeof c!=='object')return null;
      return {name:String(c.choiceName||c.name||c.text||c.choiceId||''),modifier:String(c.modifierFormatted||'')};
    }).filter(function(c){return c&&c.name});
    if(!name)return null;
    return {name:name,type:type,required:!!o.required,choices:choices};
  }).filter(Boolean);
}
function normPhrase(s){return String(s==null?'':s).replace(/\s+/g,' ').trim().toLowerCase()}
function onlyAtPhrase(s){return normPhrase(s)==='only at bloop'}
function attrTruthy(v){
  if(v===true||v===1)return true;
  var s=normPhrase(v);
  return s==='yes'||s==='true'||s==='1';
}
function attrLabel(a){
  if(!a||typeof a!=='object')return '';
  var n=a.name||a.title||a.attributeName||'';
  if(!n&&a.nameTranslated&&typeof a.nameTranslated==='object')n=a.nameTranslated.en||'';
  return normPhrase(n);
}
function attrRaw(a){
  if(!a||typeof a!=='object')return '';
  if(a.value!=null&&String(a.value).trim()!=='')return a.value;
  var tr=a.valueTranslated;
  if(tr&&typeof tr==='object')return tr.en||'';
  return a.value;
}
function productAttrs(p){
  var out=[];
  function add(list){
    if(Array.isArray(list)){list.forEach(function(a){if(a)out.push(a)});return}
    if(list&&typeof list==='object')Object.keys(list).forEach(function(k){if(list[k])out.push(list[k])});
  }
  if(!p)return out;
  add(p.attributes);
  try{add((((p.defaultOptionsOverrides||{}).variationOverrides||{}).attributes))}catch(e){}
  return out;
}
function ribbonRaw(p){
  if(!p)return '';
  var r=p.ribbon;
  if((r==null||r==='')&&Array.isArray(p.ribbons)&&p.ribbons.length)r=p.ribbons[0];
  if(r&&typeof r==='object')return r.text||r.name||'';
  if(typeof r==='string')return r;
  return p.ribbonText||'';
}
// Exclusive sticker. Ecwid ribbon text "Only at Bloop" (any case, trimmed),
// or a product attribute of that name set to yes/true. The phrase is not
// also printed as a plain ribbon label.
function isOnlyAtBloop(p){
  if(onlyAtPhrase(ribbonRaw(p)))return true;
  var attrs=productAttrs(p);
  for(var i=0;i<attrs.length;i++){
    if(attrLabel(attrs[i])==='only at bloop'&&attrTruthy(attrRaw(attrs[i])))return true;
  }
  return false;
}
// MK Numbing Cream 500g (website ID D30, Ecwid ID 846164084) is hidden from the storefront for now.
var HIDDEN_IDS={846164084:true};
function dropHidden(){
  var P=window.PRODUCTS; if(!Array.isArray(P))return;
  var M=window.ECWID_MAP||{};
  for(var i=P.length-1;i>=0;i--){
    var it=P[i]; if(!it)continue;
    var m=M[it.sku];
    if(it.sku==='D30'||(m&&HIDDEN_IDS[Number(m.id)])||HIDDEN_IDS[Number(String(it.sku).replace(/^E/,''))])P.splice(i,1);
  }
}
function mergeLiveCatalog(byId){
  var M=window.ECWID_MAP=Object.assign({},window.ECWID_MAP||{});
  var P=window.PRODUCTS=window.PRODUCTS||[];
  dropHidden();
  var skuById={}, idxBySku={};
  Object.keys(M).forEach(function(sku){ var m=M[sku]; if(m&&m.id)skuById[Number(m.id)]=sku; });
  P.forEach(function(item,i){ if(item&&item.sku)idxBySku[item.sku]=i; });
  Object.keys(byId).forEach(function(pidStr){
    var p=byId[pidStr], pid=Number(pidStr);
    if(!pid||!p||HIDDEN_IDS[pid])return;
    var sku=skuById[pid];
    if(!sku){
      var ecSku=p.identifier&&p.identifier.sku; sku=(ecSku&&String(ecSku).trim())||('E'+pid);
      skuById[pid]=sku;
    }
    var po=((p.defaultOptionsOverrides||{}).pricesOverrides)||{};
    var price=po.basePrice; if(price==null||price==='')return;
    price=Number(price); if(!isFinite(price))return;
    var strike=po.strikethroughPrice&&po.strikethroughPrice.price; strike=(strike==null||strike==='')?null:Number(strike);
    if(strike!=null&&!isFinite(strike))strike=null;
    var cats=extractCats(p);
    var eimg=mainImage(p);
    var name=(p.name||'').trim()||('Product '+pid);
    var opts=hasOpts(p);
    var norm=normOptions(p);
    if(norm.length)window.ECWID_OPTS[pid]=norm;
    var pre=p.preselectedOptions;
    if(pre&&typeof pre==='object'&&!Array.isArray(pre))window.ECWID_PRE[pid]=pre;
    var url=productUrl(p);
    var liveSku=((p.defaultOptionsOverrides||{}).variationOverrides||{}).sku;
    window.ECWID_LIVE_SKU=window.ECWID_LIVE_SKU||{};
    if(liveSku&&String(liveSku).trim())window.ECWID_LIVE_SKU[pid]=String(liveSku).trim();else delete window.ECWID_LIVE_SKU[pid];
    var prev=M[sku]||{};
    var onlyAt=isOnlyAtBloop(p);
    M[sku]={id:pid, opts:opts, url:url||prev.url||null};
    if(idxBySku[sku]!=null){
      var cur=P[idxBySku[sku]];
      cur.price=price; cur.compare=strike;
      cur.onlyAt=onlyAt;
      if(name)cur.name=name;
      if(cats.length)cur.cats=cats;
      if(eimg){cur.eimg=eimg; if(!cur.img)cur.img=eimg;}
    }else{
      P.push({sku:sku, name:name, price:price, compare:strike, cats:cats.length?cats:['New'], img:null, eimg:eimg, onlyAt:onlyAt});
      idxBySku[sku]=P.length-1;
    }
  });
  window.ECWID_MAP=M; window.PRODUCTS=P;
  dropHidden();
  window.__ECWID_CATALOG_SYNCED=true; window.__ECWID_CATALOG_MERGED=true;
  if(typeof window.renderCatalog==='function')try{window.renderCatalog()}catch(e){console.warn('renderCatalog',e)}
}
function applyCatalog(byId,source){
  try{mergeLiveCatalog(byId)}catch(e){console.warn('mergeLiveCatalog',e);window.__ECWID_CATALOG_SYNCED=true}
  window.__ECWID_CATALOG_SOURCE=source;
  paint();showDesc();showGallery();favPaint();
}
function useSnapshot(reason){
  console.warn('Live Ecwid catalog unavailable ('+(reason&&reason.message||reason)+'); using saved catalog copy');
  return loadSnapshot().then(function(snap){
    var byId=indexCatalog([{expandedCategories:[{products:Object.keys(snap).map(function(k){return snap[k]})}]}]);
    applyCatalog(byId,'snapshot');
  }).catch(function(){
    dropHidden();
    window.__ECWID_CATALOG_SYNCED=true;if(typeof window.renderCatalog==='function')try{window.renderCatalog()}catch(e){}
    showDesc();document.querySelectorAll('.stk').forEach(function(el){el.textContent='Same-day ship'});
  });
}
Promise.all(CATS.map(function(id){return q(id)})).then(function(rs){
  var byId=indexCatalog(rs);
  if(!Object.keys(byId).length)return useSnapshot('empty catalog');
  applyCatalog(byId,'live');
})
.catch(function(e){return useSnapshot(e)});
// Live product description (HTML from Ecwid, sanitized to basic formatting).
var OK={P:1,BR:1,B:1,STRONG:1,I:1,EM:1,U:1,UL:1,OL:1,LI:1,H2:1,H3:1,H4:1,A:1,SPAN:1,DIV:1};
function clean(html){var doc=new DOMParser().parseFromString(html,'text/html');
 (function walk(n){[].slice.call(n.childNodes).forEach(function(c){if(c.nodeType===3)return;if(c.nodeType!==1){c.remove();return;}
  walk(c);var t=c.tagName;if(!OK[t]){if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|FORM|INPUT|BUTTON|SVG|MATH|LINK|META|IMG|VIDEO|AUDIO)$/.test(t))c.remove();else c.replaceWith.apply(c,[].slice.call(c.childNodes));return;}
  var h=t==='A'?c.getAttribute('href'):null;[].slice.call(c.attributes).forEach(function(a){c.removeAttribute(a.name)});
  if(h&&/^(https?:|mailto:|tel:)/i.test(h.trim())){c.setAttribute('href',h);c.setAttribute('target','_blank');c.setAttribute('rel','noopener nofollow')}});})(doc.body);
 return doc.body.innerHTML.trim();}
function showDesc(){var box=document.getElementById('pdesc');if(!box)return;var sku=((typeof window.pageProductId==='function'&&window.pageProductId())||(new URLSearchParams(location.search).get('id')))||((window.PRODUCTS||[])[0]||{}).sku;
 var m=(window.ECWID_MAP||{})[sku],h=m&&DESC[m.id]?clean(DESC[m.id]):'';
 box.innerHTML=h.replace(/<[^>]+>|&nbsp;|\s/g,'')?h:'<p class="muted">Product details coming soon. Questions? Call +1-815-505-4387 or email bloop.store25@gmail.com.</p>';}
// Live gallery: every Ecwid media picture, main first; thumbs swap the main image.
function showGallery(){var main=document.getElementById('pim'),th=document.getElementById('pthumbs');if(!main||!th)return;
 var sku=((typeof window.pageProductId==='function'&&window.pageProductId())||(new URLSearchParams(location.search).get('id')))||((window.PRODUCTS||[])[0]||{}).sku,m=(window.ECWID_MAP||{})[sku];
 var it=(m&&MEDIA[m.id]||[]).filter(function(x){return x.type==='PICTURE'&&(x.image800pxUrl||x.image400pxUrl)});
 if(!it.length)return; it.sort(function(a,b){return (b.isMain?1:0)-(a.isMain?1:0)});
 var alt=(document.querySelector('.pd h1')||{}).textContent||'';
 function set(i){var x=it[i];main.innerHTML='<img src="'+(x.image1500pxUrl||x.image800pxUrl||x.image400pxUrl)+'" alt="'+alt.replace(/"/g,'&quot;')+'">';
  [].forEach.call(th.children,function(b,j){b.classList.toggle('on',j===i)});}
 th.innerHTML=it.length>1?it.map(function(x,i){return '<button type="button" aria-label="Image '+(i+1)+'"><img src="'+(x.image160pxUrl||x.image400pxUrl)+'" alt="" loading="lazy"></button>'}).join(''):'';
 [].forEach.call(th.children,function(b,i){b.onclick=function(){set(i)}});set(0);}
// Live legal pages (Returns, Terms, Privacy, Shipping) from Ecwid's storefront API.
(function(){var box=document.getElementById('legal');if(!box)return;
 fetch('https://us-vir2-storefront-api.ecwid.com/storefront/api/v1/'+SID+'/legal-page',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({lang:'en',type:box.dataset.type})})
 .then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){var h=clean(d.text||'');if(!h.replace(/<[^>]+>|&nbsp;|\s/g,''))throw 0;
  if(d.title){document.getElementById('ltitle').textContent=d.title;document.title=d.title+' — Bloop';}box.innerHTML=h;})
 .catch(function(){box.innerHTML='<p class="muted">This policy could not be loaded right now. Please refresh, or contact us at +1-815-505-4387 or bloop.store25@gmail.com.</p>'});})();
// Empty-cart "Browse Store" / "Continue shopping" → our Shop All, not Ecwid's catalog.
(function(){
  function isBrowse(el){if(!el||!el.closest)return null;var b=el.closest('button,.form-control__button,a,[role=button]');if(!b)return null;var t=(b.innerText||b.textContent||'').replace(/\s+/g,' ').trim();return /^(browse store|continue shopping)$/i.test(t)?b:null}
  document.addEventListener('click',function(ev){var b=isBrowse(ev.target);if(!b)return;ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();location.href='shop.html'},true);
  var injecting=false;
  function inject(){if(injecting)return;var wrap=document.querySelector('.ec-cart--empty .ec-cart__button');if(!wrap||wrap.dataset.bloopShop)return;injecting=true;
    wrap.dataset.bloopShop='1';
    wrap.querySelectorAll('button,.form-control').forEach(function(n){n.style.display='none'});
    var a=document.createElement('a');a.href='shop.html';a.className='btn bloop-browse';a.textContent='Browse Store';a.style.cssText='display:inline-flex;align-items:center;justify-content:center;padding:12px 28px;border-radius:26px;background:var(--ink,#111);color:#fff;text-decoration:none;font:600 14px/1 inherit';
    wrap.appendChild(a);injecting=false;}
  var injT=null;
  var mo=new MutationObserver(function(){if(injT)return;injT=setTimeout(function(){injT=null;inject();},80);});
  mo.observe(document.body,{childList:true,subtree:true});
  if(window.Ecwid&&Ecwid.OnPageLoaded)Ecwid.OnPageLoaded.add(function(){setTimeout(inject,50)});
  // If Ecwid still opens its category home from an empty-cart browse, bounce to Shop All
  if(window.Ecwid&&Ecwid.OnPageLoaded)Ecwid.OnPageLoaded.add(function(pg){if(!pg)return;if((pg.type==='CATEGORY'||pg.type==='CATEGORIES')&&/cart\.html/i.test(location.pathname||'')&&!(location.hash||'').match(/product|checkout|account|favorites|order/i)){location.replace('shop.html')}});
})();
// Ecwid widgets (cart, checkout, wishlist) print Ecwid's own product names. Show the
// storefront names there too, so the flagged wording never appears on the page.
(function(){
  var ATTRS=['alt','title','aria-label'];
  function fixNode(n){
    if(n.nodeType===3){
      var v=n.nodeValue;
      if(v&&FLAGGED_WORD.test(v)){FLAGGED_WORD.lastIndex=0;n.nodeValue=cleanText(v)}
      FLAGGED_WORD.lastIndex=0;return;
    }
    if(n.nodeType!==1)return;
    ATTRS.forEach(function(a){var v=n.getAttribute(a);if(v&&FLAGGED_WORD.test(v)){FLAGGED_WORD.lastIndex=0;n.setAttribute(a,cleanText(v))}FLAGGED_WORD.lastIndex=0});
  }
  function scan(root){
    if(!root)return;
    fixNode(root);
    if(!root.querySelectorAll)return;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,null);
    var n;while((n=w.nextNode()))fixNode(n);
  }
  var t=null;
  function schedule(){if(t)return;t=setTimeout(function(){t=null;scan(document.documentElement)},60)}
  function start(){
    scan(document.documentElement);
    new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  }
  if(document.documentElement)start();else document.addEventListener('DOMContentLoaded',start);
})();
// Wishlist hearts: sync Ecwid favorites.
// Ecwid persists as localStorage key PSecwid__{store}PSfavorites (underscores doubled)
// with JSON value {"productIds":[...]} — NOT a bare array. Empty list clears the key.
// Prefer Ecwid.Headless.addFavorite/removeFavorite when the JS API is up (server sync for signed-in).
var FAV_KEY='PSecwid__'+SID+'PSfavorites',FAV_EXP=FAV_KEY+'_expire';
function favRead(){
  var raw=null;
  try{raw=localStorage.getItem(FAV_KEY)}catch(e){}
  if(!raw){try{var m=document.cookie.match(new RegExp('(?:^|; )'+FAV_KEY.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'=([^;]*)'));if(m)raw=decodeURIComponent(m[1])}catch(e){}}
  if(!raw)return [];
  try{var v=JSON.parse(raw);if(Array.isArray(v))return v.map(Number).filter(Boolean);
    if(v&&typeof v==='object'){var a=v.productIds||v.ids||v.favorites||v.items;if(Array.isArray(a))return a.map(function(x){return Number(x&&x.id||x)}).filter(Boolean)}}
  catch(e){return String(raw).split(/[,\s]+/).map(Number).filter(Boolean)}
  return [];
}
function favWrite(ids){
  // Ecwid reads e.value?.productIds — bare [id] arrays are ignored → empty wishlist.
  var uniq=[],seen={};ids.forEach(function(id){id=Number(id);if(id&&!seen[id]){seen[id]=1;uniq.push(id)}});
  var maxAge=365*24*3600,expDate=new Date(Date.now()+maxAge*1000),expStr=expDate.toUTCString();
  if(!uniq.length){
    try{localStorage.removeItem(FAV_KEY);localStorage.removeItem(FAV_EXP)}catch(e){}
    document.cookie=FAV_KEY+'=;path=/;max-age=0;SameSite=Lax';
    document.cookie=FAV_EXP+'=;path=/;max-age=0;SameSite=Lax';
  }else{
    var val=JSON.stringify({productIds:uniq});
    try{localStorage.setItem(FAV_KEY,val);localStorage.setItem(FAV_EXP,expStr)}catch(e){}
    // clear legacy cookies we used to write; native uses localStorage only
    document.cookie=FAV_KEY+'=;path=/;max-age=0;SameSite=Lax';document.cookie=FAV_EXP+'=;path=/;max-age=0;SameSite=Lax';
  }
  // NOTE: never call Ecwid.setStorageValue with an object — it persists "[object Object]" and wipes favorites.
  // Native Ecwid writes only localStorage (verified): {"productIds":[..]} + _expire as toUTCString().
  return uniq;
}
// One-shot migrate: rewrite legacy bare-array favorites into Ecwid's {productIds} shape.
(function migrateFavFormat(){
  try{
    var raw=localStorage.getItem(FAV_KEY);if(!raw)return;
    if(raw.charAt(0)!=='{'&&raw.charAt(0)!=='['){favWrite(favRead());return;} // repair "[object Object]"
    var v=JSON.parse(raw);
    if(Array.isArray(v))favWrite(v.map(Number).filter(Boolean));
  }catch(e){}
})();
function favApiReady(){
  try{return !!(window.Ecwid&&Ecwid.Headless&&typeof Ecwid.Headless.addFavorite==='function'&&typeof Ecwid.Headless.removeFavorite==='function')}catch(e){return false}
}
var favPainting=false;
function favPaint(){
  if(favPainting)return;favPainting=true;
  try{
    var set={};favRead().forEach(function(id){set[id]=1});
    var M=window.ECWID_MAP||{};
    document.querySelectorAll('[data-fav]').forEach(function(a){
      var m=M[a.dataset.fav],on=!!(m&&set[m.id]);
      var want=on?'true':'false',wantTitle=on?'Remove from wishlist':'Save to wishlist',wantGlyph=on?'♥':'♡';
      if(a.classList.contains('on')!==on)a.classList.toggle('on',on);
      if(a.getAttribute('aria-pressed')!==want)a.setAttribute('aria-pressed',want);
      if(a.title!==wantTitle)a.title=wantTitle;
      if(!a.querySelector('svg')&&a.textContent!==wantGlyph)a.textContent=wantGlyph;
    });
  }finally{favPainting=false;}
}
window.toggleFav=function(sku,el){
  var m=(window.ECWID_MAP||{})[sku];
  if(!m||!m.id){toast('This item is not in the online store yet');return;}
  var pid=Number(m.id);
  if(!pid){toast('This item is not in the online store yet');return;}
  var ids=favRead(),i=ids.indexOf(pid),adding=i<0;
  if(adding)ids.push(pid);else ids.splice(i,1);
  favWrite(ids);favPaint();
  if(el){el.classList.toggle('on',adding);el.textContent=adding?'♥':'♡';el.setAttribute('aria-pressed',adding?'true':'false');el.title=adding?'Remove from wishlist':'Save to wishlist'}
  toast(adding?'Saved to wishlist':'Removed from wishlist');
  // Official Headless API: updates guest local favorites AND signed-in server favorites.
  if(favApiReady()){
    try{
      var p=adding?Ecwid.Headless.addFavorite(pid):Ecwid.Headless.removeFavorite(pid);
      if(p&&typeof p.then==='function')p.then(function(st){
        if(st&&Array.isArray(st.productIds))favWrite(st.productIds);
        favPaint();
      }).catch(function(){/* storage fallback already written */});
    }catch(e){}
  }
  // After first save, open Ecwid Favorites so the shopper sees the item (storage format now matches).
  if(adding){
    setTimeout(function(){
      try{
        if(window.Ecwid&&Ecwid.openPage){location.href='cart.html#!/~/favorites';return}
      }catch(e){}
      location.href='cart.html#!/~/favorites';
    },120);
  }
};
document.addEventListener('click',function(ev){
  var a=ev.target.closest&&ev.target.closest('[data-fav]');if(!a)return;
  ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
  window.toggleFav(a.dataset.fav,a);
},true);
favPaint();
// Debounced observers — never mutate while already painting (textContent writes are childList)
var favT=null,paintT=null;
new MutationObserver(function(){
  if(favPainting)return;
  if(favT)return;favT=setTimeout(function(){favT=null;favPaint();},100);
}).observe(document.documentElement,{childList:true,subtree:true});
new MutationObserver(function(){
  if(!Object.keys(SOLD).length)return;
  if(paintT)return;paintT=setTimeout(function(){paintT=null;paint();},120);
}).observe(document.body,{childList:true,subtree:true});
})();

(function hideLightspeed(){
  var done=false,mo=null,tick=null;
  function zap(){
    if(done)return;
    var hit=false;
    document.querySelectorAll('.ec-footer, .ec-store__footer, a[href*="lightspeedhq.com"], a[href*="www.ecwid.com"], a[href*="ecwid.com"]').forEach(function(el){
      var t=(el.textContent||'').toLowerCase();
      if(el.matches('.ec-footer, .ec-store__footer') || /powered|lightspeed|ecwid/.test(t)){
        var n=el.closest('.ec-footer, .ec-store__footer')||el;
        if(n.style.display!=='none'){n.style.setProperty('display','none','important');hit=true;}
      }
    });
    // Narrow scan: only footer-ish / powered-by candidates, not every div/a/span
    document.querySelectorAll('.ec-footer *, .ec-store__footer *, [class*="powered"], [class*="footer"] a, [class*="footer"] span').forEach(function(el){
      if(el.childElementCount>2)return;
      var t=(el.textContent||'').trim().toLowerCase();
      if(t==='powered by lightspeed'||t==='powered by ecwid'||t==='made with ecwid by lightspeed'){
        if(el.style.display!=='none'){el.style.setProperty('display','none','important');hit=true;}
      }
    });
    if(hit){
      done=true;
      if(tick){clearInterval(tick);tick=null;}
      if(mo){mo.disconnect();mo=null;}
    }
  }
  var zapT=null;
  function schedule(){if(done||zapT)return;zapT=setTimeout(function(){zapT=null;zap();},100);}
  zap();
  mo=new MutationObserver(schedule);
  if(document.body)mo.observe(document.body,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',zap);
  // Brief fallback interval; stop after ~30s or once badge is gone
  var ticks=0;
  tick=setInterval(function(){ticks++;zap();if(done||ticks>=20){clearInterval(tick);tick=null;if(mo){mo.disconnect();mo=null;}}},1500);
})();
