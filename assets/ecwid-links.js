/* Ecwid storefront links -> Bloop product pages.
   Ecwid builds product links from its own address formats, which this site does not use:
     hash links   https://bloopifyhub.com/#!/NAME/p/ECWID_ID/category=0
     clean links  https://bloopifyhub.com/products/NAME-pECWID_ID  (and /products/slug)
   The website product page is product.html?id=WEBSITE_ID. This file maps each Ecwid
   product ID (and Ecwid slug) to the existing website ID and forwards the visitor there.
   Existing product.html?id=WEBSITE_ID links are never changed.
   Table row: [websiteId, ecwidProductId, ecwidSku, ecwidSlug, ecwidRouteSlug, ecwidCleanPath] */
(function(){
var T=[
  ["D1",846162092,"D54","0-3-ampoules-10-pcs","0-3-AMPOULES-10-PCS","0-3-AMPOULES-10-PCS-p846162092"],
  ["D10",846164080,"D45","collevia-rh-collagen","COLLEVIA-RH-COLLAGEN","COLLEVIA-RH-COLLAGEN-p846164080"],
  ["D11",846162094,"D44","crystal-multi-needle-20-pcs","CRYSTAL-MULTI-NEEDLE-20-PCS","CRYSTAL-MULTI-NEEDLE-20-PCS-p846162094"],
  ["D12",846161349,"D43","curenex-rejuvenating-mask","CURENEX-REJUVENATING-MASK","CURENEX-REJUVENATING-MASK-p846161349"],
  ["D13",846164086,"D40","dr-pen-a6","Dr-Pen-A6","Dr-Pen-A6-p846164086"],
  ["D15",846161342,"D39","dr-pen-a7","Dr-Pen-A7","Dr-Pen-A7-p846161342"],
  ["D16",846164088,"D38","dr-pen-a7-needle-cartridges","Dr-Pen-A7-Needle-Cartridges","Dr-Pen-A7-Needle-Cartridges-p846164088"],
  ["D17",846162090,"D37","dr-pen-m8s-needle-cartridges","Dr-Pen-M8S-Needle-Cartridges","Dr-Pen-M8S-Needle-Cartridges-p846162090"],
  ["D19",846161356,"D35","fatlab-patches-8x","FATLAB-PATCHES-8X","FATLAB-PATCHES-8X-p846161356"],
  ["D2",846164089,"D53","0-5-ampoules-10pcs","0-5-AMPOULES-10PCS","0-5-AMPOULES-10PCS-p846164089"],
  ["D20",846161350,"D34","glutathione-film","GLUTATHIONE-FILM","GLUTATHIONE-FILM-p846161350"],
  ["D21",846164083,"D33","hairiz-exo-scalp-care-shampoo","Hairiz-Exo-Scalp-Care-Shampoo","Hairiz-Exo-Scalp-Care-Shampoo-p846164083"],
  ["D22",846162097,"D29","ipl-hair-removal","IPL-HAIR-REMOVAL","IPL-HAIR-REMOVAL-p846162097"],
  ["D23",846161351,"D26","isotonic-sodium-chloride-syringe-10ml","Isotonic-Sodium-Chloride-Syringe-10ml","Isotonic-Sodium-Chloride-Syringe-10ml-p846161351"],
  ["D24",846164087,"D28","isotonic-sodium-solution-saline-50-bottles","ISOTONIC-SODIUM-SOLUTION-SALINE-50-BOTTLES","ISOTONIC-SODIUM-SOLUTION-SALINE-50-BOTTLES-p846164087"],
  ["D25",846161345,"D27","isotonic-sodium-solution-saline-5pcs","ISOTONIC-SODIUM-SOLUTION-SALINE-5PCS","ISOTONIC-SODIUM-SOLUTION-SALINE-5PCS-p846161345"],
  ["D26",846161357,"D25","j-cain-numbing-cream","J-Cain-Numbing-Cream","J-Cain-Numbing-Cream-p846161357"],
  ["D27",846164085,"D24","jtn-meso-needle-30g","JTN-Meso-Needle-30G","JTN-Meso-Needle-30G-p846164085"],
  ["D28",846164078,"D23","kojic-acid-brightening-mask-4pcs","KOJIC-ACID-BRIGHTENING-MASK-4PCS","KOJIC-ACID-BRIGHTENING-MASK-4PCS-p846164078"],
  ["D29",846162095,"D22","lexyfill-volume-cream","LEXYFILL-VOLUME-CREAM","LEXYFILL-VOLUME-CREAM-p846162095"],
  ["D3",846161344,"D52","3d-collagen-eye-mask","3D-COLLAGEN-EYE-MASK","3D-COLLAGEN-EYE-MASK-p846161344"],
  ["D30",846164084,"D21","mk-numbing-cream-500g","MK-NUMBING-CREAM-500G","MK-NUMBING-CREAM-500G-p846164084"],
  ["D32",846162098,"d1","nad-prime","NAD-PRIME","NAD-PRIME-p846162098"],
  ["D33",846162099,"D19","neo-cain-30-g-10-56","NEO-CAIN-30-g-10-56","NEO-CAIN-30-g-10-56-p846162099"],
  ["D34",846164090,"D18","novanad-500mg-nad","NOVANAD-500MG-NAD","NOVANAD-500MG-NAD-p846164090"],
  ["D35",846161348,"D17","pdrn-collagen-gel-mask-4pcs","PDRN-COLLAGEN-GEL-MASK-4PCS","PDRN-COLLAGEN-GEL-MASK-4PCS-p846161348"],
  ["D36",846161352,"D16","pdrn-skin-booster","PDRN-SKIN-BOOSTER","PDRN-SKIN-BOOSTER-p846161352"],
  ["D37",846161347,"D15","plla-cube","PLLA-CUBE","PLLA-CUBE-p846161347"],
  ["D38",846161343,"D14","pn-pro-eye","PN-pro-Eye","PN-pro-Eye-p846161343"],
  ["D39",846161358,"D13","profhilo-haskin","PROFHILO-HASKIN","PROFHILO-HASKIN-p846161358"],
  ["D4",846164079,"D51","ami-eyes-pdrn-2-ml","AMI-EYES-PDRN-2-ML","AMI-EYES-PDRN-2-ML-p846164079"],
  ["D40",846162091,"D11","puri-heal-glow","PURI-HEAL-GLOW","PURI-HEAL-GLOW-p846162091"],
  ["D41",846164082,"D10","puri-heal-lucent","Puri-Heal-Lucent","Puri-Heal-Lucent-p846164082"],
  ["D42",846162087,"D9","puri-pdrn","Puri-PDRN","Puri-PDRN-p846162087"],
  ["D43",846162093,"D6","rean-pdrn-eye-drops-0-5ml-x-30-vials","Rean-PDRN-Eye-Drops-0-5ml-x-30-Vials","Rean-PDRN-Eye-Drops-0-5ml-x-30-Vials-p846162093"],
  ["D44",846161353,"D8","red-picosecond-laser","RED-PICOSECOND-LASER","RED-PICOSECOND-LASER-p846161353"],
  ["D45",846164091,"D7","retinol-shot-tightning-serum","RETINOL-SHOT-TIGHTNING-SERUM","RETINOL-SHOT-TIGHTNING-SERUM-p846164091"],
  ["D46",846162096,"D5","sm-cream-500g","SM-CREAM-500g","SM-CREAM-500g-p846162096"],
  ["D47",846162088,"D4","sm-lido-cream-30g","SM-LIDO-CREAM-30G","SM-LIDO-CREAM-30G-p846162088"],
  ["D6",846161354,"D50","bentpla-gel-anti-bruise-gel","BENTPLA-GEL-ANTI-BRUISE-GEL","BENTPLA-GEL-ANTI-BRUISE-GEL-p846161354"],
  ["D7",846161346,"D49","blue-picosecond-laser-pen","BLUE-PICOSECOND-LASER-PEN","BLUE-PICOSECOND-LASER-PEN-p846161346"],
  ["D8",846161355,"D47","collagen-gel-eye-mask","COLLAGEN-GEL-EYE-MASK","COLLAGEN-GEL-EYE-MASK-p846161355"],
  ["D9",846164077,"D46","collagen-shot-ampoule","COLLAGEN-SHOT-AMPOULE","COLLAGEN-SHOT-AMPOULE-p846164077"],
  ["E846162089",846162089,"D20","muchcaine-30g","MUCHCAINE-30G","MUCHCAINE-30G-p846162089"],
  ["E877079576",877079576,"d3","soonsu-shining-peel","Soonsu-Shining-Peel","Soonsu-Shining-Peel-p877079576"],
  ["E877079577",877079577,"D12","puri-aqua-exo","PURI-AQUA-EXO","PURI-AQUA-EXO-p877079577"],
  ["E877079578",877079578,"D36","exobloom","ExoBloom","ExoBloom-p877079578"],
  ["E877080084",877080084,"D30","inpepta-collaburst-advanced-peptide-skin-booster","INPEPTA-CollaBurst-Advanced-Peptide-Skin-Booster","INPEPTA-CollaBurst-Advanced-Peptide-Skin-Booster-p877080084"],
  ["E877080085",877080085,"D32","inpepta-collaburst-hydrogel","INPEPTA-CollaBurst-Hydrogel","INPEPTA-CollaBurst-Hydrogel-p877080085"],
  ["E877080086",877080086,"d2","visocell-pn-exosome","VISOCELL-PN-EXOSOME","VISOCELL-PN-EXOSOME-p877080086"],
  ["E877081762",877081762,"D31","inpepta-collaburst-vial","INPEPTA-CollaBurst-Vial","INPEPTA-CollaBurst-Vial-p877081762"],
  ["E877081763",877081763,"D42","curenex-rejuvenating-ampoule-5-ml-x-5-vials","CURENEX-Rejuvenating-Ampoule-5-mL-x-5-Vials","CURENEX-Rejuvenating-Ampoule-5-mL-x-5-Vials-p877081763"],
  ["E877081764",877081764,"D41","devulox-400u","DEVULOX-400U","DEVULOX-400U-p877081764"],
  ["E880699921",880699921,"D48","bloop-copper-peptide-hair-growth-serum","Bloop-Copper-Peptide-Hair-Growth-Serum","Bloop-Copper-Peptide-Hair-Growth-Serum-p880699921"],
  ["E880699997",880699997,"D49","bloop-pdrn-repair-serum","Bloop-PDRN-Repair-Serum","Bloop-PDRN-Repair-Serum-p880699997"],
  ["E880724091",880724091,"D50","copper-peptide-serum","Copper-Peptide-Serum","Copper-Peptide-Serum-p880724091"],
  ["E882620497",882620497,"","puri-cell-full-matrix-ecm-booster","PURI-CELL-Full-Matrix-ECM-Booster","PURI-CELL-Full-Matrix-ECM-Booster-p882620497"]
];
var byId={},bySlug={},siteIds={},skuHits={},bySite={};
T.forEach(function(r){
  var e={w:r[0],id:r[1],sku:r[2],slug:r[3],route:r[4],path:r[5]};
  byId[e.id]=e; siteIds[e.w]=e; bySite[e.w]=e;
  [e.slug,e.route,e.path].forEach(function(s){if(s)bySlug[String(s).toLowerCase()]=e});
  if(e.sku){var k=e.sku.toLowerCase();(skuHits[k]=skuHits[k]||[]).push(e)}
});
window.BLOOP_ECWID_LINKS={byId:byId,bySite:bySite};
/* SKU shown on the product page: the SKU Ecwid has for that product, when known. */
window.bloopDisplaySku=function(websiteId){var e=bySite[websiteId];return e&&e.sku?e.sku:""};
function keptQuery(){
  var out=[];
  try{new URLSearchParams(location.search).forEach(function(v,k){if(k!=="id")out.push(encodeURIComponent(k)+"="+encodeURIComponent(v))})}catch(e){}
  return out.length?"&"+out.join("&"):"";
}
function go(w){if(w==="D30"){location.replace("/lido-creams.html");return}location.replace("/product.html?id="+encodeURIComponent(w)+keptQuery())}
function dec(s){try{return decodeURIComponent(s)}catch(e){return s}}

/* 1) Ecwid hash links: #!/NAME/p/ID, #!/NAME/p/ID/category=0, #!/p/ID, #!/~/product/id=ID */
function fromHash(){
  var h=location.hash||"";
  if(h.indexOf("#!")!==0)return null;
  var m=h.match(/\/p\/(\d+)(?:[\/?&]|$)/)||h.match(/[?&\/](?:id|productId)=(\d+)(?:[&\/]|$)/i);
  if(!m)return null;
  return byId[+m[1]]||{unknown:true};
}
/* 2) Ecwid clean links under /products/ */
function fromPath(){
  var p=dec(location.pathname||"");
  var m=p.match(/\/products(?:\/+(.*))?$/i);
  if(!m)return null;
  var rest=(m[1]||"").replace(/\/+$/,"");
  if(!rest)return {listing:true};
  var seg=rest.split("/").filter(Boolean);
  var idm=rest.match(/(?:^|[\/-])p(\d{6,})$/i)||rest.match(/\/p\/(\d+)(?:\/|$)/);
  if(idm)return byId[+idm[1]]||{unknown:true};
  var last=seg[seg.length-1].toLowerCase().replace(/\.html?$/,"");
  if(/^\d{6,}$/.test(last))return byId[+last]||{unknown:true};
  return bySlug[last]||{unknown:true};
}
/* 3) product.html?id=VALUE where VALUE is an Ecwid product ID or an Ecwid SKU.
      Website IDs always win. An Ecwid SKU is used only if exactly one product has it
      exactly, or ignoring case only when no website ID matches ignoring case. Duplicates such as D49/D50 are not resolved. */
function fromQuery(){
  if(!/\/product\.html$/i.test(location.pathname||""))return null;
  var id="";try{id=new URLSearchParams(location.search).get("id")||""}catch(e){}
  id=id.trim(); if(!id||siteIds[id])return null;
  var m=id.match(/^E?(\d{6,})$/i);
  if(m&&byId[+m[1]])return byId[+m[1]];
  var hits=T.filter(function(r){return r[2]&&r[2]===id});
  if(!hits.length){
    var low=id.toLowerCase(),clash=false;
    T.forEach(function(r){if(r[0].toLowerCase()===low)clash=true});
    if(!clash)hits=skuHits[low]||[];
  }
  if(hits.length===1)return byId[hits[0][1]||hits[0].id];
  return null;
}
function handle(){
  var t=fromHash();
  if(t){ if(t.w){go(t.w);return true} history.replaceState(null,"",location.pathname+location.search); return false }
  var is404=document.documentElement.getAttribute("data-bloop-404")==="1";
  if(is404){
    var q=fromPath();
    if(q&&q.w){go(q.w);return true}
    if(q&&q.listing){location.replace("/shop.html"+location.search);return true}
    return false;
  }
  var s=fromQuery();
  if(s&&s.w){go(s.w);return true}
  return false;
}
handle();
window.addEventListener("hashchange",function(){handle()});
})();
