'use strict';
let MAP,CL,LBL,ZL,ZG,BASE={},markers={},selMarker=null,tileOK=0,tileErr=0;
const SZ=mm=>mm*4.4;
const FLAG=h=>/Approx|conflict|Indicative/i.test(h.geo.quality);
function initMap(){
  MAP=L.map('map',{zoomControl:true,minZoom:10,maxZoom:18,zoomSnap:.25,zoomDelta:.5,preferCanvas:false});
  MAP.createPane('basepane').style.zIndex=250;
  const qimg=L.layerGroup([L.imageOverlay(BASEMAP.src,BASEMAP.bounds,{pane:'basepane',interactive:false,attribution:BASEMAP.attr}),L.imageOverlay(BASEMAP2.src,BASEMAP2.bounds,{pane:'basepane',interactive:false})]).addTo(MAP);
  const esri=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,attribution:'Tiles © Esri — Esri, DeLorme, NAVTEQ, USGS, FAO, NPS, NRCAN, GeoBase, Kadaster NL, Ordnance Survey, METI, TomTom'});
  const osm=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap contributors'});
  BASE={'QGIS basemap (embedded)':qimg,'Esri Topographic (online)':esri,'OpenStreetMap (online)':osm};
  MAP.setMaxBounds(L.latLngBounds(BASEMAP.bounds).pad(.25));
  // zones
  ZG=L.geoJSON(D.zones,{style:f=>zstyle(f.properties.zone),onEachFeature:(f,l)=>{l.on('click',()=>setZone(f.properties.zone));l.bindTooltip(`${f.properties.zone} · ${ZN[f.properties.zone]} — indicative hotel-sample envelope (not statutory zoning)`,{sticky:true})}}).addTo(MAP);
  ZL=L.layerGroup().addTo(MAP);
  D.zones.features.forEach(f=>{const c=f.geometry.coordinates[0];const lat=mean(c.map(p=>p[1])),lng=mean(c.map(p=>p[0]));
    L.marker([lat,lng],{icon:L.divIcon({className:'zlbl',html:f.properties.zone,iconSize:[40,24],iconAnchor:[20,12]}),interactive:false}).addTo(ZL)});
  CL=L.markerClusterGroup({maxClusterRadius:12,disableClusteringAtZoom:11,showCoverageOnHover:false,spiderfyOnMaxZoom:true,iconCreateFunction:c=>L.divIcon({html:`<div class="cl" style="width:30px;height:30px">${c.getChildCount()}</div>`,className:'',iconSize:[30,30]})}).addTo(MAP);
  LBL=L.layerGroup().addTo(MAP);
  const allPts=D.geojson.features.filter(f=>f.properties.hotel_id!==39).map(f=>[f.geometry.coordinates[1],f.geometry.coordinates[0]]);
  MAP.fitBounds(L.latLngBounds(allPts).pad(.08));
  MAP.on('zoomend moveend',drawLabels);MAP.on('zoomend',()=>{const n=$('#mapnote');if(n)n.style.display=(MAP.getZoom()>15.5&&MAP.hasLayer(BASE['QGIS basemap (embedded)']))?'block':'none'});
  D.geojson.features.forEach(f=>{const h=byId[f.properties.hotel_id];
    if(f.properties.zone!==h.zone)console.warn('zone mismatch',h.id);
    const ll=[f.geometry.coordinates[1],f.geometry.coordinates[0]];
    const d=SZ(h.geo.marker_mm),up=!isEx(h);
    let m;
    if(up){m=L.marker(ll,{icon:L.divIcon({className:'',iconSize:[d,d],iconAnchor:[d/2,d/2],html:`<svg width="${d}" height="${d}" viewBox="0 0 20 20"><path d="M10 1.5 19 18H1z" fill="#D32F2F" stroke="#fff" stroke-width="1.6" stroke-linejoin="round" ${h.id===39?'fill-opacity=".55" stroke-dasharray="2 2"':''}/></svg>`})})}
    else m=L.circleMarker(ll,{radius:d/2,fillColor:ZC[h.zone],color:'#fff',weight:1.6,fillOpacity:.92});
    m.hid=h.id;m.bindTooltip(()=>tip(h),{direction:'top',offset:[0,-d/2]});m.on('click',()=>openHotel(h.id));markers[h.id]=m});
  ZLtoggle();updateMap();
  $('#mapwrap').insertAdjacentHTML('beforeend',`<div class="mapleg" id="mapleg"><b id="legt" style="font-size:11px;letter-spacing:.08em;cursor:pointer">LEGEND ▸</b><div id="legb" style="display:none;margin-top:4px">${ZONES.map(z=>`<div><span class="dot" style="background:${ZC[z]}"></span>${z} ${ZN[z]}</div>`).join('')}<div><svg width="30" height="14"><circle cx="5" cy="7" r="3.3" fill="#999"/><circle cx="20" cy="7" r="6" fill="#999"/></svg>Existing · size = 3/4/5★</div><div><svg width="14" height="14" viewBox="0 0 20 20"><path d="M10 1.5 19 18H1z" fill="#D32F2F"/></svg>Upcoming (red)</div><div><svg width="22" height="10"><rect x="1" y="1" width="20" height="8" fill="#6D8DB3" fill-opacity=".2" stroke="#6D8DB3" stroke-dasharray="4 3"/></svg>Indicative hotel-sample envelope — not statutory zoning</div></div></div><div class="mapnote" id="mapnote">Embedded QGIS basemap has fixed resolution and is enlarged at this zoom. Choose “Esri Topographic (online)” in the Basemap menu for sharper street detail when online.</div>`);
}
const zstyle=z=>({color:ZC[z],weight:z===S.zone?3.2:2,dashArray:'9 6',fillColor:ZC[z],fillOpacity:z===S.zone?.3:(S.zone==='ALL'?.16:.07),opacity:z===S.zone||S.zone==='ALL'?.95:.55});
function ZLtoggle(){}
function tip(h){const q=h.geo.quality;return `<b>${esc(h.name)}</b><br>${h.zone} · ${stars(h.star)} · ${esc(h.mclass)}${isEx(h)?'':' · <span style="color:#C0392B">Upcoming</span>'}<br>${h.keys!=null?fmt(h.keys)+' keys':'Keys: '+esc(h.keys_raw||'n/a')}<br>${FLAG(h)?`<span style="color:#B7791F">⚠ ${esc(q)}</span>`:`<span style="color:#777">${esc(q)}</span>`}`}
function updateMap(){
  if(!MAP)return;const set=new Set(filtered(true).map(h=>h.id));
  CL.clearLayers();Object.entries(markers).forEach(([id,m])=>{if(set.has(+id))CL.addLayer(m)});
  ZG.eachLayer(l=>l.setStyle(zstyle(l.feature.properties.zone)));
  drawLabels();
}
const isVis=m=>m._icon?CL.getVisibleParent(m)===m:!!m._map;
function drawLabels(){
  if(!MAP)return;LBL.clearLayers();const z=MAP.getZoom();const set=new Set(filtered(true).map(h=>h.id));
  const minStar=z>=13.5?0:z>=12.5?4:z>=11?5:99;if(minStar===99)return;
  const hs=HS.filter(h=>set.has(h.id)&&h.star>=minStar&&isVis(markers[h.id])).sort((a,b)=>b.star-a.star||(b.keys||0)-(a.keys||0));
  const placed=[];const sz=MAP.getSize();
  hs.forEach(h=>{const m=markers[h.id],p=MAP.latLngToContainerPoint(m.getLatLng());if(p.x<-50||p.y<-20||p.x>sz.x+50||p.y>sz.y+20)return;
    const w=h.name.length*6.3+4,r=SZ(h.geo.marker_mm)/2;const box={x:p.x+r+3,y:p.y-7,w,h:14};
    if(placed.some(b=>box.x<b.x+b.w&&box.x+box.w>b.x&&box.y<b.y+b.h&&box.y+box.h>b.y))return;placed.push(box);
    L.marker(m.getLatLng(),{interactive:false,icon:L.divIcon({className:'lbl'+(isEx(h)?'':' up'),html:esc(h.name)+(isEx(h)?'':' (Upcoming)'),iconSize:[0,0],iconAnchor:[-(r+3),7]})}).addTo(LBL)});
}
function focusZone(z){if(!MAP)return;if(z==='ALL'){const pts=D.geojson.features.filter(f=>f.properties.hotel_id!==39).map(f=>[f.geometry.coordinates[1],f.geometry.coordinates[0]]);MAP.fitBounds(L.latLngBounds(pts).pad(.08));return}
  ZG.eachLayer(l=>{if(l.feature.properties.zone===z)MAP.fitBounds(l.getBounds().pad(.15))})}
function flyHotel(id){const m=markers[id];if(!m||!MAP)return;MAP.setView(m.getLatLng(),Math.max(MAP.getZoom(),15));}
function swapBase(name){F.base=name;Object.values(BASE).forEach(t=>MAP.removeLayer(t));if(BASE[name])BASE[name].addTo(MAP);MAP.fire('zoomend')}
document.addEventListener('click',e=>{if(e.target.id==='legt'){const b=$('#legb');const o=b.style.display==='none';b.style.display=o?'block':'none';e.target.textContent='LEGEND '+(o?'▾':'▸')}});
