"use strict";
window.BUILD = '__BUILD_STAMP__';
try { console.log('Airline Empire build', window.BUILD); } catch(e){}
/* ============================================================
   Contrail — airline tycoon on a real world map.

   Airports: OurAirports (names, IATA codes, coordinates, runways).
   Demand: ACI 2025 passenger totals where published, runway-based
   estimate elsewhere. Numbers marked "est." in the interface.
   ============================================================ */

const AP = RAW.a.map(r => ({ iata:r[0], name:r[1], city:r[2], lat:r[3], lon:r[4],
  pax:r[5], rwy:r[6], cc:r[7], est:!!r[8], region:r[9] }));
const CC = RAW.c;
const N = AP.length;

/* ---------------- aircraft ---------------- */
/* Aircraft catalogue: four fictional manufacturers. Specs are game targets,
   not real aircraft data. `charter` marks the private-aviation cabin: those
   aircraft sell to a thin, high-yield charter market instead of the main cabin. */
const MAN = [
  {key:'VANTEX', name:'Vantex', tag:'Value & efficiency'},
  {key:'AERON',  name:'Aeron',  tag:'Modern commercial'},
  {key:'STRATOS',name:'Stratos',tag:'Long-range widebody'},
  {key:'NOVAIR', name:'Novair', tag:'Private aviation'}
];
const COMPETITORS = [
  {name:'FreeAiR Airlines', model:'International full-service', primary:'AERON', secondary:null,
    baseFleet:12, baseRoutes:18, cash:42e6, profit:1.2e6, rep:78, cap:60, pace:1.0,
    pref:{AERON:0.7, VANTEX:0.2, STRATOS:0.1}},
  {name:'SwiftJet', model:'Low-cost', primary:'VANTEX', secondary:null,
    baseFleet:18, baseRoutes:24, cash:28e6, profit:0.9e6, rep:62, cap:72, pace:1.2,
    pref:{VANTEX:0.75, AERON:0.2, STRATOS:0.05}},
  {name:'Meridian Airways', model:'Regional / connecting', primary:'VANTEX', secondary:null,
    baseFleet:9, baseRoutes:16, cash:16e6, profit:0.45e6, rep:55, cap:40, pace:0.7,
    pref:{VANTEX:0.8, AERON:0.15, STRATOS:0.05}},
  {name:'Atlas Global', model:'Premium international', primary:'AERON', secondary:'STRATOS',
    baseFleet:10, baseRoutes:14, cash:38e6, profit:1.0e6, rep:74, cap:48, pace:0.85,
    pref:{AERON:0.6, STRATOS:0.3, VANTEX:0.1}},
  {name:'Crown Pacific', model:'Large intercontinental', primary:'STRATOS', secondary:'AERON',
    baseFleet:7, baseRoutes:9, cash:52e6, profit:1.5e6, rep:81, cap:36, pace:0.6,
    pref:{STRATOS:0.7, AERON:0.25, VANTEX:0.05}},
  {name:'Northstar Airways', model:'Balanced international', primary:'AERON', secondary:'VANTEX',
    baseFleet:11, baseRoutes:15, cash:34e6, profit:0.95e6, rep:70, cap:52, pace:0.95,
    pref:{AERON:0.5, VANTEX:0.35, STRATOS:0.15}}
];
const T = [
  /* --- Vantex: acquisition cost and utilisation --- */
  {key:'V70', man:'VANTEX', name:'Swiftlet', model:'V70 Swiftlet', seats:80, range:2400, speed:780,
    price:5.5e6, fixed:2000, ckm:0.070, prem:1.00},
  {key:'V120', man:'VANTEX', name:'Pacer', model:'V120 Pacer', seats:128, range:3700, speed:800,
    price:9.5e6, fixed:3300, ckm:0.090, prem:0.99},
  {key:'V160', man:'VANTEX', name:'Stride', model:'V160 Stride', seats:165, range:4600, speed:820,
    price:13.5e6, fixed:4300, ckm:0.084, prem:1.00},
  {key:'V190', man:'VANTEX', name:'Sprint', model:'V190 Sprint', seats:198, range:4100, speed:820,
    price:17e6, fixed:5200, ckm:0.086, prem:0.98},
  /* --- Aeron: the mainstream ladder --- */
  {key:'A100', man:'AERON', name:'Aster', model:'A100 Aster', seats:160, range:3500, speed:830,
    price:16e6, fixed:4600, ckm:0.085, prem:1.04},
  {key:'A200', man:'AERON', name:'Apex', model:'A200 Apex', seats:195, range:4800, speed:840,
    price:21e6, fixed:5600, ckm:0.080, prem:1.05},
  {key:'A300', man:'AERON', name:'Ardent', model:'A300 Ardent', seats:255, range:9500, speed:880,
    price:31e6, fixed:8600, ckm:0.064, prem:1.06},
  {key:'A400', man:'AERON', name:'Aurelia', model:'A400 Aurelia', seats:315, range:12500, speed:900,
    price:41e6, fixed:11500, ckm:0.057, prem:1.08},
  /* --- Stratos: range and capacity flagships --- */
  {key:'S250', man:'STRATOS', name:'Longbow', model:'S250 Longbow', seats:255, range:11000, speed:890,
    price:32e6, fixed:9200, ckm:0.062, prem:1.07},
  {key:'S350', man:'STRATOS', name:'Horizon', model:'S350 Horizon', seats:300, range:13500, speed:900,
    price:40e6, fixed:10500, ckm:0.057, prem:1.09},
  {key:'S450', man:'STRATOS', name:'Odyssey', model:'S450 Odyssey', seats:330, range:16000, speed:910,
    price:45e6, fixed:11500, ckm:0.055, prem:1.10},
  {key:'S600', man:'STRATOS', name:'Titan', model:'S600 Titan', seats:420, range:14500, speed:905,
    price:57e6, fixed:15500, ckm:0.050, prem:1.12},
  /* --- Novair: private cabins, few seats, long legs, premium fares --- */
  {key:'N10', man:'NOVAIR', name:'Pico', model:'N10 Pico', seats:5, range:2200, speed:700,
    price:4.5e6, fixed:900, ckm:0.160, prem:6.0, private:true},
  {key:'N20', man:'NOVAIR', name:'Swift', model:'N20 Swift', seats:7, range:3200, speed:750,
    price:8e6, fixed:1100, ckm:0.150, prem:6.3, private:true},
  {key:'N40', man:'NOVAIR', name:'Meridian', model:'N40 Meridian', seats:8, range:4500, speed:800,
    price:12e6, fixed:1300, ckm:0.140, prem:6.6, private:true},
  {key:'N60', man:'NOVAIR', name:'Summit', model:'N60 Summit', seats:10, range:6000, speed:820,
    price:18e6, fixed:1600, ckm:0.130, prem:6.9, private:true},
  {key:'N80', man:'NOVAIR', name:'Monarch', model:'N80 Monarch', seats:12, range:8000, speed:850,
    price:26e6, fixed:1900, ckm:0.120, prem:7.2, private:true},
  {key:'N100', man:'NOVAIR', name:'Voyager', model:'N100 Voyager', seats:14, range:11000, speed:870,
    price:34e6, fixed:2200, ckm:0.115, prem:7.5, private:true}
];
const typeIndex = key => Math.max(0, T.findIndex(t => t.key === key));
/* side-profile artwork, embedded at build time; models without art fall back to the icon */
const artBlock = (t, cls) => {
  const a = ART[t.key];
  if (!a) return '';
  return `<canvas class="ac-art${cls ? ' ' + cls : ''}" data-art="${t.key}" width="${a.w}" height="${a.h}"
    role="img" aria-label="${t.model} side profile" style="display:block;width:100%;height:auto"></canvas>`;
};
function paintArtCanvas(canvas){
  const a = ART[canvas.dataset.art];
  if (!a) return;
  const draw = () => {
    const img = a._img;
    if (!img || !img.complete || !img.naturalWidth) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, a.w, a.h);
    ctx.drawImage(img, 0, 0);
  };
  // one Image per type, one load listener per canvas: a shared onload
  // would let the newest card steal the draw from a card made earlier
  if (!a._img){
    a._img = new Image();
    a._img.src = a.src;
  }
  if (a._img.complete && a._img.naturalWidth) draw();
  else a._img.addEventListener('load', draw, {once:true});
}

const SAVE_KEY = 'airlineempire.v2';
const LOGO_COLORS = ['#f0a63c','#2563eb','#16a34a','#dc2626','#9333ea','#0891b2','#f59e0b','#ffffff'];
const SUGGESTED_NAMES = ['Skyline','Novair','Bluebird','Aurora','Swiftjet','Highland'];
const BASE_LOGOS = [
 {id:0, name:'Wing', svg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17 L10 8 H21 L17 12.5 H11.5 L9 17 Z" fill="currentColor"/><path d="M11.5 12.5 L17 12.5" stroke="currentColor" stroke-width="1.1" opacity=".45"/></svg>'},
 {id:1, name:'Bird', svg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 15 C7 9 11 7 16 8 L20 6 L18 9 C20 10 21 12 20 14 L16 13 C13 16 9 17 5 16 Z" fill="currentColor"/><path d="M9 12.5 L13 11.5" stroke="currentColor" stroke-width="1" opacity=".4"/></svg>'},
 {id:2, name:'Star', svg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 L14.6 9.2 L21 9.8 L16.2 14 L17.8 20.5 L12 17 L6.2 20.5 L7.8 14 L3 9.8 L9.4 9.2 Z" fill="currentColor"/><path d="M9 12.5 L15 16" stroke="currentColor" stroke-width="1.3" opacity=".35"/></svg>'},
 {id:3, name:'Globe', svg:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="12" cy="12" rx="3.2" ry="8" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".55"/><path d="M4 12 H9.2 M14.8 12 H20" stroke="currentColor" stroke-width="2"/></svg>'},
 {id:4, name:'Chevron', svg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12 L11 6 H20 L14 12 L20 18 H11 Z" fill="currentColor"/><path d="M8 12 H13" stroke="currentColor" stroke-width="1.1" opacity=".4"/></svg>'},
 {id:5, name:'Notch', svg:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4 A8 8 0 1 1 4.5 9.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/></svg>'}
];
function monogramLetters(name){
  const n = (name || '').trim();
  if (!n) return 'A';
  const parts = n.split(/\s+/).filter(Boolean);
  if (parts.length > 1) return (parts[0][0] + parts[1][0]).toUpperCase();
  return n[0].toUpperCase();
}
function logoHtml(logo, color, size, name){
  size = size || 64;
  color = color || '#9aa7a9';
  if (logo && logo.type === 'upload' && logo.dataUrl){
    const radius = Math.round(size*0.18);
    const tile = logo.tile ? 'background:#f2f5f7;border:1px solid #c9d2d6;' : '';
    const box = 'width:'+size+'px;height:'+size+'px;border-radius:'+radius+'px;display:grid;place-items:center;overflow:hidden;'+tile;
    if (logo.tint){
      const mask = '-webkit-mask:url('+logo.dataUrl+') center/contain no-repeat;mask:url('+logo.dataUrl+') center/contain no-repeat;';
      return `<div style="${box}"><div style="width:100%;height:100%;background:${color};${mask}"></div></div>`;
    }
    return `<div style="${box}"><img src="${logo.dataUrl}" alt="logo" style="width:100%;height:100%;object-fit:contain"></div>`;
  }
  if (logo && logo.type === 'monogram'){
    const letters = monogramLetters(name || (typeof _identState !== 'undefined' ? _identState.name : '') || G.airlineName);
    const dark = color === '#ffffff' || color === '#f5f5f5';
    const fg = dark ? '#111827' : '#ffffff';
    return `<div style="width:${size}px;height:${size}px;display:grid;place-items:center;border-radius:${Math.round(size*0.18)}px;background:${color};color:${fg};font:500 ${Math.round(size*0.40)}px/1 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;letter-spacing:0">${esc(letters)}</div>`;
  }
  const l = BASE_LOGOS.find(x=>x && x.id === (logo?logo.id:0)) || BASE_LOGOS[0];
  return `<div style="width:${size}px;height:${size}px;color:${color};display:grid;place-items:center">${l.svg.replace('<svg', '<svg width="'+size+'" height="'+size+'"')}</div>`;
}
function logoLockup(logo, color, size, name){
  size = size || 44;
  const nm = (name || G.airlineName || 'Your Airline').trim() || 'Your Airline';
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:${Math.max(2,Math.round(size*0.08))}px">
    ${logoHtml(logo, color, size, nm)}
    <div style="font:500 ${Math.max(9,Math.round(size*0.2))}px/1.2 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;letter-spacing:0;color:${color}">${esc(nm)}</div>
  </div>`;
}
const REGIONS = ['Europe','North America','South America','Africa','Asia','Oceania'];
const AIRPORT_PRICE = { small:140000, medium:900000, large:3500000, mega:12000000 };
function airportClass(i){ const p = AP[i].pax; if (p < 2e6) return 'small'; if (p < 10e6) return 'medium'; if (p < 30e6) return 'large'; return 'mega'; }
function ownsAirport(i){ return (G.ownedAirports||[]).indexOf(i) >= 0; }
/* Ownership and route rights are separate rules. A route may start at home
   without owning that airport; any other departure needs the airport bought. */
function homeAirport(){ return (G.ownedAirports && G.ownedAirports.length) ? G.ownedAirports[0] : -1; }
function isHomeAirport(i){ return i === homeAirport(); }
function canStartRouteAt(i){ return ownsAirport(i) || isHomeAirport(i); }
function regionOwned(i){ return (G.ownedRegions||[]).indexOf(AP[i].region) >= 0; }
const START_CASH = 8.0e6;
const LOAN_RATE = 0.065;
const LOAN_MAX = 5.0e7;
const DAY_MS = 2400;

/* ---------------- state ---------------- */
const pairKey = (a,b) => a<b ? a+'-'+b : b+'-'+a;

function freshState(){
  return {v:5, money:START_CASH, day:1, planes:[{id:1,t:typeIndex('V70'),route:null}],
    routes:[], charters:[], trips:[], cid:1, tid:1, nid:2, rid:1, loan:0, hist:[],
    setupComplete:false, homeRegion:null, ownedRegions:[], ownedAirports:[], openedRegions:0,
    paxCarried:0, goalsClaimed:{continents:false, pax:false, cash:false},
    dailyOffer:null, dailyOfferDay:0, activeOffer:null,
    airlineName:null, airlineLogo:null, logoColor:'#9aa7a9',
    identityComplete:false, hintDone:false,
    tutorial:{step:0,done:false,skipped:false}};
}
let G = load();
let planeHits = [];
const ui = {tab:'network', sel:null, build:null, hover:-1, speed:1, paused:false, confirmReset:false, sheet:false, plane:null};

function load(){
  let s = null;
  try { s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch(e){}
  if (!s) return freshState();
  if (s.v === 3){
    // older saves numbered the four generic types 0-3
    const legacy = ['V70','A100','S250','S600'];
    (s.planes||[]).forEach(p => { if (legacy[p.t]) p.t = typeIndex(legacy[p.t]); });
  }
  // a v3 save is migrated above; v4 saves are already in the current shape.
  // anything older or newer than we know cannot be trusted, so it starts over
  if (s.v !== 3 && s.v !== 4 && s.v !== 5) return freshState();
  s.v = 5;
  const g = Object.assign(freshState(), s);
  g.planes = (g.planes||[]).filter(p => p && T[p.t]);
  g.routes = (g.routes||[]).filter(r => r && typeof r.price === 'number' && AP[r.a] && AP[r.b] && r.a !== r.b);
  const planes = new Map(g.planes.map(p=>[p.id,p]));
  const seen = new Set(), flownBy = new Set();
  g.routes = g.routes.filter(r => {
    if (!planes.has(r.pid)) return false;
    // one airframe flies one route: an old save could hold two rows for it
    if (flownBy.has(r.pid)) return false;
    const k = pairKey(r.a, r.b);
    if (seen.has(k)) return false;
    seen.add(k); flownBy.add(r.pid);
    return true;
  });
  // private cabins no longer fly scheduled routes
  const charterPlane = id => { const p = planes.get(id); return p && T[p.t] && T[p.t].private; };
  g.routes = g.routes.filter(r => !charterPlane(r.pid));
  g.planes.forEach(p => { p.route = null; });
  g.routes.forEach(r => { planes.get(r.pid).route = r.id; });
  // older saves attached a rival airline to player routes; routes are the player's alone now
  g.routes.forEach(r => { delete r.rival; delete r.share; });
  g.charters = (g.charters||[]).filter(c => c && AP[c.a] && AP[c.b] && c.a !== c.b && (c.exp||0) > g.day).slice(0,6);
  (g.charters||[]).forEach(c => {
    if (c.rival === undefined) c.rival = null;
    if (c.rivalDay === undefined) c.rivalDay = null;
    if (c.takenBy === undefined) c.takenBy = null;
    if (c.takenDay === undefined) c.takenDay = null;
  });
  g.trips = (g.trips||[]).filter(t => t && planes.has(t.pid) && charterPlane(t.pid) && t.left > 0);
  g.cid = Math.max(g.cid||1, ...g.charters.map(c=>c.id+1), 1);
  g.tid = Math.max(g.tid||1, ...g.trips.map(t=>t.id+1), 1);
  g.nid = Math.max(g.nid||2, ...g.planes.map(p=>p.id+1));
  g.rid = Math.max(g.rid||1, ...g.routes.map(r=>r.id+1));
  g.hist = Array.isArray(g.hist) ? g.hist.slice(-90) : [];
  if (!g.airlineName){ g.airlineName = 'Your Airline'; g.identityComplete = true; }
  if (!g.airlineLogo) g.airlineLogo = {type:'base', id:0};
  if (!g.logoColor) g.logoColor = '#9aa7a9';
  if (!g.tutorial) g.tutorial = {step:0,done:false,skipped:false};
  // the map hint stays gone once a route is open, including on older saves
  if (typeof g.hintDone !== 'boolean') g.hintDone = g.routes.length > 0;
  if (typeof g.identityComplete !== 'boolean') g.identityComplete = !!g.airlineName;
  return g;
}
let saveTimer = null;
function save(now){
  if (now){ try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch(e){} return; }
  clearTimeout(saveTimer);
  saveTimer = setTimeout(()=>save(true), 400);
}

/* ---------------- helpers ---------------- */
const clamp = (v,a,b) => v<a ? a : v>b ? b : v;
const R = Math.PI/180;
const mx = lon => lon*R;
const my = lat => Math.log(Math.tan(Math.PI/4 + clamp(lat,-85,85)*R/2));
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function money(n){
  const s = n < 0 ? '−' : '';
  const a = Math.abs(n);
  if (a >= 1e9) return s+'$'+(a/1e9).toFixed(2)+'B';
  if (a >= 1e6) return s+'$'+(a/1e6).toFixed(a>=1e7?1:2)+'M';
  if (a >= 1e4) return s+'$'+Math.round(a/1e3)+'k';
  if (a >= 1e3) return s+'$'+(a/1e3).toFixed(1)+'k';
  return s+'$'+Math.round(a);
}
const num = n => Math.round(n).toLocaleString('en-US');
function paxFmt(p){
  if (p >= 1e6) return (p/1e6).toFixed(p>=1e8?0:1).replace(/\.0$/,'')+'M';
  if (p >= 1e3) return Math.round(p/1e3)+'k';
  return String(Math.round(p));
}
const dateFmt = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'short', year:'numeric', timeZone:'UTC'});
const dateStr = day => dateFmt.format(new Date(Date.UTC(2026,0,1) + (day-1)*864e5));

function distKm(a,b){
  const dLat = (b.lat-a.lat)*R, dLon = (b.lon-a.lon)*R;
  const h = Math.sin(dLat/2)**2 + Math.cos(a.lat*R)*Math.cos(b.lat*R)*Math.sin(dLon/2)**2;
  return 12742*Math.asin(Math.min(1,Math.sqrt(h)));
}
function tier(p){
  if (p >= 2e7) return ['Mega hub','w','#f0a63c'];
  if (p >= 5e6) return ['Major hub','','#dbe6e4'];
  return ['Regional','','#8fa7a9'];
}
const planeOf = id => G.planes.find(p=>p.id===id);
const routeOf = id => G.routes.find(r=>r.id===id);
const routeForPlane = id => G.routes.find(r=>r.pid===id);

/* ---------------- route economics ----------------
   Rotations are demand-led: an airline schedules as many flights as the
   market can fill, up to what the airframe can fly in a day. That is what
   makes aircraft a real choice — a jumbo on a thin regional market cannot
   fill its seats, and a regional jet on a trunk route runs out of rotations.
--------------------------------------------------- */
const fareFor = km => 38 + 0.17*km*Math.exp(-km/24000);
const turnFor = t => 0.55 + t.seats/300;

/* A player route is the only operator on that city pair. The market is scaled
   down to the share a route used to capture when a rival flew it, so earnings
   stay near the old level without any competing airline. */
const EXCLUSIVE_DEMAND = 0.45;
function econ(a, b, ti, price){
  const t = T[ti], A = AP[a], B = AP[b];
  const km = distKm(A,B);
  const block = km/t.speed + turnFor(t);            // hours per rotation, incl. turnaround
  const maxLegs = clamp(2.5/block, 0.4, 8);         // rotations the airframe can fly in a day
  const gate = EXCLUSIVE_DEMAND*0.006*Math.sqrt(A.pax*B.pax)/365*Math.exp(-km/22000)*(A.cc===B.cc ? 1.15 : 1);
  const yourDemand = gate;
  const legs = clamp(yourDemand/t.seats, 0.4, maxLegs); // rotations your airline flies
  const cap = t.seats*legs;                          // seats you offer per day
  const lfPrice = clamp(1.35 - 0.55*price, 0.05, 1);
  const lf = Math.min(0.98, lfPrice, yourDemand/cap);
  const pax = cap*lf;
  // big-city markets carry more business traffic, so the same seat sells for more
  const yld = Math.max(0.8, Math.min(1.3, Math.pow(Math.sqrt(A.pax*B.pax)/40e6, 0.28)));
  const fare = fareFor(km)*t.prem*price*yld;
  const rev = pax*fare;
  const cost = legs*(t.seats*(0.2 + km*t.ckm) + 50) + t.fixed*0.10;
  return {km, block, legs, maxLegs, cap, gate, yourDemand, lf, pax, rev, cost, profit:rev-cost, fare,
    demandCapped: yourDemand < maxLegs*t.seats*lfPrice,
    soldOut: yourDemand >= maxLegs*t.seats*lfPrice};
}
const RIVAL_COLORS = ['#7fb3d5','#d4a373','#8ecae6','#b8c1ec','#f4a261','#90be6d'];

function spawnCharter(preferIdle){
  const jets = charterJets();
  if (!jets.length || G.charters.length >= 8) return;
  const idle = jets.filter(p => !jetBusy(p));
  const pool = preferIdle && idle.length ? idle : jets;
  const fits = (pax, km) => pool.some(p => T[p.t].seats >= pax && T[p.t].range >= km);
  for (let n = 0; n < 16; n++){
    const band = CHARTER_BANDS[Math.min(3, Math.floor(Math.pow(Math.random(), 1.15)*4))];
    const pax = band.min + Math.floor(Math.random()*(band.max-band.min+1));
    const target = band.km[0] + Math.random()*(band.km[1]-band.km[0]);
    let pair = null;
    for (let k = 0; k < 50; k++){
      const i = POOL[Math.floor(Math.random()*POOL.length)];
      const j = POOL[Math.floor(Math.random()*POOL.length)];
      if (i === j) continue;
      const km = distKm(AP[i], AP[j]);
      if (km < band.km[0]*0.55 || km > band.km[1]*1.35) continue;
      const d = Math.abs(km - target);
      if (!pair || d < pair.d) pair = {a:i, b:j, km, d};
    }
    if (!pair) continue;
    // most requests should be flyable, but a few advertise a bigger cabin
    if (!fits(pax, pair.km) && Math.random() < 0.72) continue;
    const km = Math.round(pair.km);
    const quote = charterFee(km, pax);
    const rival = Math.random() < 1/3 ? Math.floor(Math.random()*COMPETITORS.length) : null;
    const exp = G.day + 4 + Math.floor(Math.random()*4);
    let rivalDay = null;
    if (rival !== null){
      rivalDay = G.day + 2 + Math.floor(Math.random()*3);
      if (rivalDay >= exp) rivalDay = exp - 1;
      if (rivalDay <= G.day) { rival = null; rivalDay = null; }
    }
    G.charters.push({id:G.cid++, a:pair.a, b:pair.b, pax, km,
      client: band.names[Math.floor(Math.random()*band.names.length)],
      fee: quote.fee, days: quote.days, exp,
      rival, rivalDay, takenBy: null, takenDay: null});
    return;
  }
}

function bestJetFor(c){
  return charterJets()
    .filter(p => !jetBusy(p) && T[p.t].seats >= c.pax && T[p.t].range >= c.km)
    .sort((x,y) => (T[x.t].seats - T[y.t].seats) || (T[x.t].ckm - T[y.t].ckm))[0] || null;
}

function acceptCharter(id){
  const c = G.charters.find(x => x.id === id);
  if (!c) return;
  const p = bestJetFor(c);
  if (!p){ toast('No idle Novair cabin can fly this request', 'warn'); return; }
  const t = T[p.t];
  const days = c.days || tripDays(c.km);
  const cost = charterCost(c.km, t, days);
  G.trips.push({id:G.tid++, pid:p.id, a:c.a, b:c.b, pax:c.pax, km:c.km, fee:c.fee, cost, days,
    left:days, client:c.client});
  G.charters = G.charters.filter(x => x.id !== id);
  save(); render();
  toast(c.client+' booked · '+AP[c.a].iata+' → '+AP[c.b].iata+' · '+days+' day'+(days>1?'s':''), 'ok');
}

function rejectCharter(id){
  G.charters = G.charters.filter(x => x.id !== id);
  save(); render();
}

function advanceCharters(){
  const jets = charterJets().length;
  if (!jets){ G.charters = []; G.trips = []; return; }
  const done = [];
  for (const tr of G.trips){
    tr.left -= 1;
    if (tr.left <= 0) done.push(tr);
  }
  for (const tr of done){
    G.trips = G.trips.filter(x => x.id !== tr.id);
    const p = planeOf(tr.pid);
    toast('Charter landed at '+AP[tr.b].iata+' · '+money(tr.fee-tr.cost)+' over '+tr.days+' day'+(tr.days>1?'s':''), 'ok');
  }
  if (done.length) save();
  for (const c of G.charters){
    if (c.rival != null && c.takenBy == null && c.rivalDay != null && c.rivalDay < c.exp && G.day >= c.rivalDay){
      c.takenBy = c.rival;
      c.takenDay = G.day;
    }
  }
  G.charters = G.charters.filter(c => c.exp > G.day && !(c.takenBy != null && c.takenDay != null && c.takenDay < G.day));
  // a busy charter desk: roughly one request per idle cabin per day
  const idle = charterJets().filter(p => !jetBusy(p)).length;
  const room = Math.max(0, 8 - G.charters.length);
  const want = Math.min(room, Math.max(1, Math.round(0.8 + idle*1.6)));
  for (let i = 0; i < want; i++) if (Math.random() < 0.9) spawnCharter(Math.random() < 0.8);
}

function routeEcon(a, b, ti, price){
  return econ(a, b, ti, price);
}
function econRoute(r){
  const p = planeOf(r.pid);
  return econ(r.a, r.b, p ? p.t : 0, r.price);
}
let _econSelfTestDone = false;
function econSelfTest(){
  if (_econSelfTestDone) return;
  _econSelfTestDone = true;
  try {
    const a = 1148;
    const b = AP.findIndex(x => x.iata === 'AMS');
    const ti = typeIndex('V70');
    const price = 1.0;
    const preview = routeEcon(a, b, ti, price);
    const r = {a, b, pid: 1, price};
    const route = econRoute(r);
    const diff = Math.abs(preview.profit - route.profit);
    console.log('econ self-test diff:', diff, 'preview:', preview.profit, 'route:', route.profit);
    console.assert(diff <= 1, 'preview and route profit differ by more than $1');
  } catch (e) { console.error('econ self-test failed:', e); }
}
/* ---------------- private charter (Novair) ---------------- */
// clients pay per passenger-km; bigger groups negotiate a lower rate per seat
const charterRate = pax => Math.max(1.4, 3.7 - 0.115*pax);
const CHARTER_BANDS = [
  {min:3,  max:5,  km:[400,2000],  names:['Family charter','Weekend escape','Medical transfer','Private tour']},
  {min:6,  max:9,  km:[800,3500],  names:['Corporate group','Film crew','Tech summit','Wedding party']},
  {min:10, max:13, km:[2000,6500], names:['Board delegation','Orchestra tour','Energy executives','Trade mission']},
  {min:14, max:16, km:[4000,10000],names:['Football club','Global roadshow','Head of state','Superyacht owner']}
];
const POOL = AP.map((a,i)=>i).slice(0, 220);   // airports charter clients ask for
const charterJets = () => G.planes.filter(p => T[p.t] && T[p.t].private);
const tripOf = pid => G.trips.find(t => t.pid === pid);
const jetBusy = p => !!p.route || !!tripOf(p.id);
/* A trip lasts the days the aircraft is away: one day up to 2,500 km, then one
   more day for each further 2,500 km. Clients hire the cabin by the day, so a
   five-day trip pays about five times a one-day hop. */
const CHARTER_PAX_DAY = 1900;   // one passenger, one day of the cabin
const tripDays = km => clamp(1 + Math.ceil(Math.max(0, km - 2500)/2500), 1, 5);
const charterFee = (km, pax) => {
  const days = tripDays(km);
  return {days, fee: Math.round(days*pax*CHARTER_PAX_DAY/100)*100};
};
const charterCost = (km, t, days) => days*t.fixed + 2*km*t.seats*t.ckm + 1600;

/* requests and trips held in an older save carry the old flat one-day pay */
G.charters.forEach(c => { const q = charterFee(c.km, c.pax); c.days = q.days; c.fee = q.fee; });
G.trips.forEach(tr => { if (!(tr.days > 0)) tr.days = Math.max(1, tr.left || 1); });

function charterStats(){
  let rev = 0, cost = 0;
  for (const tr of G.trips){ const d = tr.days || 1; rev += tr.fee/d; cost += tr.cost/d; }
  return {rev, cost, profit: rev-cost, count: G.trips.length};
}
function network(){
  let rev = 0, cost = 0, pax = 0;
  for (const r of G.routes){
    const e = econRoute(r);
    rev += e.rev; cost += e.cost; pax += e.pax;
  }
  const c = charterStats();
  rev += c.rev; cost += c.cost;
  const interest = G.loan*LOAN_RATE/365;
  cost += interest;
  return {rev, cost, pax, interest, profit:rev-cost, charter:c};
}
function scheduledNetwork(){
  let rev = 0, cost = 0, pax = 0;
  for (const r of G.routes){ const e = econRoute(r); rev += e.rev; cost += e.cost; pax += e.pax; }
  return {rev, cost, pax, profit:rev-cost};
}

/* ============================================================
   MAP
   ============================================================ */
const cv = document.getElementById('c');
const cx = cv.getContext('2d');
const staticC = document.getElementById('cb');
const scx = staticC.getContext('2d');
const wrap = document.getElementById('mapwrap');
const tip = document.getElementById('tip');

let W = 0, H = 0, DPR = 1, base = 1;
const view = {cx:mx(12), cy:my(26), z:1.15};
let staticDirty = true;
/* The map layer is cached with a margin around the viewport, in its own canvas
   below #c. A drag slides that layer and a pinch scales it with a CSS
   transform, so no frame in the gesture touches any pixels; drawStatic() runs
   once either transform has drifted too far (see composite()). */
const PAD = 400;
/* How far a gesture may stretch the cached layer before it is re-drawn: up to
   40% larger or down to 72%, and never small enough to stop covering the
   viewport plus CACHE_COVER px of margin. */
const CACHE_STRETCH = 1.12, CACHE_SHRINK = 0.82, CACHE_COVER = 24;
/* where the cache was drawn: its centre in world coords and its zoom */
let cacheCx = 0, cacheCy = 0, cacheZ = 0;

const K = 1000;
const LAND_PATH = new Path2D(), BORDER_PATH = new Path2D();
(function buildPaths(){
  const add = (target, rings) => {
    for (const ring of rings){
      const lon0 = ring[0], lat0 = ring[1];
      target.moveTo(lon0*R*K, my(lat0)*K);
      for (let i=2;i<ring.length;i+=2){
        const lon = ring[i], lat = ring[i+1];
        // rings clipped at the antimeridian or the poles carry a straight
        // "jump" edge; drawing it would paint a line across the whole map
        if (Math.abs(lon - ring[i-2]) > 180 || Math.abs(lat - ring[i-1]) > 90) target.moveTo(lon*R*K, my(lat)*K);
        else target.lineTo(lon*R*K, my(lat)*K);
      }
      if (Math.abs(lon0 - ring[ring.length-2]) < 0.5 && Math.abs(lat0 - ring[ring.length-1]) < 0.5) target.closePath();
    }
  };
  add(LAND_PATH, GEO.land);
  add(BORDER_PATH, GEO.borders);
})();

const reduceMq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
let calm = !!(reduceMq && reduceMq.matches);
if (reduceMq && reduceMq.addEventListener) reduceMq.addEventListener('change', e => { calm = e.matches; });

function resize(){
  const r = wrap.getBoundingClientRect();
  if (!r.width || !r.height) return;
  W = r.width; H = r.height; DPR = Math.min(2, window.devicePixelRatio||1);
  cv.width = Math.round(W*DPR); cv.height = Math.round(H*DPR);
  staticC.width = Math.round((W+2*PAD)*DPR); staticC.height = Math.round((H+2*PAD)*DPR);
  // the layer hangs PAD px outside the viewport on every side, at 1:1 CSS scale
  staticC.style.width = (W+2*PAD)+'px'; staticC.style.height = (H+2*PAD)+'px';
  staticC.style.left = -PAD+'px'; staticC.style.top = -PAD+'px';
  base = Math.max(W,H)/(2*Math.PI*1.06);
  clampView(); staticDirty = true;
}
const sPx = () => base*view.z;
/* A fixed pan box in world units, not derived from the zoom. The pan must be
   1:1 with the finger, so the map is allowed to slide a little past the world
   edge. Keeping the box the same at every zoom also means a pinch never changes
   which centres are valid, so the anchor cannot be clamped (drift stays 0). */
const VIEW_LIMIT = 4.2;
function clampView(){ view.z = clamp(view.z, 0.9, 16); }
/* Stop a pan only when it reaches the box. If a pinch has already left the
   centre outside the box, a pan may move back in but not further out, so it
   never snaps. */
function clampMove(old, want, lim){
  if (old >= lim) return Math.min(want, old);
  if (old <= -lim) return Math.max(want, old);
  return clamp(want, -lim, lim);
}
const sx = x => W/2 + (x - view.cx)*sPx();
const sy = y => H/2 - (y - view.cy)*sPx();
function worldAt(px,py){ const s = sPx(); return [view.cx + (px-W/2)/s, view.cy - (py-H/2)/s]; }
function zoomAt(px,py,f,live){
  fly = null;                       // a button press or wheel wins over a fly-to
  const z0 = view.z, z1 = clamp(z0*f, 0.9, 16);
  if (Math.abs(z1-z0) < 1e-6) return;
  const [wx,wy] = worldAt(px,py);
  view.z = z1;
  const s = sPx();
  view.cx = wx - (px-W/2)/s;
  view.cy = wy + (py-H/2)/s;
  clampView();
  // a live pinch scales the cached layer instead of re-drawing every frame
  if (!live) staticDirty = true;
}
function panBy(dx,dy){ const s = sPx();
  view.cx = clampMove(view.cx, view.cx - dx/s, VIEW_LIMIT);
  view.cy = clampMove(view.cy, view.cy + dy/s, VIEW_LIMIT); }

function labelBudget(){
  const n = view.z<1.15 ? 7 : view.z<1.55 ? 20 : view.z<2.2 ? 44 : view.z<3.4 ? 80 : view.z<6 ? 140 : view.z<10 ? 260 : 520;
  return Math.round(n*clamp(W/900, 0.55, 1)) + 3;
}
const dotR = p => 1.2 + Math.min(2, Math.max(0, Math.log10(p/1e5)*0.9));
const dotC = p => tier(p)[2];

function arcCtrl(A,B){
  const dx = B[0]-A[0], dy = B[1]-A[1], k = 0.17;
  return [(A[0]+B[0])/2 - dy*k, (A[1]+B[1])/2 + dx*k];
}
function qp(A,C,B,t){
  const u = 1-t;
  return [u*u*A[0] + 2*u*t*C[0] + t*t*B[0], u*u*A[1] + 2*u*t*C[1] + t*t*B[1]];
}
const arcFrom = (a,b) => {
  const p = [sx(a.mx), sy(a.my)], q = [sx(b.mx), sy(b.my)];
  return [p, q, arcCtrl(p,q)];
};
// arclength helpers so every aircraft moves at one constant pixel speed
const ARC_CACHE = new Map();
function arcInfo(a, b){
  const key = a + ',' + b;
  let info = ARC_CACHE.get(key);
  if (info) return info;
  const A = AP[a], B = AP[b];
  const p = [A.mx, A.my], q = [B.mx, B.my], c = arcCtrl(p, q);
  const N = 48;
  const samples = [{f:0, d:0}];
  let prev = qp(p, c, q, 0);
  let total = 0;
  for (let i = 1; i <= N; i++){
    const f = i / N;
    const pt = qp(p, c, q, f);
    total += Math.hypot(pt[0]-prev[0], pt[1]-prev[1]);
    samples.push({f, d: total});
    prev = pt;
  }
  info = {len: total, samples};
  ARC_CACHE.set(key, info);
  return info;
}
function paramAt(info, dist){
  const L = info.len, samples = info.samples;
  dist = ((dist % L) + L) % L;
  let i = 1;
  while (i < samples.length && samples[i].d < dist) i++;
  if (i >= samples.length) return 1;
  const a = samples[i-1], bb = samples[i];
  const seg = bb.d - a.d;
  const frac = seg > 0 ? (dist - a.d) / seg : 0;
  return a.f + (bb.f - a.f) * frac;
}
const PLANE_PX_SPEED = 10; // pixels per second at zoom 1

/* projected coords, reused by drawing, picking and labels */
for (const a of AP){ a.mx = mx(a.lon); a.my = my(a.lat); }
for (let i=0;i<N;i++) AP[i].k = (AP[i].iata+' '+AP[i].city+' '+AP[i].name).toLowerCase();

/* deterministic competitor route networks so rivals appear on the map */
function _rng(s){ s = s >>> 0; return () => { s = (s*1664525+1013904223) >>> 0; return s/4294967296; }; }
const TOP_AIRPORTS = AP.map((a,i)=>i).sort((i,j)=>AP[j].pax-AP[i].pax).slice(0,70);
const COMPETITOR_ROUTES = COMPETITORS.map((c,ci) => {
  const r = _rng(1000 + ci*97);
  const n = Math.max(4, Math.min(9, Math.round(c.baseRoutes/3)));
  const set = new Set(); const out = [];
  let tries = 0;
  while (out.length < n && tries < n*30){ tries++;
    const a = TOP_AIRPORTS[Math.floor(r()*TOP_AIRPORTS.length)];
    const b = TOP_AIRPORTS[Math.floor(r()*TOP_AIRPORTS.length)];
    if (a === b) continue;
    const key = a < b ? a+'-'+b : b+'-'+a;
    if (set.has(key)) continue;
    set.add(key); out.push({a,b});
  }
  return out;
});

/* ---- map style: colour palette only, the Natural Earth geometry is fixed ---- */
const MAP_STYLES = {
  dark: {
    sea0:'#03060a', sea1:'#04080c', sea2:'#050a0e', land:'#1a2330',
    haze:'rgba(90,110,140,.10)', coast:'#3a4a5e', border:'rgba(90,110,140,.05)',
    dotMega:'#f0a63c', dotMajor:'#c8d2dc', dotRegional:'#6b7a8a',
    dotStroke:'rgba(3,6,10,.9)', dotInner:'rgba(3,6,10,.7)',
    labelHalo:'rgba(3,6,10,.9)', label:'#a8b4c0', labelHot:'#f0a63c', labelSel:'#ffffff',
    route:'rgba(243,189,109,.42)', routeIdle:'rgba(243,189,109,.24)',
    bts:'rgba(126,232,162,.9)', wrap:'#0a1216'
  },
  light: {
    sea0:'#eef2f0', sea1:'#e8eeeb', sea2:'#e0e7e4', land:'#d5ddd9',
    haze:'rgba(120,140,135,.16)', coast:'#98a7a2', border:'rgba(90,110,106,.38)',
    dotMega:'#b8741c', dotMajor:'#3f4f52', dotRegional:'#6b7c7e',
    dotStroke:'rgba(255,255,255,.92)', dotInner:'rgba(28,38,40,.78)',
    labelHalo:'rgba(246,248,246,.96)', label:'#334244', labelHot:'#8a5a12', labelSel:'#14201f',
    route:'rgba(168,100,18,.55)', routeIdle:'rgba(168,100,18,.32)',
    bts:'rgba(36,138,88,.95)', wrap:'#e8eeeb'
  }
};
const STYLE_KEY = 'airlineempire.style';
let mapStyle = 'dark';
try { const sv = localStorage.getItem(STYLE_KEY); if (sv === 'light' || sv === 'dark') mapStyle = sv; } catch(e){}
function updateStyleBtn(){
  const b = document.getElementById('zstyle');
  if (!b) return;
  b.setAttribute('aria-label', 'Map style: ' + mapStyle + ' (tap to change)');
  b.title = 'Map style: ' + mapStyle;
}
function setMapStyle(s){
  mapStyle = s;
  try { localStorage.setItem(STYLE_KEY, s); } catch(e){}
  staticDirty = true; lastViewChange = 0;
  wrap.style.background = MAP_STYLES[s].wrap;
  updateStyleBtn();
}

function drawStatic(){
  const s = sPx();
  const C = MAP_STYLES[mapStyle];
  cacheCx = view.cx; cacheCy = view.cy; cacheZ = view.z;
  scx.setTransform(DPR,0,0,DPR,PAD*DPR,PAD*DPR);
  scx.clearRect(-PAD,-PAD,W+2*PAD,H+2*PAD);

  const g = scx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,C.sea0); g.addColorStop(.6,C.sea1); g.addColorStop(1,C.sea2);
  scx.fillStyle = g; scx.fillRect(-PAD,-PAD,W+2*PAD,H+2*PAD);

  scx.save();
  scx.translate(W/2 - view.cx*s, H/2 + view.cy*s);
  scx.scale(s/K, -s/K);
  scx.fillStyle = C.land; scx.fill(LAND_PATH);
  // soft coastal haze, then the crisp coastline
  scx.lineWidth = Math.max(3, 5*K/s); scx.strokeStyle = C.haze; scx.stroke(LAND_PATH);
  scx.lineWidth = Math.max(0.7, 1*K/s); scx.strokeStyle = C.coast; scx.stroke(LAND_PATH);
  scx.lineWidth = Math.max(0.4, 0.7*K/s); scx.strokeStyle = C.border;
  scx.stroke(BORDER_PATH);
  scx.restore();

  /* The player's network: one flat gold hairline per open route, on the same
     arc the aircraft flies (arcFrom/qp). It is baked into this cached layer,
     so pan and pinch move it with the map and no frame redraws it. A route
     whose aircraft is flying gets one small step of extra weight. */
  // a little stronger at the default (world) zoom, quiet when zoomed in
  scx.lineWidth = view.z < 1.6 ? 2 : 1;
  scx.lineJoin = 'round';
  scx.lineCap = 'butt';
  for (const r of G.routes){
    const [p, q, c] = arcFrom(AP[r.a], AP[r.b]);
    if ((p[0]<-PAD-200 && q[0]<-PAD-200) || (p[0]>W+PAD+200 && q[0]>W+PAD+200)) continue;
    scx.strokeStyle = planeOf(r.pid) ? C.route : C.routeIdle;
    scx.beginPath(); scx.moveTo(p[0],p[1]); scx.quadraticCurveTo(c[0],c[1],q[0],q[1]);
    scx.stroke();
  }

  const mark = ui.build ? ui.build.a : ui.sel;
  const homeIdx = (G.ownedAirports && G.ownedAirports.length) ? G.ownedAirports[0] : -1;
  for (let i=0;i<N;i++){
    const a = AP[i];
    const X = sx(a.mx), Y = sy(a.my);
    if (X<-PAD-12 || X>W+PAD+12 || Y<-PAD-12 || Y>H+PAD+12) continue;
    if (i !== homeIdx){
      if (a.pax < 2e7 && view.z < 1.35) continue;
      if (a.pax < 5e6 && view.z < 2.3) continue;
    }
    const r = dotR(a.pax) * 1.15;
    scx.beginPath();
    scx.moveTo(X, Y + r*1.55);
    scx.bezierCurveTo(X - r*1.35, Y + r*0.15, X - r*1.35, Y - r*1.15, X, Y - r*1.55);
    scx.bezierCurveTo(X + r*1.35, Y - r*1.15, X + r*1.35, Y + r*0.15, X, Y + r*1.55);
    scx.closePath();
    const regionOpen = regionOwned(i);
    const owned = ownsAirport(i);
    if (!regionOpen){ scx.fillStyle = '#3a4a52'; scx.globalAlpha = .22; }
    else if (owned){ scx.fillStyle = '#3fbf7f'; scx.globalAlpha = a.pax < 1.2e6 && view.z < 1.7 ? .5 : .95; }
    else { scx.fillStyle = '#8fa7a9'; scx.globalAlpha = a.pax < 1.2e6 && view.z < 1.7 ? .3 : .75; }
    scx.fill(); scx.globalAlpha = 1;
    scx.lineWidth = 1; scx.strokeStyle = C.dotStroke; scx.stroke();
    scx.beginPath(); scx.arc(X, Y - r*0.35, r*0.32, 0, 6.2832);
    scx.fillStyle = C.dotInner; scx.fill();
    // home airport is marked below, after labels; no ring here
  }

  let shown = 0;
  const budget = labelBudget(), cells = new Set(), cellW = 26, cellH = 14;
  scx.font = '500 9px "Helvetica Neue",Helvetica,ui-sans-serif,sans-serif';
  scx.letterSpacing = '0.08em';
  scx.textBaseline = 'middle';
  for (let i=0;i<N && shown<budget;i++){
    if (i === homeIdx) continue;
    const a = AP[i], X = sx(a.mx), Y = sy(a.my);
    if (X<-PAD-40 || X>W+PAD+40 || Y<-PAD-20 || Y>H+PAD+20) continue;
    const labelMin = view.z >= 5 ? 0 : view.z >= 3 ? 0.5e6 : 1.5e6;
    if (a.pax < labelMin && i !== mark) continue;
    const w = scx.measureText(a.iata).width, rr = dotR(a.pax);
    let lx = X+rr+3.5;
    if (lx+w > W-5) lx = X-rr-3.5-w;
    if (lx < 5) continue;
    const y0 = Math.floor((Y-6)/cellH), y1 = Math.floor((Y+6)/cellH);
    const x0 = Math.floor(lx/cellW), x1 = Math.floor((lx+w+2)/cellW);
    let hit = false;
    for (let gy=y0; gy<=y1 && !hit; gy++)
      for (let gx=x0; gx<=x1 && !hit; gx++)
        if (cells.has(gx+','+gy)) hit = true;
    if (hit) continue;
    for (let gy=y0; gy<=y1; gy++) for (let gx=x0; gx<=x1; gx++) cells.add(gx+','+gy);
    scx.lineWidth = 3.2; scx.strokeStyle = C.labelHalo;
    scx.strokeText(a.iata, lx, Y);
    let lcol = C.label;
    if (ownsAirport(i)) lcol = '#3fbf7f';
    else if (!regionOwned(i)) lcol = 'rgba(58,74,82,.7)';
    scx.fillStyle = i === mark ? C.labelSel : lcol;
    scx.fillText(a.iata, lx, Y);
    shown++;
  }
  if (homeIdx >= 0){
    const a = AP[homeIdx];
    const X = sx(a.mx), Y = sy(a.my);
    if (X>=-PAD-40 && X<=W+PAD+40 && Y>=-PAD-20 && Y<=H+PAD+20){
      const rr = dotR(a.pax);
      scx.font = '500 9px "Helvetica Neue",Helvetica,ui-sans-serif,sans-serif';
      scx.letterSpacing = '0.08em';
      scx.textBaseline = 'middle';
      const code = a.iata;
      const w = scx.measureText(code).width;
      let lx = X + rr + 3.5;
      if (lx + w + 40 > W - 5) lx = X - rr - 3.5 - w;
      if (lx >= 5){
        scx.lineWidth = 3.2; scx.strokeStyle = C.labelHalo;
        scx.strokeText(code, lx, Y);
        scx.fillStyle = '#3fbf7f'; scx.fillText(code, lx, Y);
        const hx = lx + w + 4;
        scx.font = '600 8px "Helvetica Neue",Helvetica,ui-sans-serif,sans-serif';
        scx.letterSpacing = '0.12em';
        scx.lineWidth = 2.4; scx.strokeStyle = C.labelHalo;
        scx.strokeText('HOME', hx, Y);
        const homeCol = G.logoColor || '#9aa7a9';
        scx.fillStyle = homeCol; scx.fillText('HOME', hx, Y);
        // small filled dot above the home airport (no ring)
        scx.beginPath(); scx.arc(X, Y - rr*2.0, 2.6, 0, 6.2832);
        scx.fillStyle = homeCol; scx.fill();
      }
    }
  }
  staticDirty = false;
}

let fly = null;
function flyTo(x,y,z){
  lastViewChange = performance.now();
  if (calm){ view.cx = x; view.cy = y; view.z = z; clampView(); staticDirty = true; return; }
  fly = {x0:view.cx, y0:view.cy, z0:view.z, x1:x, y1:y, z1:z, t0:performance.now(), dur:600};
}

/* Move the cached map layer to match the pan and (mid-pinch) the zoom since it
   was drawn. The browser scales the layer itself, so this is a transform on a
   composited canvas rather than a filtered bitmap blit each frame; filtering
   the shrink is what used to cost a frame. The layer is only redrawn when the
   transform has drifted past the pan margin or the cache scale limits above. */
function composite(){
  const now = performance.now();
  // Never re-rasterise while a gesture/momentum is driving the view; defer it
  // until the view has been idle for ~120 ms so the cached layer is reused as
  // a pure GPU transform in between.
  const idle = (now - lastViewChange) >= 120 || lastViewChange === 0;
  let k = view.z/cacheZ, ox = (cacheCx-view.cx)*sPx(), oy = (view.cy-cacheCy)*sPx();
  const minK = Math.max(CACHE_SHRINK, (W+CACHE_COVER)/(W+2*PAD), (H+CACHE_COVER)/(H+2*PAD));
  if (idle && (staticDirty || Math.abs(ox) > PAD || Math.abs(oy) > PAD || k > CACHE_STRETCH || k < minK)){
    drawStatic();                   // re-centres the cache on the current view
    k = 1; ox = oy = 0;
  }
  staticC.style.transform = 'translate(' + ox.toFixed(2) + 'px,' + oy.toFixed(2) + 'px) scale(' + k.toFixed(4) + ')';
  cx.setTransform(1,0,0,1,0,0);
  cx.clearRect(0,0,cv.width,cv.height);
  cx.setTransform(DPR,0,0,DPR,0,0);
}

let lastFrame = performance.now();
function aircraftPath(cx){
  cx.moveTo(12,0);
  cx.lineTo(9,1.1); cx.lineTo(4,1.5); cx.lineTo(-2,1.5); cx.lineTo(-8,1.3);
  cx.lineTo(-10,0.8); cx.lineTo(-10,-0.8); cx.lineTo(-8,-1.3);
  cx.lineTo(-2,-1.5); cx.lineTo(4,-1.5); cx.lineTo(9,-1.1);
  cx.closePath();
  cx.moveTo(2,1.5); cx.lineTo(-2,6.5); cx.lineTo(-4,6.5); cx.lineTo(-3,1.5); cx.closePath();
  cx.moveTo(2,-1.5); cx.lineTo(-2,-6.5); cx.lineTo(-4,-6.5); cx.lineTo(-3,-1.5); cx.closePath();
  cx.moveTo(-8,0.8); cx.lineTo(-9.5,3.2); cx.lineTo(-10.5,3.2); cx.lineTo(-9,0.8); cx.closePath();
  cx.moveTo(-8,-0.8); cx.lineTo(-9.5,-3.2); cx.lineTo(-10.5,-3.2); cx.lineTo(-9,-0.8); cx.closePath();
}
function frame(ts){
  const dt = Math.min(50, ts-lastFrame)/1000; lastFrame = ts;
  if (fly && gesturing) fly = null;   // a new touch wins over an old animation
  if (fly){
    const k = clamp((ts-fly.t0)/fly.dur, 0, 1), e = 1-Math.pow(1-k,3);
    view.cx = fly.x0 + (fly.x1-fly.x0)*e;
    view.cy = fly.y0 + (fly.y1-fly.y0)*e;
    view.z = fly.z0 + (fly.z1-fly.z0)*e;
    clampView(); staticDirty = true;
    lastViewChange = ts;
    if (k >= 1) fly = null;
  }
  composite();

  const t = Date.now()/1000;
  planeHits = [];
  let drawnPlanes = 0;
  for (const r of G.routes){
    const A = AP[r.a], B = AP[r.b];
    const [p, q, c] = arcFrom(A, B);
    if (Math.max(p[0],q[0]) < -80 || Math.min(p[0],q[0]) > W+80) continue;
    let f, back = false;
    if (!calm){
      const info = arcInfo(r.a, r.b);
      const speedMap = PLANE_PX_SPEED / base;
      const cycle = 2 * info.len;
      const offset = ((r.id*0.137) % 1) * cycle;
      const d = (speedMap * t + offset) % cycle;
      const dist = d <= info.len ? d : cycle - d;
      f = paramAt(info, dist);
      back = d > info.len;
    } else f = 0.42;
    const P = qp(p,c,q,f);
    const df = back ? -0.006 : 0.006;
    const f2 = clamp(f + df, 0, 1);
    const P2 = qp(p,c,q, f2 === f ? clamp(f - df, 0, 1) : f2);
    const ang = Math.atan2(P2[1]-P[1], P2[0]-P[0]);
    const sc1 = 0.65;
    if (drawnPlanes < 40){
      cx.save();
      cx.translate(P[0],P[1]); cx.rotate(ang);
      cx.scale(sc1, sc1);
      cx.shadowColor = 'rgba(0,0,0,.45)'; cx.shadowBlur = 2; cx.shadowOffsetX = 1; cx.shadowOffsetY = 1;
      cx.beginPath();
      aircraftPath(cx);
      cx.fillStyle = G.logoColor || '#f0a63c';
      cx.strokeStyle = 'rgba(8,18,22,.9)'; cx.lineWidth = 2;
      cx.stroke(); cx.fill();
      cx.restore();
      drawnPlanes++;
      const e = econRoute(r);
      planeHits.push({x:P[0], y:P[1], r:22, routeId:r.id, planeId:r.pid, rival:false, hoursLeft: Math.max(1, Math.round((1-f)*Math.max(1,e.block||2)))});
    }
  }

  const targets = [];
  if (!ui.build && ui.sel !== null) targets.push(ui.sel);
  if (ui.build){ targets.push(ui.build.a); if (ui.build.b != null) targets.push(ui.build.b); }
  if (ui.hover >= 0) targets.push(ui.hover);
  const pulse = calm ? 0 : 0.5 + 0.5*Math.sin(ts/380);
  const mark = ui.build ? ui.build.a : ui.sel;
  for (const i of targets){
    const a = AP[i]; if (!a) continue;
    cx.beginPath(); cx.arc(sx(a.mx), sy(a.my), dotR(a.pax)+5+pulse*3.2, 0, 6.2832);
    cx.strokeStyle = i === mark ? 'rgba(247,241,227,'+(0.95-0.4*pulse)+')' : 'rgba(240,166,60,'+(0.55-0.3*pulse)+')';
    cx.lineWidth = 1.5; cx.stroke();
  }
  if (ui.build && ui.build.b != null){
    const [p, q, c] = arcFrom(AP[ui.build.a], AP[ui.build.b]);
    cx.save();
    if (!calm){ cx.setLineDash([7,6]); cx.lineDashOffset = -ts/45; }
    cx.strokeStyle = 'rgba(240,166,60,.95)'; cx.lineWidth = 2;
    cx.beginPath(); cx.moveTo(p[0],p[1]); cx.quadraticCurveTo(c[0],c[1],q[0],q[1]); cx.stroke();
    cx.restore();
  }

  // competitor (yellow) planes on their deterministic networks
  for (let ci=0; ci<COMPETITORS.length; ci++){
    const routes = COMPETITOR_ROUTES[ci];
    for (let ri=0; ri<routes.length; ri++){
      const R = routes[ri];
      const A = AP[R.a], B = AP[R.b];
      // rivals never fly a city pair that the player already serves
      if (G.routes.some(r => pairKey(r.a, r.b) === pairKey(R.a, R.b))) continue;
      const [p, q, ctrl] = arcFrom(A, B);
      if (Math.max(p[0],q[0]) < -80 || Math.min(p[0],q[0]) > W+80) continue;
      if (drawnPlanes >= 40) continue;
      const info = arcInfo(R.a, R.b);
      const speedMap = PLANE_PX_SPEED / base;
      const cycle = 2 * info.len;
      const offset = ((ci*0.37 + ri*0.137) % 1) * cycle;
      const d = (speedMap * t + offset) % cycle;
      const dist = d <= info.len ? d : cycle - d;
      const f = paramAt(info, dist);
      const back = d > info.len;
      const P = qp(p,ctrl,q,f);
      const df = back ? -0.006 : 0.006;
      const f2 = clamp(f + df, 0, 1);
      const P2 = qp(p,ctrl,q, f2 === f ? clamp(f - df, 0, 1) : f2);
      const ang = Math.atan2(P2[1]-P[1], P2[0]-P[0]);
      const sc2 = 0.65;
      cx.save();
      cx.translate(P[0],P[1]); cx.rotate(ang);
      cx.scale(sc2, sc2);
      cx.shadowColor = 'rgba(0,0,0,.45)'; cx.shadowBlur = 2; cx.shadowOffsetX = 1; cx.shadowOffsetY = 1;
      cx.beginPath();
      aircraftPath(cx);
      cx.fillStyle = '#8fa7a9';
      cx.strokeStyle = 'rgba(8,18,22,.9)'; cx.lineWidth = 2;
      cx.stroke(); cx.fill();
      cx.restore();
      drawnPlanes++;
    }
  }
  updateDebug(ts);
  requestAnimationFrame(frame);
}

/* ---------------- map input ---------------- */
let drag = null, pinch = null, gesturing = false;
let lastViewChange = 0;
const ptrs = new Map();
/* ---- on-screen debug readout (toggled by the 'dbg' button) ---- */
let debugOn = false;
let debugFpsTs = 0, debugFpsFrames = 0, debugFps = 0;
let debugPan = null; // {fx,fy,vx,vy} last pan deltas
let lastGestureDebug = null; // lines shown after a gesture
const dbgEl = document.getElementById('dbg');
const dbgToggle = document.getElementById('dbgToggle');
if (dbgToggle) dbgToggle.addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation();
  debugOn = !debugOn;
  dbgToggle.classList.toggle('on', debugOn);
  if (dbgEl) dbgEl.classList.toggle('on', debugOn);
  if (!debugOn && dbgEl) dbgEl.innerHTML = '';
});
function updateDebug(ts){
  if (!debugOn || !dbgEl) return;
  // fps
  if (!debugFpsTs){ debugFpsTs = ts; debugFpsFrames = 0; }
  debugFpsFrames++;
  if (ts - debugFpsTs >= 500){
    debugFps = Math.round(debugFpsFrames * 1000 / (ts - debugFpsTs));
    debugFpsTs = ts; debugFpsFrames = 0;
  }
  const lines = [];
  lines.push('zoom ' + view.z.toFixed(3));
  lines.push('fps ' + (gesturing ? debugFps : (debugFps || '—')));
  if (gesturing && pinch && ptrs.size >= 2){
    const [p1,p2] = [...ptrs.values()];
    const dist = Math.hypot(p1.x-p2.x, p1.y-p2.y);
    const mid = {x:(p1.x+p2.x)/2, y:(p1.y+p2.y)/2};
    const drift = Math.hypot(sx(pinch.anchor[0])-mid.x, sy(pinch.anchor[1])-mid.y);
    lines.push('startZ ' + pinch.z.toFixed(3));
    lines.push('endZ ' + view.z.toFixed(3));
    lines.push('dist ' + dist.toFixed(1) + ' (start ' + pinch.dist.toFixed(1) + ')');
    lines.push('factor ' + (dist/pinch.dist).toFixed(3));
    lines.push('anchor drift ' + drift.toFixed(1) + ' px');
  } else if (gesturing && drag){
    lines.push('drag moved ' + (drag.moved ? 'yes' : 'no'));
    if (debugPan){
      lines.push('finger total dx ' + debugPan.fx.toFixed(1) + ' dy ' + debugPan.fy.toFixed(1));
      lines.push('view total dx ' + debugPan.vx.toFixed(1) + ' dy ' + debugPan.vy.toFixed(1));
      if (drag.clampX) lines.push('edge clamp x');
      if (drag.clampY) lines.push('edge clamp y');
    }
  }
  if (!gesturing){ debugPan = null; }
  if (!gesturing && lastGestureDebug){
    for (const l of lastGestureDebug) lines.push(l);
  }
  dbgEl.innerHTML = lines.map(l => '<div>'+l+'</div>').join('');
}

function hitTest(px,py){
  let best = -1, bd = 18;
  for (let i=0;i<N;i++){
    const a = AP[i], d = Math.hypot(sx(a.mx)-px, sy(a.my)-py);
    if (d < bd){ bd = d; best = i; }
  }
  return best;
}
let momentumId = 0, lastMove = 0, velX = 0, velY = 0;
function stopMomentum(){ if (momentumId){ cancelAnimationFrame(momentumId); momentumId = 0; } }
function startMomentum(){
  stopMomentum();
  let vx = velX, vy = velY;
  const step = ()=>{
    lastViewChange = performance.now();
    vx *= 0.92; vy *= 0.92;
    if (Math.abs(vx) < 0.05 && Math.abs(vy) < 0.05){ momentumId = 0; staticDirty = true; return; }
    panBy(vx, vy);
    momentumId = requestAnimationFrame(step);
  };
  momentumId = requestAnimationFrame(step);
}
let lastTap = 0;
function cpos(e){ const r = cv.getBoundingClientRect(); return {x: e.clientX - r.left, y: e.clientY - r.top}; }
cv.addEventListener('pointerdown', e=>{
  e.preventDefault();
  try { cv.setPointerCapture(e.pointerId); } catch(err){}
  const _p = cpos(e);
  ptrs.set(e.pointerId, {x:_p.x, y:_p.y, t:performance.now()});
  gesturing = true;
  lastViewChange = performance.now();
  stopMomentum();
  fly = null;                       // a leftover fly-to must not drive the map
  debugPan = {fx:0, fy:0, vx:0, vy:0};
  if (ptrs.size === 1){
    drag = {x:_p.x, y:_p.y, moved:false, t:performance.now(), lx:_p.x, ly:_p.y,
      startX:_p.x, startY:_p.y, startCx:view.cx, startCy:view.cy};
    velX = velY = 0;
    cv.classList.add('drag');
  } else {
    drag = null;
    const [p1,p2] = [...ptrs.values()];
    const mid = {x:(p1.x+p2.x)/2, y:(p1.y+p2.y)/2};
    const dist = Math.max(10, Math.hypot(p1.x-p2.x, p1.y-p2.y));
    pinch = {dist, mid, z:view.z, anchor: worldAt(mid.x, mid.y), startMid:mid};
  }
}, {passive:false});
let moveScheduled = false;
function scheduleMove(){
  if (moveScheduled) return;
  moveScheduled = true;
  requestAnimationFrame(applyMove);
}
function applyMove(){
  lastViewChange = performance.now();
  moveScheduled = false;
  if (ptrs.size === 2 && pinch){
    const [p1,p2] = [...ptrs.values()];
    const dist = Math.max(10, Math.hypot(p1.x-p2.x, p1.y-p2.y));
    const mid = {x:(p1.x+p2.x)/2, y:(p1.y+p2.y)/2};
    const nz = clamp(pinch.z * dist / pinch.dist, 0.9, 16);
    view.z = nz;
    const s = sPx();
    view.cx = pinch.anchor[0] - (mid.x - W/2)/s;
    view.cy = pinch.anchor[1] + (mid.y - H/2)/s;
    tip.style.display = 'none'; ui.hover = -1;
    return;
  }
  if (ptrs.size === 1 && drag){
    const p = [...ptrs.values()][0];
    if (drag.lastX === undefined){ drag.lastX = drag.x; drag.lastY = drag.y; }
    const dx = p.x - drag.lastX, dy = p.y - drag.lastY;
    if (!drag.moved && Math.hypot(p.x-drag.x, p.y-drag.y) > 4) drag.moved = true;
    if (drag.moved && (dx||dy)){
      const s = sPx();
      const wantCx = view.cx - dx/s, wantCy = view.cy + dy/s;
      view.cx = clampMove(view.cx, wantCx, VIEW_LIMIT);
      view.cy = clampMove(view.cy, wantCy, VIEW_LIMIT);
      drag.clampX = Math.abs(view.cx - wantCx) > 1e-9;
      drag.clampY = Math.abs(view.cy - wantCy) > 1e-9;
      const now = performance.now();
      const dt = Math.max(1, now - (drag.t||now));
      velX = dx * 16 / dt;
      velY = dy * 16 / dt;
      drag.t = now;
      // both numbers are screen-space totals: finger vs how far the map moved
      debugPan = {fx:p.x-drag.startX, fy:p.y-drag.startY,
        vx:(drag.startCx-view.cx)*sPx(), vy:(view.cy-drag.startCy)*sPx()};
      tip.style.display = 'none'; ui.hover = -1;
    }
    drag.lastX = p.x; drag.lastY = p.y;
  }
}
cv.addEventListener('pointermove', e=>{
  if (ptrs.has(e.pointerId) || ptrs.size > 0) e.preventDefault();
  const events = (typeof e.getCoalescedEvents === 'function') ? e.getCoalescedEvents() : [e];
  for (const ev of events){
    if (!ptrs.has(ev.pointerId)){
      const _h = cpos(ev);
      const i = hitTest(_h.x, _h.y);
      if (i !== ui.hover){
        ui.hover = i;
        if (i >= 0){
          const a = AP[i];
          tip.style.display = 'block';
          tip.innerHTML = '<b>'+esc(a.iata)+' · '+esc(a.city || a.name)+'</b>'
            + '<span>'+paxFmt(a.pax)+' passengers a year · '+tier(a.pax)[0]+'</span>';
        } else tip.style.display = 'none';
      }
      if (i >= 0){
        tip.style.left = Math.min(W-200, _h.x+14)+'px';
        tip.style.top = Math.max(6, _h.y-48)+'px';
      }
      continue;
    }
    const _q = cpos(ev); ptrs.set(ev.pointerId, {x:_q.x, y:_q.y, t:performance.now()});
  }
  if (ptrs.size >= 1 && (drag || pinch)) { lastViewChange = performance.now(); scheduleMove(); }
}, {passive:false});
function endPtr(e){
  if (e && e.preventDefault) e.preventDefault();
  lastViewChange = performance.now();
  // apply the final finger position before the pointer is dropped, so a fast
  // flick does not lose the last pointermove-to-pointerup segment
  if (e && ptrs.has(e.pointerId)){
    const _u = cpos(e);
    ptrs.set(e.pointerId, {x:_u.x, y:_u.y, t:performance.now()});
    applyMove();
  }
  const wasPinch = !!pinch;
  const wasDrag = drag && drag.moved;
  if (wasPinch && ptrs.size >= 2){
    const [a,b] = [...ptrs.values()];
    const endDist = Math.hypot(a.x-b.x, a.y-b.y);
    const endMid = {x:(a.x+b.x)/2, y:(a.y+b.y)/2};
    const startWorld = pinch.anchor;
    const factor = endDist / pinch.dist;
    // apply the last finger positions here so the drift number matches the screen
    view.z = clamp(pinch.z * endDist / pinch.dist, 0.9, 16);
    const sEnd = sPx();
    view.cx = startWorld[0] - (endMid.x - W/2)/sEnd;
    view.cy = startWorld[1] + (endMid.y - H/2)/sEnd;
    const endWorld = worldAt(endMid.x, endMid.y);
    const drift = Math.hypot(sx(startWorld[0])-endMid.x, sy(startWorld[1])-endMid.y);
    try { console.log('pinch end: startDist=' + pinch.dist.toFixed(1) + ' endDist=' + endDist.toFixed(1) + ' zoomFactor=' + factor.toFixed(3) + ' startWorld=[' + startWorld[0].toFixed(4) + ',' + startWorld[1].toFixed(4) + '] endWorld=[' + endWorld[0].toFixed(4) + ',' + endWorld[1].toFixed(4) + '] drift=' + drift.toFixed(1) + 'px'); } catch(err){}
    lastGestureDebug = [
      'LAST PINCH',
      'startDist ' + pinch.dist.toFixed(1) + ' endDist ' + endDist.toFixed(1),
      'factor ' + factor.toFixed(3),
      'anchor drift ' + drift.toFixed(1) + ' px',
      'startZ ' + pinch.z.toFixed(3) + ' endZ ' + view.z.toFixed(3)
    ];
  }
  ptrs.delete(e.pointerId);
  cv.classList.remove('drag');
  if (ptrs.size === 0){ gesturing = false;
    pinch = null;
    if (wasDrag && !wasPinch){
      startMomentum();
      // keep a pinch summary visible when the leftover finger did not move
      if (debugPan && (Math.abs(debugPan.fx) > 1 || Math.abs(debugPan.fy) > 1)) lastGestureDebug = [
        'LAST PAN',
        'finger total dx ' + debugPan.fx.toFixed(1) + ' dy ' + debugPan.fy.toFixed(1),
        'view total dx ' + debugPan.vx.toFixed(1) + ' dy ' + debugPan.vy.toFixed(1)
      ];
    }
    if (drag && !drag.moved && e.type === 'pointerup'){
      const now = performance.now();
      if (now - lastTap < 300){
        // double tap: zoom in (or reset if already zoomed)
        if (view.z > 1.5) flyTo(mx(12), my(24), 1.15);
        else zoomAt(e.offsetX, e.offsetY, 2.0);
        lastTap = 0;
      } else {
        lastTap = now;
        // an airport wins over a plane that happens to fly over it: the dot is
        // the smaller, hotter target and route planning must never be blocked
        const i = hitTest(e.offsetX, e.offsetY);
        const hp = i >= 0 ? null : planeHits.find(h => Math.hypot(h.x - e.offsetX, h.y - e.offsetY) <= h.r);
        if (i >= 0) pickAirport(i);
        else if (hp){
          ui.plane = {routeId: hp.routeId, rival: hp.rival, hoursLeft: hp.hoursLeft};
          ui.tab = 'plane'; openSheet(); render();
        }
        else if (ui.sheet) closeSheet(true);   // tap on empty map closes the sheet
      }
    }
    drag = null;
  } else if (ptrs.size === 1){
    pinch = null;
    const p = [...ptrs.values()][0];
    // one finger is still down: start a fresh pan from this exact point so
    // the delta is measured from the current touch, not the pinch start
    drag = {x:p.x, y:p.y, moved:true, t:performance.now(), lx:p.x, ly:p.y,
      lastX:p.x, lastY:p.y, startX:p.x, startY:p.y, startCx:view.cx, startCy:view.cy};
    velX = velY = 0;                 // no stale inertia after a pinch
    debugPan = {fx:0, fy:0, vx:0, vy:0};
  }
  if (wasPinch || wasDrag) staticDirty = true;
}
cv.addEventListener('pointerup', endPtr);
cv.addEventListener('pointercancel', endPtr);
cv.addEventListener('pointerleave', ()=>{ tip.style.display = 'none'; ui.hover = -1; });
cv.addEventListener('wheel', e=>{
  e.preventDefault();
  zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY*0.0015));
}, {passive:false});
cv.addEventListener('dblclick', e=>{ e.preventDefault(); zoomAt(e.offsetX, e.offsetY, 1.8); });
document.getElementById('zin').onclick = ()=> zoomAt(W/2, H/2, 1.45);
document.getElementById('zout').onclick = ()=> zoomAt(W/2, H/2, 1/1.45);
document.getElementById('zhome').onclick = ()=> flyTo(mx(12), my(24), 1.15);
const styleBtn = document.getElementById('zstyle');
if (styleBtn) styleBtn.onclick = ()=> setMapStyle(mapStyle === 'dark' ? 'light' : 'dark');
updateStyleBtn();
wrap.style.background = MAP_STYLES[mapStyle].wrap;

/* prevent the page itself from scrolling/zooming during a map gesture */
document.addEventListener('touchmove', e => { if (gesturing) e.preventDefault(); }, {passive:false});
document.addEventListener('touchstart', e => { if (gesturing) e.preventDefault(); }, {passive:false});

/* ---------------- route planning ---------------- */
function pickAirport(i){
  tip.style.display = 'none';
  // locked region
  if (!regionOwned(i)){
    if (G.routes.length >= 10){
      G.ownedRegions.push(AP[i].region);
      save(true);
      toast(REGIONS[AP[i].region]+' opened', 'ok');
    } else {
      toast('Locked — open this region first', 'warn');
      return;
    }
  }
  // A destination never needs to be owned. Only a departure airport outside
  // home needs a purchase, and the price is charged when it becomes the origin.
  if (!ui.build && ui.sel === null && !canStartRouteAt(i)){
    showBuyDialog(i);
    return;
  }
  openSheet();
  if (ui.build){
    if (ui.build.a != null) setDestination(i);
    return;
  }
  if (ui.sel === null) ui.sel = i;
  else if (ui.sel === i) ui.sel = null;
  else {
    if (G.routes.some(r => pairKey(r.a,r.b) === pairKey(ui.sel,i))){
      toast('Those airports are already connected', 'warn');
      ui.sel = i;
    } else {
      ui.build = {a:ui.sel, b:null, pid:null, price:1};
      ui.sel = null;
      setDestination(i);
      return;
    }
  }
  ui.tab = 'network';
  render();
}

function setDestination(j){
  const b = ui.build;
  if (!b || j === b.a) return;
  if (G.routes.some(r => pairKey(r.a,r.b) === pairKey(b.a,j))){
    toast('Those airports are already connected', 'warn');
    return;
  }
  b.b = j; b.price = 1;
  const km = distKm(AP[b.a], AP[j]);
  const free = G.planes.filter(p => !p.route && T[p.t].range >= km);
  b.pid = free.length ? free[0].id : null;
  ui.tab = 'network';
  render();
}

function startPlan(){
  if (ui.sel === null) return;
  if (!canStartRouteAt(ui.sel)){ showBuyDialog(ui.sel); return; }
  openSheet();
  ui.build = {a:ui.sel, b:null, pid:null, price:1};
  ui.sel = null;
  render();
}

/* ============================================================
   PANEL
   ============================================================ */
const ICON = {
  network:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3.4 4 3.4 13 0 17-3.4-4-3.4-13 0-17Z"/></svg>',
  fleet:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 3.2 13.7 9l6.3 3v2l-6.3-1.4L12.2 19l2.6 1.7v1.2L12 21.2l-2.8.7v-1.2L11.8 19l-1.5-6.4L4 14v-2l6.3-3L12 3.2Z"/></svg>',
  routes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><circle cx="6" cy="7" r="2.6"/><circle cx="18" cy="17" r="2.6"/><path d="M6 9.6v3.2A3 3 0 0 0 9 16h6"/></svg>',
  charter:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M12 3.2 15 9l5.4 3-5.4 1.1L12 20.8 9 13.1 3.6 12 9 9Z"/><circle cx="12" cy="11" r="1.1"/></svg>',
  finance:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M4 19V6m0 13h16"/><path d="M7.5 15.5l3.5-4 3 2.4 4.5-6"/></svg>',
  company:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M8 4h8v5.5A4 4 0 0 1 12 14a4 4 0 0 1-4-4.5V4Z"/><path d="M8 5.5H5.2v1.8A3 3 0 0 0 8 10.2M16 5.5h2.8v1.8A3 3 0 0 1 16 10.2"/><path d="M12 14v3.2M8.6 20h6.8l-.8-2.8H9.4L8.6 20Z"/></svg>',
  rivals:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0V4Z"/><path d="M7 5H4v2a3 3 0 0 0 3 3M17 5h3v2a3 3 0 0 0-3 3"/><path d="M10 13h4v3h-4zM8 19h8v2H8z"/></svg>'
};
const TABS = [['network','Network'],['fleet','Fleet'],['routes','Routes'],['charter','Charter'],['finance','Finance'],['company','Company'],['rivals','Rivals']];
const SPEEDS = [{k:'pause',l:'Pause'},{k:1,l:'1×'},{k:2,l:'2×'},{k:4,l:'4×'}];
const PAUSE_ICON = '<svg viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1.5" width="2.8" height="9" rx=".8"/><rect x="7.2" y="1.5" width="2.8" height="9" rx=".8"/></svg>';
const X_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';
const CHECK_ICON = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m2.2 6.2 2.6 2.6 5-5.4"/></svg>';
const BUSIEST = AP.map((a,i)=>i).sort((i,j)=>AP[j].pax-AP[i].pax).slice(0,6);
const sheet = document.getElementById('sheet');
const tabsEl = document.getElementById('tabs');
const panelEl = document.getElementById('panel');
const narrow = matchMedia('(max-width:2000px)');
/* On phones the panel is a 54px tab bar; the sheet opens over the map only when asked. */
function syncPanel(){
  const text = sheet ? (sheet.textContent || '').trim() : '';
  const hasContent = text.length > 0;
  if (!hasContent) ui.sheet = false;
  const open = !!ui.sheet && narrow.matches && hasContent;
  panelEl.classList.toggle('open', open);
  if (!open) panelEl.classList.remove('open');
  panelEl.classList.toggle('empty', !hasContent);
  tabsEl.setAttribute('aria-expanded', open ? 'true' : 'false');
}
function openSheet(){
  if (!narrow.matches) return;
  clearTimeout(sheetCloseTimer);
  panelEl.classList.remove('nofx');
  panelEl.classList.remove('dragging');
  panelEl.style.transform = '';
  ui.sheet = true;
}
/* A sheet closes on the X, on a drag down of the grip, or on a tap on empty map.
   The slide-down runs first; the height then collapses without a transition. */
let sheetCloseTimer = 0, panelDrag = null, gripJustDragged = false;
function closeSheet(animate){
  clearTimeout(sheetCloseTimer);
  panelDrag = null;
  panelEl.classList.remove('dragging');
  if (!ui.sheet){ panelEl.style.transform = ''; syncPanel(); return; }
  if (!animate){
    ui.sheet = false; panelEl.style.transform = ''; syncPanel(); return;
  }
  panelEl.style.transform = 'translateY(100%)';
  sheetCloseTimer = setTimeout(()=>{
    ui.sheet = false;
    panelEl.classList.add('nofx');
    panelEl.style.transform = '';
    syncPanel();
    requestAnimationFrame(()=> panelEl.classList.remove('nofx'));
  }, 220);
}
const gripEl = document.getElementById('grip');
if (gripEl){
  const dragMove = e => {
    if (!panelDrag) return;
    const dy = Math.max(0, e.clientY - panelDrag.y);
    panelDrag.dy = dy;
    panelDrag.v = dy - (panelDrag.last || 0);
    panelDrag.last = dy;
    panelEl.style.transform = 'translateY(' + dy + 'px)';
  };
  const dragEnd = () => {
    if (!panelDrag) return;
    const d = panelDrag;
    panelDrag = null;
    gripEl.removeEventListener('pointermove', dragMove);
    gripEl.removeEventListener('pointerup', dragEnd);
    gripEl.removeEventListener('pointercancel', dragEnd);
    if (d.dy > 80 || (d.dy > 30 && d.v > 4)){ gripJustDragged = true; closeSheet(true); return; }
    if (d.dy > 6) gripJustDragged = true;
    panelEl.classList.remove('dragging');
    panelEl.style.transform = '';
  };
  gripEl.addEventListener('pointerdown', e => {
    if (!panelEl.classList.contains('open')) return;
    e.preventDefault();
    try { gripEl.setPointerCapture(e.pointerId); } catch(err){}
    panelDrag = {y:e.clientY, dy:0, v:0, last:0};
    panelEl.classList.add('dragging');
    gripEl.addEventListener('pointermove', dragMove);
    gripEl.addEventListener('pointerup', dragEnd);
    gripEl.addEventListener('pointercancel', dragEnd);
  });
}
function panelSelfTest(){
  try {
    let bad = false;
    for (const el of document.querySelectorAll('*')){
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) continue;
      const bg = cs.backgroundColor;
      const isPanelBg = bg === 'rgb(13, 26, 32)' || bg === 'rgb(16, 26, 32)' || bg === 'rgb(20, 33, 42)';
      if (!isPanelBg) continue;
      if (!((el.textContent || '').trim())){ bad = true; console.error('empty panel surface:', el); }
    }
    console.assert(!bad, 'empty panel surface found');
  } catch (e) {}
}
narrow.addEventListener('change', ()=>{ if (!narrow.matches) ui.sheet = false; syncPanel(); });
const speedEl = document.getElementById('speed');

tabsEl.innerHTML = TABS.map(([k,l]) =>
  `<button data-act="tab:${k}" aria-label="${l}">${ICON[k]}<span>${l}</span></button>`).join('');
speedEl.innerHTML = SPEEDS.map(s =>
  `<button data-act="speed:${s.k}" aria-label="${s.k === 'pause' ? 'Pause' : 'Speed ' + s.l}">${s.k === 'pause' ? PAUSE_ICON : s.l}</button>`).join('');

function syncChrome(){
  for (const b of tabsEl.children) b.classList.toggle('on', b.dataset.act === 'tab:'+ui.tab);
  for (const b of speedEl.children){
    const k = b.dataset.act.slice(6);
    const on = k === 'pause' ? ui.paused : (!ui.paused && String(ui.speed) === k);
    b.classList.toggle('on', on);
  }
}

/* Art data URIs live once in ART. The markup only names the model, so a
   catalogue of twenty cards never re-parses the base64 of the artwork. */
function hydrateArt(){
  for (const canvas of sheet.querySelectorAll('canvas[data-art]')){
    paintArtCanvas(canvas);
  }
}

function render(){
  staticDirty = true;
  syncChrome();
  const keep = sheet.scrollTop;
  const view = {network:viewNetwork, fleet:viewFleet, routes:viewRoutes, charter:viewCharter, finance:viewFinance, company:viewCompany, rivals:viewRivals, plane:viewPlane}[ui.tab];
  sheet.innerHTML = view();
  hydrateArt();
  if (!((sheet.textContent || '').trim())) ui.sheet = false;
  syncPanel();
  sheet.scrollTop = keep;
  scatterLive();
  updateHeader();
  if (ui.tab === 'finance') drawChart();
  const hintEl = document.getElementById('hint');
  if (hintEl){
    const hasHintText = !!(hintEl.textContent || '').trim();
    const gone = !!G.hintDone || G.routes.length > 0;
    hintEl.classList.toggle('hide', gone || !!ui.build || ui.sel !== null || !hasHintText);
    hintEl.classList.toggle('empty', gone || !hasHintText);
  }
  panelSelfTest();
  econSelfTest();
  if (typeof window.syncInstallBtn === 'function') window.syncInstallBtn();
}

function viewNetwork(){
  if (ui.build) return ui.build.b == null ? buildOriginCard() : buildCard();
  if (ui.sel !== null) return airportCard(ui.sel);
  const n = network();
  const hubs = BUSIEST.map(i => {
    const a = AP[i];
    return `<div class="idea" data-act="fly:${i}">
      <span class="c">${a.iata}</span>
      <span class="g"><div>${esc(a.city || a.name)}</div><span>${esc(CC[a.cc]||a.cc)} · ${paxFmt(a.pax)} passengers a year</span></span>
      <span class="go">Fly there</span>
    </div>`;
  }).join('');
  return `
    <h2>Network overview</h2>
    <p class="small mut">Tap an airport on the map to inspect it, then a second one to plan a route.</p>
    <div class="kpis" style="margin-top:12px">
      <div class="kpi"><span class="l">Routes</span><b>${G.routes.length}</b></div>
      <div class="kpi"><span class="l">Aircraft</span><b>${G.planes.length}</b></div>
      <div class="kpi"><span class="l">Passengers / day</span><b id="n-pax">${num(n.pax)}</b></div>
      <div class="kpi"><span class="l">Profit / day</span><b id="n-profit" class="${n.profit>=0?'pos':'neg'}">${money(n.profit)}</b></div>
    </div>
    <h3>Busiest hubs <span class="tag">ACI 2025</span></h3>
    ${hubs}
    <p class="tiny mut" style="margin-top:14px">Airport data: OurAirports. Passenger totals: ACI 2025 top 50, runway-based estimates elsewhere.</p>`;
}

function buildOriginCard(){
  const a = AP[ui.build.a];
  const ideas = suggestions(ui.build.a);
  return `
    <div class="air-head">
      <div class="code-badge">${a.iata}</div>
      <div style="flex:1;min-width:0"><h2>${esc(a.city || a.name)}</h2><div class="meta">${esc(a.name)}, ${esc(CC[a.cc]||a.cc)}</div></div>
    </div>
    <div class="pills"><span class="pill">${paxFmt(a.pax)} passengers a year</span><span class="pill">${num(a.rwy)} ft longest runway</span><span class="pill ${tier(a.pax)[1]}">${tier(a.pax)[0]}</span></div>
    <div class="card" style="margin-top:14px;border-color:var(--amber-dim)">
      <div class="route-line">${a.iata}<span class="dash"></span><span style="color:var(--amber)">destination?</span></div>
      <p class="small mut" style="margin:9px 0 0">Tap a destination on the map, or pick one of the best unserved markets below.</p>
    </div>
    ${ideas.length ? `<h3>Best unserved markets</h3>` + ideas.map(s => `
      <div class="idea" data-act="dest:${s.i}">
        <span class="c">${AP[s.i].iata}</span>
        <span class="g"><div>${esc(AP[s.i].city || AP[s.i].name)}</div><span>${num(s.km)} km · ${paxFmt(AP[s.i].pax)} passengers</span></span>
        <span class="go">Select</span>
      </div>`).join('') : ''}
    <button class="ghost" style="margin-top:12px" data-act="cancel">Cancel</button>`;
}

const buildNums = (e, t) => ({
  pax: num(e.pax),
  lf: Math.round(e.lf*100)+'%',
  profit: money(e.profit),
  rev: money(e.rev),
  cost: money(e.cost),
  fare: money(e.fare),
  legs: e.legs.toFixed(1),
  market: paxFmt(e.gate),
  payback: e.profit > 0 ? Math.max(1, Math.round(t.price/e.profit))+' days' : null
});

function buildCard(){
  const b = ui.build, A = AP[b.a], B = AP[b.b];
  const km = distKm(A,B);
  const free = G.planes.filter(p => !p.route && !tripOf(p.id) && !T[p.t].private);
  // keep the plan usable: drop a stale pick and take the first aircraft that fits
  if (b.pid && (!planeOf(b.pid) || planeOf(b.pid).route || T[planeOf(b.pid).t].range < km)) b.pid = null;
  if (!b.pid){ const pick = free.find(p => T[p.t].range >= km); if (pick) b.pid = pick.id; }
  const plan = b.pid ? planeOf(b.pid) : null;
  const t = plan ? T[plan.t] : null;
  let e = plan ? routeEcon(b.a, b.b, plan.t, b.price) : null;
  const v = e ? buildNums(e, t) : null;
  const canFly = canStartRouteAt(b.a);
  const gateLine = isHomeAirport(b.a)
    ? '<p class="tiny" style="color:var(--go);margin:0 0 10px">Included — your home airport</p>'
    : (!canFly ? '<p class="tiny" style="color:var(--amber);margin:0 0 10px">Buy this airport first</p>' : '');

  const planesHtml = free.length ? free.map(p => {
    const tt = T[p.t], ok = tt.range >= km;
    return `<div class="card click ${b.pid===p.id?'on':''}" ${ok?`data-act="pickplane:${p.id}"`:''} style="${ok?'':'opacity:.45'}">
      <div class="top"><div class="plane-ic">${ICON.fleet}</div>
        <div style="flex:1;min-width:0"><div class="title">${tt.model} <span class="mut tiny">#${p.id}</span></div>
        <div class="tiny mut">${tt.seats} seats · ${num(tt.range)} km range${ok?'':' · out of range'}</div></div>
        ${b.pid===p.id?'<span class="badge w">Selected</span>':''}
      </div></div>`;
  }).join('') : `<div class="empty">No scheduled aircraft is free<br>
    <button class="ghost" style="width:100%;margin-top:10px" data-act="tab:fleet">Order an aircraft</button></div>`;

  return `
    <div class="route-line" style="font-size:15px">${A.iata}<span class="dash"></span>${B.iata}</div>
    <p class="small mut" style="margin:6px 0 12px">${esc(A.city||'')} – ${esc(B.city||'')} · ${num(km)} km</p>
    ${gateLine}
    <h3 style="margin-top:0">Aircraft <span class="tag">${free.length} idle</span></h3>
    ${planesHtml}
    ${plan ? `
    <h3>Ticket price <span class="tag" id="b-priceTag">${Math.round(b.price*100)}% of base</span></h3>
    <input type="range" min="0.5" max="2" step="0.05" value="${b.price}" data-buildprice aria-label="Ticket price">
    <div class="metrics">
      <div><span class="l">Passengers / day</span><b id="b-pax">${v.pax}</b></div>
      <div><span class="l">Load factor</span><b id="b-lf">${v.lf}</b></div>
      <div><span class="l">Profit / day</span><b id="b-profit" class="${e.profit>=0?'pos':'neg'}">${v.profit}</b></div>
    </div>
    <div class="lfbar"><i id="b-lfbar" style="width:${Math.round(e.lf*100)}%"></i></div>
    <div class="fld"><span>Revenue / day</span><b id="b-rev">${v.rev}</b></div>
    <div class="fld"><span>Operating cost / day</span><b id="b-cost">${v.cost}</b></div>
    <div class="fld"><span>Fare per passenger</span><b id="b-fare">${v.fare}</b></div>
    <div class="fld"><span>Rotations / day</span><b id="b-legs">${v.legs}</b></div>
    <div class="fld"><span>Market demand</span><b id="b-market">${v.market} pax/day</b></div>
          <p class="tiny" id="b-capped" style="color:var(--amber);margin:9px 0 0;display:${e.demandCapped?'block':'none'}">Demand is the limit here, not the aircraft: a bigger plane would fly the same passengers for more money.</p>
          <p class="tiny" id="b-soldout" style="color:var(--go);margin:9px 0 0;display:${e.soldOut?'block':'none'}">Sold out. You fill every seat you can schedule on this market — a bigger aircraft would earn more.</p>
    <p class="tiny mut" id="b-payback" style="margin:7px 0 0">${v.payback ? 'Pays for itself in about '+v.payback+'.' : 'This aircraft would lose money here.'}</p>
    ${canFly ? '<button class="primary" style="margin-top:14px" data-act="openroute">Open route</button>' : ''}` : ''}
    <div class="btnrow"><button class="ghost" data-act="cancel">Cancel</button></div>`;
}

function paintBuild(){
  const b = ui.build;
  if (!b || !b.pid || b.b == null) return;
  const p = planeOf(b.pid);
  if (!p) return;
  const t = T[p.t];
  const e = routeEcon(b.a, b.b, p.t, b.price);
  const v = buildNums(e, t);
  const put = (id, text) => { const n = document.getElementById(id); if (n) n.textContent = text; };
  put('b-pax', v.pax); put('b-lf', v.lf); put('b-rev', v.rev); put('b-cost', v.cost);
  put('b-fare', v.fare); put('b-legs', v.legs); put('b-market', v.market+' pax/day');
  put('b-priceTag', Math.round(b.price*100)+'% of base');
  const pr = document.getElementById('b-profit');
  if (pr){ pr.textContent = v.profit; pr.className = e.profit >= 0 ? 'pos' : 'neg'; }
  const bar = document.getElementById('b-lfbar');
  if (bar) bar.style.width = Math.round(e.lf*100)+'%';
  const capped = document.getElementById('b-capped');
  if (capped) capped.style.display = e.demandCapped ? 'block' : 'none';
  const sold = document.getElementById('b-soldout');
  if (sold) sold.style.display = e.soldOut ? 'block' : 'none';
  const pb = document.getElementById('b-payback');
  if (pb) pb.textContent = v.payback ? 'Pays for itself in about '+v.payback+'.' : 'This aircraft would lose money here.';
}

function airportCard(i){
  const a = AP[i];
  const rs = G.routes.filter(r => r.a === i || r.b === i);
  const ideas = suggestions(i);
  return `
    <div class="air-head">
      <div class="code-badge">${a.iata}</div>
      <div style="flex:1;min-width:0">
        <h2>${esc(a.city || a.name)}</h2>
        <div class="meta">${esc(a.name)} · ${esc(CC[a.cc]||a.cc)}</div>
      </div>
      <button class="ghost mini icon-btn" data-act="deselect" aria-label="Close airport">${X_ICON}</button>
    </div>
    <div class="pills">
      <span class="pill ${a.pax>=2e7?'gold':''}">${paxFmt(a.pax)} pax/yr<em>${a.est?'est.':'ACI 2025'}</em></span>
      <span class="pill">${num(a.rwy)} ft runway</span>
      <span class="pill ${tier(a.pax)[1]}">${tier(a.pax)[0]}</span>
    </div>
    <div class="btnrow" style="margin-top:12px">
      <button class="primary" data-act="plan">Plan a route from ${a.iata}</button>
    </div>
    <h3>Routes here <span class="tag">${rs.length}</span></h3>
    ${rs.length ? rs.map(r => {
      const e = econRoute(r), o = AP[r.a===i ? r.b : r.a], p = planeOf(r.pid);
      return `<div class="idea" data-act="goroute:${r.id}">
        <span class="c">${o.iata}</span>
        <span class="g"><div>${esc(o.city||o.name)}</div><span>${p?T[p.t].model:'—'} · ${Math.round(e.lf*100)}% full</span></span>
        <span class="go" style="color:${e.profit>=0?'var(--go)':'var(--stop)'}">${money(e.profit)}/day</span>
      </div>`;
    }).join('') : `<div class="empty">No routes from this airport yet.</div>`}
    <h3>Best unserved markets</h3>
    ${ideas.length ? ideas.map(s => `
      <div class="idea" data-act="dest:${s.i}">
        <span class="c">${AP[s.i].iata}</span>
        <span class="g"><div>${esc(AP[s.i].city || AP[s.i].name)}</div><span>${num(s.km)} km · ${paxFmt(AP[s.i].pax)} passengers</span></span>
        <span class="go">Plan</span>
      </div>`).join('') : `<div class="empty">Every nearby market is already served.</div>`}`;
}

function suggestions(i){
  const A = AP[i], out = [];
  for (let j=0;j<N;j++){
    if (j === i) continue;
    const B = AP[j];
    if (G.routes.some(r => pairKey(r.a,r.b) === pairKey(i,j))) continue;
    const km = distKm(A,B);
    if (km < 250) continue;
    out.push({i:j, km, score:Math.sqrt(A.pax*B.pax)/(1+km/9000)*(B.cc===A.cc ? 1.15 : 1)});
  }
  out.sort((x,y)=>y.score-x.score);
  return out.slice(0,4);
}

function dailyOfferCard(){
  ensureDailyOffer();
  const o = G.dailyOffer;
  if (!o) return '';
  const A = AP[o.a], B = AP[o.b];
  const accepted = !!o.accepted || !!G.activeOffer;
  const pinned = G.activeOffer && pairKey(G.activeOffer.a, G.activeOffer.b) === pairKey(o.a, o.b);
  return `<h3>Daily charter offer</h3>
    <div class="card">
      <div class="top" style="align-items:flex-start">
        <div style="flex:1;min-width:0">
          <div class="title">Carry ${num(o.pax)} passengers</div>
          <div class="route-line" style="margin-top:4px;font-size:12.5px">${A.iata}<span class="dash"></span>${B.iata}</div>
          <div class="tiny mut" style="margin-top:2px">Expires day ${o.deadline}</div>
        </div>
        <div style="text-align:right;flex:none;margin-left:8px">
          <div class="title" style="color:var(--go)">${money(o.fee)}</div>
          <div class="tiny mut">${num(o.pax)} pax</div>
        </div>
      </div>
      <div class="btnrow">
        <button class="primary" data-act="acceptdaily" ${accepted?'disabled':''}>${accepted ? (pinned ? 'Pinned' : 'Accepted') : 'Accept offer'}</button>
      </div>
    </div>`;
}

function viewCharter(){
  ensureDailyOffer();
  const jets = charterJets();
  if (!jets.length){
    return `<h2>Private charter</h2>
      <p class="small mut">Novair cabins work a private charter market: clients request a flight, you accept or decline, and the aircraft is yours until it lands.</p>
      ${dailyOfferCard()}
      <div class="empty" style="padding:34px 10px">No private cabin in the fleet<br>
        <span class="tiny">Order a Novair aircraft and requests start arriving the same day.</span>
        <button class="ghost" style="width:100%;margin-top:12px" data-act="tab:fleet">Order an aircraft</button></div>`;
  }
  const st = charterStats();
  const flying = G.trips.length;
  const ranked = G.charters.map(c => {
    const jet = bestJetFor(c);
    const t = jet ? T[jet.t] : null;
    const days = c.days || tripDays(c.km);
    const cost = t ? charterCost(c.km, t, days) : 0;
    return {c, jet, t, days, cost, net: t ? (c.fee - cost)/days : -1};
  }).sort((x,y) => (y.net - x.net) || (y.c.fee - x.c.fee));
  const offers = ranked.length ? ranked.map(({c, jet, t, days, net}) => {
    const A = AP[c.a], B = AP[c.b];
    return `<div class="card">
      <div class="top" style="align-items:flex-start">
        <div style="flex:1;min-width:0">
          <div class="title">${esc(c.client)}</div>
          <div class="route-line" style="margin-top:4px;font-size:12.5px">${A.iata}<span class="dash"></span>${B.iata}</div>
          <div class="tiny mut" style="margin-top:2px">${num(c.km)} km · ${c.pax} passengers · ${days} day${days>1?'s':''}</div>
          <div class="tiny mut" style="margin-top:2px">${c.exp-G.day <= 1 ? 'expires today' : 'expires in '+(c.exp-G.day)+'d'}</div>
          ${c.rival != null && c.takenBy == null ? `<div class="tiny mut" style="margin-top:2px"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${RIVAL_COLORS[c.rival % RIVAL_COLORS.length]};margin-right:5px;vertical-align:middle"></span>${esc(COMPETITORS[c.rival].name)} is bidding · taken in ${Math.max(0, (c.rivalDay||c.exp)-G.day)}d</div>` : ''}
          ${c.takenBy != null ? `<div class="tiny mut" style="margin-top:2px"><span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${RIVAL_COLORS[c.takenBy % RIVAL_COLORS.length]};margin-right:5px;vertical-align:middle"></span>Taken by ${esc(COMPETITORS[c.takenBy].name)}</div>` : ''}
          ${t ? '' : `<div class="tiny" style="color:var(--amber);margin-top:3px">Needs ${c.pax}+ seats and ${num(c.km)} km range</div>`}
        </div>
        <div style="text-align:right;flex:none;margin-left:8px">
          <div class="title" style="color:var(--go)">${money(c.fee)}</div>
          <div class="tiny mut">${t ? money(net)+'/day' : 'no cabin fits'}</div>
          ${t ? `<div class="tiny mut">${t.model}</div>` : ''}
        </div>
      </div>
      ${c.takenBy == null ? `<div class="btnrow">
        <button class="ghost" data-act="rejectc:${c.id}">Decline</button>
        <button class="primary" data-act="acceptc:${c.id}" ${t?'':'disabled'}>${t ? 'Accept · '+days+'d · '+money(c.fee) : 'Needs a bigger cabin'}</button>
      </div>` : ''}
    </div>`;
  }).join('') : `<div class="empty" style="padding:16px 8px">No open requests. Clients call through the day.</div>`;

  const trips = G.trips.map(tr => {
    const p = planeOf(tr.pid), t = p ? T[p.t] : null;
    const days = tr.days || 1;
    const pct = Math.round(100*(1 - tr.left/days));
    const left = Math.ceil(tr.left);
    return `<div class="card">
      <div class="top">
        <div class="plane-ic">${ICON.charter}</div>
        <div style="flex:1;min-width:0">
          <div class="title">${t ? t.model : 'Cabin'} <span class="mut tiny">#${tr.pid}</span></div>
          <div class="tiny mut">${AP[tr.a].iata} → ${AP[tr.b].iata} · ${tr.pax} passengers · ${left} of ${days} day${days>1?'s':''} to run</div>
        </div>
        <div style="text-align:right;flex:none;margin-left:8px">
          <div class="title" style="color:var(--go)">${money(tr.fee)}</div>
          <div class="tiny mut">${money((tr.fee-tr.cost)/days)}/day</div>
        </div>
      </div>
      <div class="lfbar" style="margin-top:9px"><i style="width:${pct}%"></i></div>
    </div>`;
  }).join('');

  const rows = jets.map(p => {
    const t = T[p.t], tr = tripOf(p.id);
    return `<div class="idea">
      <span class="c">${t.model.split(' ')[0]}</span>
      <span class="g"><div>${t.model} #${p.id}</div><span>${t.seats} seats · ${num(t.range)} km</span></span>
      <span class="go">${tr ? AP[tr.a].iata+' → '+AP[tr.b].iata : 'Idle'}</span>
    </div>`;
  }).join('');

  return `<h2>Private charter</h2>
    <p class="small mut">${jets.length} cabin${jets.length>1?'s':''} · ${flying} flying · ${jets.length-flying} idle · ${money(st.profit)}/day</p>
    ${dailyOfferCard()}
    <h3>Requests <span class="tag">${G.charters.length} open</span></h3>${offers}
    ${trips ? `<h3>In the air</h3>${trips}` : ''}
    <h3>Cabins</h3>${rows}
    <p class="tiny mut" style="margin-top:12px">Clients pay for each day the cabin is away; fuel, handling and maintenance come out of the fee. Distance sets the days, and cabin size and range decide which requests you can take.</p>`;
}

function viewFleet(){
  const order = MAN.map(m => {
    const rows = T.map((t,ti) => ({t,ti})).filter(x => x.t.man === m.key).map(({t,ti}) => {
      const afford = G.money >= t.price;
      return `<div class="card ac">
        ${artBlock(t)}
        <div class="top">
          ${ART[t.key] ? '' : `<div class="plane-ic">${ICON.fleet}</div>`}
          <div style="flex:1;min-width:0">
            <div class="title">${t.model}</div>
            <div class="tiny mut">${t.private ? 'Private cabin · ' : ''}${t.seats} seats · ${num(t.range)} km</div>
            <div class="tiny mut">${money(t.fixed)}/day fixed · fares ×${t.prem.toFixed(2)}</div>
          </div>
          <button class="primary mini" style="width:auto" ${afford?'':'disabled'} data-act="buy:${ti}">${money(t.price)}</button>
        </div>
      </div>`;
    }).join('');
    return `<h3 class="man-h">${m.name}<span class="tag">${m.tag}</span></h3>${rows}`;
  }).join('');

  const fleet = G.planes.length ? G.planes.map(p => {
    const t = T[p.t], r = routeForPlane(p.id), tr = tripOf(p.id);
    const e = r ? econRoute(r) : null;
    const badge = r ? '<span class="badge g" style="margin-left:4px">In service</span>'
      : tr ? '<span class="badge g" style="margin-left:4px">Charter</span>'
      : '<span class="badge w" style="margin-left:4px">Idle</span>';
    const sub = r
      ? `${AP[r.a].iata} ↔ ${AP[r.b].iata}\u00a0·\u00a0${num(e.pax)} passengers a day\u00a0·\u00a0${money(e.profit)}/day`
      : tr
        ? `${AP[tr.a].iata} → ${AP[tr.b].iata}\u00a0·\u00a0${tr.pax} passengers\u00a0·\u00a0${Math.ceil(tr.left)} of ${tr.days||1} day${(tr.days||1)>1?'s':''} left\u00a0·\u00a0${money((tr.fee-tr.cost)/(tr.days||1))}/day`
        : `${t.seats} seats · ${num(t.range)} km range${t.private ? ' · private cabin' : ''}`;
    return `<div class="card">
      ${artBlock(t, 'own')}
      <div class="top">
        ${ART[t.key] ? '' : `<div class="plane-ic">${t.private ? ICON.charter : ICON.fleet}</div>`}
        <div style="flex:1;min-width:0">
          <div class="title">${t.model} <span class="mut tiny">#${p.id}</span>${badge}</div>
          <div class="tiny mut">${sub}</div>
        </div>
        <button class="ghost mini danger" data-act="sell:${p.id}">Sell ${money(t.price*0.6)}</button>
      </div>
    </div>`;
  }).join('') : `<div class="empty">No aircraft yet.</div>`;

  return `<h2>Fleet</h2>
    <p class="small mut">${G.planes.length} aircraft · ${G.routes.length} in service. Idle aircraft cost nothing</p>
    <h3>Your aircraft</h3>${fleet}
    <h3>Order new aircraft</h3>${order}
    <p class="tiny mut">Aircraft are delivered immediately. Selling returns 60% of list price and closes its route.
    Novair jets fly a private cabin: a few seats sold at premium charter fares rather than a scheduled cabin.</p>`;
}

function viewRoutes(){
  if (!G.routes.length){
    return `<h2>Routes</h2><div class="empty" style="padding:44px 10px">
      No routes yet.<br><span class="tiny">Tap two airports on the map to open your first route.</span>
    </div>`;
  }
  const rows = G.routes.map(r => {
    const A = AP[r.a], B = AP[r.b], p = planeOf(r.pid), e = econRoute(r);
    return `<div class="card" data-route="${r.id}">
      <div class="top" style="align-items:flex-start">
        <div style="flex:1;min-width:0">
          <div class="route-line"><span data-r="${r.id}" data-f="codes">${A.iata} ↔ ${B.iata}</span></div>
          <div class="tiny mut" style="margin-top:2px">${esc(A.city||'')} – ${esc(B.city||'')}\u00a0·\u00a0${p?T[p.t].model+' #'+p.id:'—'}\u00a0·\u00a0${num(e.km)} km</div>
        </div>
        <button class="ghost mini icon-btn danger" data-act="delroute:${r.id}" aria-label="Close route ${A.iata} to ${B.iata}">${X_ICON}</button>
      </div>
      <div class="metrics">
        <div><span class="l">Passengers / day</span><b data-r="${r.id}" data-f="pax">${num(e.pax)}</b></div>
        <div><span class="l">Load factor</span><b data-r="${r.id}" data-f="lf">${Math.round(e.lf*100)}%</b></div>
        <div><span class="l">Profit / day</span><b data-r="${r.id}" data-f="profit" class="${e.profit>=0?'pos':'neg'}">${money(e.profit)}</b></div>
      </div>
      <div class="fld" style="margin-top:9px"><span>Ticket price</span><b data-r="${r.id}" data-f="price">${Math.round(r.price*100)}%</b></div>
      <input type="range" min="0.5" max="2" step="0.05" value="${r.price}" data-routeprice="${r.id}" aria-label="Ticket price on ${A.iata} to ${B.iata}">
    </div>`;
  }).join('');
  const n = scheduledNetwork();
  return `<h2>Routes</h2>
    <p class="small mut">${G.routes.length} route${G.routes.length>1?'s':''}\u00a0·\u00a0${num(n.pax)} passengers a day\u00a0·\u00a0<span style="color:${n.profit>=0?'var(--go)':'var(--stop)'}">${money(n.profit)}/day</span></p>
    ${rows}`;
}

function viewFinance(){
  const n = network();
  const interest = G.loan*LOAN_RATE/365;
  const room = Math.max(0, LOAN_MAX - G.loan);
  return `<h2>Finance</h2>
    <p class="small mut">Cash ${money(G.money)} · day ${G.day}</p>
    <div class="kpis" style="margin-top:10px">
      <div class="kpi"><span class="l">Revenue / day</span><b id="f-rev">${money(n.rev)}</b></div>
      <div class="kpi"><span class="l">Costs / day</span><b id="f-cost">${money(n.cost)}</b></div>
      <div class="kpi"><span class="l">Profit / day</span><b id="f-profit" class="${n.profit>=0?'pos':'neg'}">${money(n.profit)}</b></div>
      <div class="kpi"><span class="l">Passengers / day</span><b id="f-pax">${num(n.pax)}</b></div>
    </div>
    <h3>Last 60 days</h3>
    <div id="chartWrap">
      <div class="chartleg"><span><i style="background:var(--amber)"></i>Profit</span><span><i style="background:var(--dim)"></i>Revenue</span></div>
      <canvas id="chart" aria-label="Daily profit and revenue for the last 60 days"></canvas>
    </div>
    <h3>Bank</h3>
    <div class="card">
      <div class="spread"><div class="title">Outstanding loan</div><b>${money(G.loan)}</b></div>
      <div class="fld"><span>Interest rate</span><b>${(LOAN_RATE*100).toFixed(1)}% a year</b></div>
      <div class="fld"><span>Interest / day</span><b>${money(interest)}</b></div>
      <div class="fld"><span>Credit available</span><b>${money(room)}</b></div>
      <div class="btnrow">
        <button class="ghost" ${room>=1e6?'':'disabled'} data-act="borrow:10000000">Borrow $10M</button>
        <button class="ghost" ${G.loan>0 && G.money>0?'':'disabled'} data-act="repay">Repay</button>
      </div>
    </div>
    <h3>Danger zone</h3>
    <button class="ghost danger" style="width:100%" data-act="reset">${ui.confirmReset?'Tap again to erase your airline':'Start a new airline'}</button>`;
}

/* ---------------- company: valuation, rank, objectives ----------------
   Read-only progress: every figure is derived from state the game already
   keeps. Milestones pay nothing and cost nothing, and no new save field is
   written, so the economy and the save format stay exactly as they were. */
const VALUATION_DAYS = 90;          // days of current profit capitalised into the valuation

function valuation(n){
  n = n || network();
  const fleet = G.planes.reduce((s, p) => s + (T[p.t] ? T[p.t].price * 0.6 : 0), 0);
  const earnings = Math.max(0, n.profit) * VALUATION_DAYS;
  return {cash: G.money, fleet, earnings, debt: G.loan, profit: n.profit,
    total: G.money + fleet + earnings - G.loan};
}

const RANKS = [
  {key:'Regional', note:'A point-to-point operator with a handful of city pairs.'},
  {key:'National', note:'A carrier the whole country recognises.'},
  {key:'Global',   note:'An intercontinental network airline.'},
  {key:'Continental', note:'A carrier whose network spans a whole continent.'},
  {key:'Intercontinental', note:'A network that links continents every day.'},
  {key:'Empire', note:'An airline empire with a worldwide network.'}
];

function companyFacts(){
  const n = network();
  const v = valuation(n);
  const mans = new Set();
  let a400 = 0;
  for (const p of G.planes){
    const t = T[p.t];
    if (!t) continue;
    mans.add(t.man);
    if (t.key === 'A400') a400++;
  }
  const hubs = new Set();
  let longHaul = 0;
  for (const r of G.routes){
    for (const i of [r.a, r.b]) if (AP[i].pax >= 2e7) hubs.add(i);
    if (distKm(AP[r.a], AP[r.b]) >= 8000) longHaul++;
  }
  return {n, v, makers: mans.size, a400, hubs: hubs.size, longHaul};
}

/* every rank above Regional needs all of its requirements, in any order */
const RANK_REQS = [
  [],
  [
    {label:'Company valuation', need:40e6,  fmt:money, have:f=>f.v.total},
    {label:'Routes in service', need:5,     fmt:num,   have:f=>G.routes.length},
    {label:'Manufacturers flown', need:2,   fmt:num,   have:f=>f.makers}
  ],
  [
    {label:'Company valuation', need:150e6, fmt:money, have:f=>f.v.total},
    {label:'Routes in service', need:20,    fmt:num,   have:f=>G.routes.length},
    {label:'Manufacturers flown', need:3,   fmt:num,   have:f=>f.makers},
    {label:'Profit / day', need:500e3,      fmt:money, have:f=>network().profit}
  ],
  [
    {label:'Routes', need:25, fmt:num, have:f=>G.routes.length},
    {label:'Passengers/day', need:100000, fmt:num, have:f=>network().pax},
    {label:'Cash', need:20e6, fmt:money, have:f=>G.money}
  ],
  [
    {label:'Routes', need:60, fmt:num, have:f=>G.routes.length},
    {label:'Passengers/day', need:350000, fmt:num, have:f=>network().pax},
    {label:'Cash', need:75e6, fmt:money, have:f=>G.money}
  ],
  [
    {label:'Routes', need:120, fmt:num, have:f=>G.routes.length},
    {label:'Passengers/day', need:1000000, fmt:num, have:f=>network().pax},
    {label:'Cash', need:250e6, fmt:money, have:f=>G.money}
  ]
];

const OBJECTIVES = [
  {id:'fleet2',  group:'Fleet',   title:'Second aircraft',        detail:'Two airframes on the books.',                       need:2,  have:f=>G.planes.length},
  {id:'fleet5',  group:'Fleet',   title:'Fleet of five',          detail:'Five aircraft flying your colours.',                 need:5,  have:f=>G.planes.length},
  {id:'fleet12', group:'Fleet',   title:'Fleet of twelve',        detail:'A fleet big enough to cover a continent.',            need:12, have:f=>G.planes.length},
  {id:'makers4', group:'Fleet',   title:'All four manufacturers', detail:'Vantex, Aeron, Stratos and Novair under one roof.',   need:4,  have:f=>f.makers},
  {id:'a400',    group:'Fleet',   title:'Flagship',               detail:'Add an A400 Aurelia to the fleet.',                   need:1,  have:f=>f.a400},
  {id:'route1',  group:'Network', title:'First route',            detail:'Open a city pair and put an aircraft on it.',         need:1,  have:f=>G.routes.length},
  {id:'route5',  group:'Network', title:'Five routes',            detail:'A network rather than a single line.',                need:5,  have:f=>G.routes.length},
  {id:'route12', group:'Network', title:'Twelve routes',          detail:'Enough city pairs to fill a timetable.',              need:12, have:f=>G.routes.length},
  {id:'route25', group:'Network', title:'Twenty-five routes',     detail:'A trunk network across several regions.',             need:25, have:f=>G.routes.length},
  {id:'mega',    group:'Network', title:'Mega hub',               detail:'Serve an airport handling 20M+ passengers a year.',   need:1,  have:f=>f.hubs},
  {id:'long',    group:'Network', title:'Long haul',              detail:'Fly a sector of 8,000 km or more.',                   need:1,  have:f=>f.longHaul},
  {id:'pax',     group:'Operations', title:'100,000 passengers a day', detail:'Daily passengers across the whole network.',     need:1e5,  have:f=>f.n.pax},
  {id:'profit',  group:'Operations', title:'$250,000 profit a day',    detail:'After interest, across every route.',            need:250e3, fmt:money, have:f=>f.n.profit},
  {id:'cash',    group:'Operations', title:'$50M in cash',             detail:'A war chest built from operations.',             need:50e6,  fmt:money, have:f=>G.money},
  {id:'day100',  group:'Legacy',     title:'Day 100',                  detail:'One hundred days in the air.',                   need:100,  have:f=>G.day},
  {id:'day365',  group:'Legacy',     title:'Day 365',                  detail:'A full year of operations.',                     need:365,  have:f=>G.day}
];

function rankIndex(f){
  let r = 0;
  for (let i = 1; i < RANKS.length; i++) if (RANK_REQS[i].every(q => q.have(f) >= q.need)) r = i;
  return r;
}

function objectives(f){
  return OBJECTIVES.map(o => {
    const have = o.have(f);
    return {id:o.id, group:o.group, title:o.title, detail:o.detail, need:o.need, have,
      done: have >= o.need, fmt:o.fmt || num};
  });
}

function competitorStats(c){
  const day = G.day || 1;
  const fleet = Math.min(c.cap, c.baseFleet + Math.floor((day - 1) * c.pace * 0.08));
  const routes = Math.min(c.cap * 2, c.baseRoutes + Math.floor((day - 1) * c.pace * 0.12));
  const rep = Math.min(99, c.rep + Math.floor((day - 1) * c.pace * 0.03));
  const avgPrice = c.primary === 'STRATOS' ? 42e6 : c.primary === 'AERON' ? 26e6 : 18e6;
  const valuation = Math.round(c.cash + fleet * avgPrice * 0.6 + c.profit * 90);
  const financial = c.profit >= 1e6 ? 'Strong' : c.profit >= 0.6e6 ? 'Stable' : 'Growing';
  return {fleet, routes, rep, valuation, financial};
}
function viewPlane(){
  const pl = ui.plane;
  if (!pl || !pl.routeId){ ui.tab = 'network'; return viewNetwork(); }
  const r = routeOf(pl.routeId);
  if (!r){ ui.tab = 'network'; return viewNetwork(); }
  const A = AP[r.a], B = AP[r.b];
  const p = planeOf(r.pid);
  const t = p ? T[p.t] : null;
  const e = econRoute(r);
  const code = 'AE' + (1000 + (p ? p.id : 0));
  const hours = pl.hoursLeft || 1;
  return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">${logoLockup(G.airlineLogo, G.logoColor, 32, G.airlineName)}<h2 style="margin:0">Flight ${code}</h2></div>
    <div class="route-line" style="font-size:15px">${A.iata}<span class="dash"></span>${B.iata}</div>
    <p class="small mut" style="margin:6px 0 12px">${esc(A.city||'')} – ${esc(B.city||'')} · ${num(e.km)} km</p>
    <div class="fld"><span>Aircraft</span><b>${t ? t.model : '—'}</b></div>
    <div class="fld"><span>Load</span><b>${Math.round(e.lf*100)}%</b></div>
    <div class="fld"><span>Profit / day</span><b class="${e.profit>=0?'pos':'neg'}">${money(e.profit)}</b></div>
    <div class="fld"><span>Distance</span><b>${num(e.km)} km</b></div>
    <div class="fld"><span>Hours to land</span><b>${hours}</b></div>
    <div class="btnrow" style="margin-top:12px">
      <button class="primary" data-act="openrouteplane:${r.id}">Open route</button>
      <button class="ghost" data-act="closeplane">Close</button>
    </div>`;
}

function viewRivals(){
  const rows = COMPETITORS.map((c,ci) => ({c, ci, s: competitorStats(c)}))
    .sort((a,b) => b.s.valuation - a.s.valuation);
  const homeOf = r => AP[COMPETITOR_ROUTES[r.ci][0].a];
  const leaderboard = rows.map((r,i) => {
    const c = r.c, s = r.s, home = homeOf(r);
    const badgeCls = s.financial === 'Strong' ? 'g' : 'w';
    return `<div class="rival-row">
      <div class="rival-rank">${i+1}</div>
      <div class="rival-body">
        <div class="rival-head">
          <div class="rival-name">${esc(c.name)}</div>
          <div class="rival-val">${money(s.valuation)}</div>
        </div>
        <div class="tiny mut">${esc(c.model)}</div>
        <div class="rival-chips">
          <span class="chip">Home ${home.iata}</span>
          <span class="chip">Fleet ${s.fleet}</span>
          <span class="chip">Routes ${s.routes}</span>
          <span class="chip">Rep ${s.rep}</span>
          <span class="chip state">${s.financial}</span>
        </div>
      </div>
    </div>`;
  }).join('');
  const cards = rows.map(r => {
    const c = r.c, s = r.s, home = homeOf(r);
    const pref = Object.entries(c.pref).sort((a,b)=>b[1]-a[1]);
    const chips = pref.map(([k,v]) => `<span class="chip">${esc(k)} ${Math.round(v*100)}%</span>`).join('');
    const badgeCls = s.financial === 'Strong' ? 'g' : 'w';
    return `<div class="card">
      <div class="top" style="align-items:flex-start">
        <div style="flex:1;min-width:0">
          <div class="title">${esc(c.name)}</div>
          <div class="tiny mut">${esc(c.model)}</div>
        </div>
        <span class="badge ${badgeCls}" style="margin-left:8px;flex:none">${s.financial}</span>
      </div>
      <div class="fld" style="margin-top:9px"><span>Home airport</span><b>${home.iata} · ${esc(home.city||home.name)}</b></div>
      <div class="metrics" style="margin-top:10px;grid-template-columns:1fr 1fr">
        <div><span class="l">Fleet</span><b>${s.fleet}</b></div>
        <div><span class="l">Routes</span><b>${s.routes}</b></div>
        <div><span class="l">Reputation</span><b>${s.rep}</b></div>
        <div><span class="l">Valuation</span><b>${money(s.valuation)}</b></div>
      </div>
      <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:6px;align-items:center">
        <span class="tiny mut" style="margin-right:2px">Manufacturer preference</span>
        ${chips}
      </div>
      <div class="tiny mut" style="margin-top:6px">Preferred: ${c.primary}${c.secondary ? ' (secondary ' + c.secondary + ')' : ''}</div>
    </div>`;
  }).join('');
  return `<h2>Rivals</h2>
    <p class="small mut">Six independent AI airlines. They grow on their own airports and networks; they never take passengers from your routes</p>
    <h3>Global leaderboard</h3>
    <div class="rival-list">${leaderboard}</div>
    <h3>Competitor profiles</h3>
    ${cards}
    <p class="tiny mut" style="margin:12px 0 0">Novair private jets are reserved for charter operators; scheduled rivals do not fly them</p>`;
}
function goalsDoneCount(){
  let c = 0;
  if (G.goalsClaimed && G.goalsClaimed.continents) c++;
  if (G.goalsClaimed && G.goalsClaimed.pax) c++;
  if (G.goalsClaimed && G.goalsClaimed.cash) c++;
  return c;
}
function goalsHtml(){
  const gc = G.goalsClaimed || {continents:false, pax:false, cash:false};
  const g1have = (G.ownedRegions || []).length;
  const g1pct = Math.min(100, Math.round(100*g1have/3));
  const g2have = G.paxCarried || 0;
  const g2pct = Math.min(100, Math.round(100*g2have/1e6));
  const g3have = G.money || 0;
  const g3pct = Math.min(100, Math.round(100*g3have/10e6));
  const rows = [];
      rows.push(`<div class="ms${gc.continents?' done':''}">
    <span class="tick" aria-hidden="true">${gc.continents?CHECK_ICON:''}</span>
    <div class="ms-body">
      <div class="ms-t">Open 3 continents</div>
      <div class="ms-d">Reward $250k${gc.continents?' · claimed':''}</div>
      <div class="lfbar"><i style="width:${gc.continents?100:g1pct}%"></i></div>
    </div>
    <span class="ms-n">${gc.continents?'Done':g1have+' / 3'}</span>
  </div>`);
  rows.push(`<div class="ms${gc.pax?' done':''}">
    <span class="tick" aria-hidden="true">${gc.pax?CHECK_ICON:''}</span>
    <div class="ms-body">
      <div class="ms-t">1 million passengers carried</div>
      <div class="ms-d">Reward $500k${gc.pax?' · claimed':''}</div>
      <div class="lfbar"><i style="width:${gc.pax?100:g2pct}%"></i></div>
    </div>
    <span class="ms-n">${gc.pax?'Done':paxFmt(g2have)+' / 1M'}</span>
  </div>`);
  rows.push(`<div class="ms${gc.cash?' done':''}">
    <span class="tick" aria-hidden="true">${gc.cash?CHECK_ICON:''}</span>
    <div class="ms-body">
      <div class="ms-t">Reach $10M cash</div>
      <div class="ms-d">Reward $1M${gc.cash?' · claimed':''}</div>
      <div class="lfbar"><i style="width:${gc.cash?100:g3pct}%"></i></div>
    </div>
    <span class="ms-n">${gc.cash?'Done':money(g3have)+' / $10M'}</span>
  </div>`);
  if (G.activeOffer){
    const o = G.activeOffer;
    const pct = Math.min(100, Math.round(100*(o.progress||0)/o.target));
    const A = AP[o.a], B = AP[o.b];
    rows.push(`<div class="ms">
      <span class="tick" aria-hidden="true"></span>
      <div class="ms-body">
        <div class="ms-t">Charter: ${A.iata} → ${B.iata}</div>
        <div class="ms-d">Carry ${num(o.target)} pax within ${o.deadline-G.day} day${o.deadline-G.day>1?'s':''} · ${money(o.fee)}</div>
        <div class="lfbar"><i style="width:${pct}%"></i></div>
      </div>
      <span class="ms-n">${num(o.progress||0)} / ${num(o.target)}</span>
    </div>`);
  }
  return rows.join('');
}

function viewCompany(){
  ensureDailyOffer(); checkGoals();
  const f = companyFacts();
  const rank = rankIndex(f);
  const meta = RANKS[rank];
  const next = rank + 1 < RANKS.length ? RANKS[rank + 1] : null;
  const list = objectives(f);
  const done = list.filter(o => o.done).length;
  const ladder = RANKS.map((r, i) =>
    `<span class="step${i <= rank ? ' on' : ''}"><i></i>${r.key}</span>`).join('<span class="bar"></span>');
  const reqs = next ? RANK_REQS[rank + 1] : [];
  const reqRows = next ? reqs.map((q, i) => {
    const have = q.have(f);
    return `<div class="req${have >= q.need ? ' ok' : ''}"><span>${q.label}</span><b id="req-${i}">${q.fmt(have)} / ${q.fmt(q.need)}</b></div>`;
  }).join('') : `<p class="tiny mut" style="margin:2px 0 0">Top rank reached. Keep flying.</p>`;
  const sections = ['Fleet','Network','Operations','Legacy'].map(g => {
    const rows = list.filter(o => o.group === g).map(o => `<div class="ms${o.done ? ' done' : ''}" data-obj="${o.id}">
        <span class="tick" aria-hidden="true">${o.done ? CHECK_ICON : ''}</span>
        <div class="ms-body">
          <div class="ms-t">${o.title}</div>
          <div class="ms-d">${o.detail}</div>
          <div class="lfbar"><i style="width:${o.done ? 100 : Math.min(100, Math.round(100 * o.have / o.need))}%"></i></div>
        </div>
        <span class="ms-n">${o.done ? 'Done' : o.fmt(o.have) + ' / ' + o.fmt(o.need)}</span>
      </div>`).join('');
    return `<h3>${g}</h3>${rows}`;
  }).join('');

  const idCard = `<div class="card id-card">
      ${logoHtml(G.airlineLogo, G.logoColor, 36, G.airlineName)}
      <div class="id-body">
        <div class="id-name">${esc(G.airlineName || 'Your Airline')}</div>
        <div class="id-sub">Airline identity</div>
      </div>
      <button class="ghost mini" data-act="identity">Edit</button>
    </div>`;
  return `<h2>Company</h2>
    <p class="small mut">How the airline is valued and what it has achieved. Read-only — milestones never pay out and never cost anything.</p>
    ${idCard}
    <div class="card rank-card">
      <div class="spread">
        <div><span class="l">Company valuation</span><b class="big-val" id="cv-total">${money(f.v.total)}</b></div>
        <div class="rank-badge"><span>Rank</span><b>${meta.key}</b></div>
      </div>
      <div class="ladder">${ladder}</div>
      <p class="tiny mut" style="margin:0 0 3px">${meta.note}</p>
      <div class="fld"><span>Cash</span><b id="cv-cash">${money(f.v.cash)}</b></div>
      <div class="fld"><span>Fleet, at resale value</span><b id="cv-fleet">${money(f.v.fleet)}</b></div>
      <div class="fld"><span>Earnings, ${VALUATION_DAYS} days</span><b id="cv-earn">${money(f.v.earnings)}</b></div>
      <div class="fld"><span>Debt</span><b id="cv-debt">${f.v.debt ? '−' + money(f.v.debt) : '—'}</b></div>
      <h3 style="margin:15px 0 2px">${next ? 'For ' + next.key : 'Ranks'}</h3>
      ${reqRows}
    </div>
    <h3>Goals <span class="tag">${goalsDoneCount()} of 3</span></h3>
    ${goalsHtml()}
    <h3>Objectives <span class="tag">${done} of ${list.length}</span></h3>
    ${sections}`;
}

/* ---- goals and daily charter offer ---- */
function ensureDailyOffer(){
  if (G.dailyOfferDay === G.day && G.dailyOffer) return;
  G.dailyOfferDay = G.day;
  const origin = (G.ownedAirports && G.ownedAirports[0] != null) ? G.ownedAirports[0] : 0;
  let dest = AP.findIndex(a => a.iata === 'LHR');
  if (dest < 0) dest = Math.min(N-1, origin + 1);
  G.dailyOffer = {day: G.day, a: origin, b: dest, pax: 400, fee: 320000, deadline: G.day + 5, accepted: false};
}
function acceptDailyOffer(){
  if (!G.dailyOffer){ toast('No offer today', 'warn'); return; }
  if (G.activeOffer){ toast('You already have an active charter offer', 'warn'); return; }
  const o = G.dailyOffer;
  G.activeOffer = {a: o.a, b: o.b, target: o.pax, fee: o.fee, deadline: o.deadline, progress: 0};
  o.accepted = true;
  toast('Charter pinned to Goals', 'ok');
  save(true); render();
}
function checkGoals(){
  if (!G.goalsClaimed) G.goalsClaimed = {continents:false, pax:false, cash:false};
  if (!G.goalsClaimed.continents && (G.ownedRegions || []).length >= 3){
    G.goalsClaimed.continents = true; G.money += 250000; toast('Goal complete: Open 3 continents · +$250k', 'ok');
  }
  if (!G.goalsClaimed.pax && (G.paxCarried || 0) >= 1e6){
    G.goalsClaimed.pax = true; G.money += 500000; toast('Goal complete: 1 million passengers · +$500k', 'ok');
  }
  if (!G.goalsClaimed.cash && G.money >= 10e6){
    G.goalsClaimed.cash = true; G.money += 1e6; toast('Goal complete: Reach $10M cash · +$1M', 'ok');
  }
  if (G.activeOffer){
    const o = G.activeOffer;
    if (G.day > o.deadline){
      G.activeOffer = null; toast('Charter offer missed its deadline', 'warn');
    } else if ((o.progress || 0) >= o.target){
      G.money += o.fee; G.activeOffer = null; toast('Charter complete · ' + money(o.fee), 'ok');
    }
  }
}

/* live company numbers, without rebuilding the panel */
function refreshCompany(){
  const f = companyFacts();
  const put = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  put('cv-total', money(f.v.total));
  put('cv-cash', money(f.v.cash));
  put('cv-fleet', money(f.v.fleet));
  put('cv-earn', money(f.v.earnings));
  put('cv-debt', f.v.debt ? '−' + money(f.v.debt) : '—');
  const rank = rankIndex(f);
  (RANK_REQS[rank + 1] || []).forEach((q, i) => {
    const el = document.getElementById('req-' + i);
    if (!el) return;
    const have = q.have(f);
    el.textContent = q.fmt(have) + ' / ' + q.fmt(q.need);
    el.parentElement.classList.toggle('ok', have >= q.need);
  });
  for (const o of objectives(f)){
    const row = document.querySelector('[data-obj="' + o.id + '"]');
    if (!row) continue;
    row.classList.toggle('done', o.done);
    const n = row.querySelector('.ms-n');
    if (n) n.textContent = o.done ? 'Done' : o.fmt(o.have) + ' / ' + o.fmt(o.need);
    const bar = row.querySelector('.lfbar i');
    if (bar) bar.style.width = Math.min(100, 100 * o.have / o.need) + '%';
  }
}

/* announce new milestones and promotions; the first call only records what is
   already earned, so loading an old airline does not replay old toasts */
function checkProgress(){
  const f = companyFacts();
  const rank = rankIndex(f);
  const list = objectives(f);
  if (!ui.objSeen){
    ui.objSeen = new Set(list.filter(o => o.done).map(o => o.id));
    ui.rankSeen = rank;
    return;
  }
  let changed = false;
  for (const o of list){
    if (o.done && !ui.objSeen.has(o.id)){
      ui.objSeen.add(o.id);
      toast('Objective complete · ' + o.title, 'ok');
      changed = true;
    }
  }
  if (rank > ui.rankSeen){
    ui.rankSeen = rank;
    toast('Rank up · ' + RANKS[rank].key + ' airline', 'ok');
    changed = true;
  }
  if (changed && ui.tab === 'company') render();
}

/* live numbers, updated without re-rendering inputs */
function scatterLive(){
  for (const el of document.querySelectorAll('[data-r]')){
    const r = routeOf(+el.dataset.r);
    if (!r) continue;
    const e = econRoute(r);
    const f = el.dataset.f;
    if (f === 'pax') el.textContent = num(e.pax);
    else if (f === 'lf') el.textContent = Math.round(e.lf*100)+'%';
    else if (f === 'profit'){ el.textContent = money(e.profit); el.className = e.profit>=0 ? 'pos' : 'neg'; }
    else if (f === 'price') el.textContent = Math.round(r.price*100)+'%';
  }
}

function updateHeader(){
  const n = network();
  const cash = document.getElementById('s-cash');
  cash.textContent = money(G.money);
  cash.className = G.money < 0 ? 'neg' : '';
  const net = document.getElementById('s-net');
  net.textContent = money(n.profit);
  net.className = n.profit >= 0 ? 'pos' : 'neg';
  document.getElementById('s-fleet').textContent = G.planes.length + (G.planes.length === 1 ? ' plane' : ' planes');
  document.getElementById('s-day').textContent = 'Day '+G.day+' · '+dateStr(G.day);
  const pc = document.getElementById('p-cash');
  if (pc){ pc.textContent = money(G.money); pc.className = G.money < 0 ? 'neg' : ''; }
  const pn = document.getElementById('p-net');
  if (pn){ const n2 = network(); pn.textContent = money(n2.profit); pn.className = n2.profit >= 0 ? 'pos' : 'neg'; }
  const pd = document.getElementById('p-day');
  if (pd) pd.textContent = 'Day '+G.day+' · '+dateStr(G.day);
}

function refresh(){
  updateHeader();
  if (ui.tab === 'routes' || ui.tab === 'network') scatterLive();
  if (ui.tab === 'fleet'){
    for (const b of document.querySelectorAll('[data-act^="buy:"]')){
      const t = T[+b.dataset.act.slice(4)];
      if (t) b.disabled = G.money < t.price;
    }
  }
  if (ui.tab === 'finance'){
    const n = network();
    const put = (id, text, cls) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = text;
      if (cls) el.className = cls;
    };
    put('f-rev', money(n.rev));
    put('f-cost', money(n.cost));
    put('f-profit', money(n.profit), n.profit >= 0 ? 'pos' : 'neg');
    put('f-pax', num(n.pax));
    drawChart();
  }
  if (ui.tab === 'charter'){
    const sig = G.charters.map(c=>c.id+':'+(c.takenBy||'')+':'+(c.rivalDay||'')).join(',')+'|'+G.trips.map(t=>t.id+':'+Math.ceil(t.left)).join(',')+'|'+G.day;
    if (sig !== ui.chSig){ ui.chSig = sig; render(); }
  }
  if (ui.tab === 'network' && !ui.build && ui.sel === null){
    const n = network();
    const pax = document.getElementById('n-pax'), profit = document.getElementById('n-profit');
    if (pax) pax.textContent = num(n.pax);
    if (profit){ profit.textContent = money(n.profit); profit.className = n.profit >= 0 ? 'pos' : 'neg'; }
  }
  if (ui.tab === 'company') refreshCompany();
  if (ui.tab === 'rivals') render();
}

/* ---------------- chart ---------------- */
function drawChart(){
  const c = document.getElementById('chart');
  if (!c) return;
  const dpr = Math.min(2, window.devicePixelRatio||1);
  const w = c.clientWidth || 320, h = 112;
  if (c.width !== Math.round(w*dpr) || c.height !== Math.round(h*dpr)){
    c.width = Math.round(w*dpr); c.height = Math.round(h*dpr);
  }
  const g = c.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);
  g.clearRect(0,0,w,h);
  const data = G.hist.slice(-60);
  if (!data.length){
    g.fillStyle = '#7e9296';
    g.font = '12px "Helvetica Neue",Helvetica,sans-serif';
    g.textAlign = 'center';
    g.fillText('No history yet — your airline starts trading today.', w/2, h/2);
    return;
  }
  const maxV = Math.max(1, ...data.map(d => Math.max(d.rev, d.profit)));
  const minV = Math.min(0, ...data.map(d => d.profit));
  const span = maxV-minV || 1;
  const step = Math.min(9, (w-12)/Math.max(1, data.length-1));
  const X = i => w - 7 - (data.length-1-i)*step;
  const Y = v => h - 8 - (v-minV)/span*(h-16);
  const zeroY = Y(0);

  g.strokeStyle = 'rgba(207,226,228,.14)'; g.lineWidth = 1;
  g.beginPath(); g.moveTo(0,zeroY); g.lineTo(w,zeroY); g.stroke();

  g.beginPath();
  data.forEach((d,i) => i ? g.lineTo(X(i),Y(d.rev)) : g.moveTo(X(i),Y(d.rev)));
  g.strokeStyle = 'rgba(163,180,182,.45)'; g.lineWidth = 1; g.stroke();

  // the profit area is a flat wash in the accent, never a gradient
  g.beginPath();
  data.forEach((d,i) => i ? g.lineTo(X(i),Y(d.profit)) : g.moveTo(X(i),Y(d.profit)));
  g.lineTo(X(data.length-1), zeroY); g.lineTo(X(0), zeroY); g.closePath();
  g.fillStyle = 'rgba(240,166,60,.09)'; g.fill();

  g.beginPath();
  data.forEach((d,i) => i ? g.lineTo(X(i),Y(d.profit)) : g.moveTo(X(i),Y(d.profit)));
  g.strokeStyle = '#f3bd6d'; g.lineWidth = 1.5; g.stroke();

  g.beginPath(); g.arc(X(data.length-1), Y(data[data.length-1].profit), 2.2, 0, 6.2832);
  g.fillStyle = '#f3bd6d'; g.fill();
}

/* ---------------- actions ---------------- */
function toast(msg, kind){
  const box = document.getElementById('toasts');
  while (box.children.length >= 3) box.firstElementChild.remove();
  const el = document.createElement('div');
  el.className = 'toast '+(kind||'ok');
  el.innerHTML = '<span class="dot"></span>'+msg;
  box.appendChild(el);
  setTimeout(()=>{ el.classList.add('out'); setTimeout(()=>el.remove(), 260); }, 2900);
}

function buy(ti){
  const t = T[ti];
  if (G.money < t.price){ toast('Not enough cash for a '+t.model, 'bad'); return; }
  G.money -= t.price;
  const p = {id:G.nid, t:ti, route:null};
  G.nid++;
  G.planes.push(p);
  save(); render();
  toast(t.model+' #'+p.id+' joined the fleet');
}

function sell(pid){
  const p = planeOf(pid);
  if (!p) return;
  if (tripOf(pid)){ toast('That aircraft is flying a charter — wait for it to land', 'warn'); return; }
  const t = T[p.t], back = Math.round(t.price*0.6);
  const r = routeForPlane(pid);
  if (r) closeRoute(r.id);
  G.planes = G.planes.filter(x => x.id !== pid);
  G.money += back;
  save(); render();
  toast('Sold '+t.model+' #'+pid+' for '+money(back));
}

function openRoute(){
  const b = ui.build;
  if (!b || !b.pid || b.b == null) return;
  const p = planeOf(b.pid);
  if (!p || p.route){ toast('That aircraft is already flying', 'bad'); return; }
  if (!canStartRouteAt(b.a)){ toast('Buy this airport first', 'warn'); return; }
  if (b.a === b.b){ ui.build = null; render(); return; }
  if (G.routes.some(x => pairKey(x.a, x.b) === pairKey(b.a, b.b))){
    toast('Those airports are already connected', 'warn');
    ui.build = null; ui.sel = b.b; render(); return;
  }
  const km = distKm(AP[b.a], AP[b.b]);
  if (T[p.t].range < km){ toast('Out of range for this aircraft', 'bad'); return; }
  const r = {id:G.rid++, a:b.a, b:b.b, pid:b.pid, price:+b.price};
  G.routes.push(r);
  p.route = r.id;
  G.hintDone = true;            // the map hint is done: it never comes back
  ui.build = null; ui.sel = null;
  save(); render();
  toast('Route opened: '+AP[r.a].iata+' ↔ '+AP[r.b].iata);
}

function closeRoute(id){
  const r = routeOf(id);
  if (!r) return null;
  const p = planeOf(r.pid);
  if (p) p.route = null;
  G.routes = G.routes.filter(x => x.id !== id);
  save();
  return r;
}

function repay(){
  const amt = Math.min(G.loan, Math.max(0, G.money));
  if (amt <= 0){ toast('No cash available to repay', 'warn'); return; }
  G.loan -= amt; G.money -= amt;
  save(); render();
  toast('Repaid '+money(amt));
}

function borrow(amt){
  const room = Math.max(0, LOAN_MAX - G.loan);
  amt = Math.min(amt, room);
  if (amt < 1e6){ toast('The bank will not lend more', 'warn'); return; }
  G.loan += amt; G.money += amt;
  save(); render();
  toast('Borrowed '+money(amt)+' at '+(LOAN_RATE*100).toFixed(1)+'%');
}

function resetGame(){
  if (!ui.confirmReset){
    ui.confirmReset = true; render();
    setTimeout(()=>{ if (ui.confirmReset){ ui.confirmReset = false; render(); } }, 5000);
    return;
  }
  G = freshState();
  ui.build = null; ui.sel = null; ui.confirmReset = false;
  ui.sheet = false; ui.tab = 'network';
  ui.objSeen = null; ui.rankSeen = 0;
  save(true); render();
  if (!G.identityComplete) showIdentitySetup(false);
  else if (!G.setupComplete) showSetup();
}

/* ---------------- events ---------------- */
document.addEventListener('click', e=>{
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const [act, arg] = el.dataset.act.split(':');
  if (act === 'tab'){
    if (ui.tab === arg && narrow.matches) ui.sheet = !ui.sheet;
    else { ui.tab = arg; openSheet(); }
    render();
  }
  else if (act === 'griptoggle'){
    if (gripJustDragged){ gripJustDragged = false; return; }   // the drag closed it already
    if (ui.sheet) closeSheet(true); else openSheet();
  }
  else if (act === 'speed'){
    if (arg === 'pause') ui.paused = true;
    else { ui.paused = false; ui.speed = +arg; }
    syncChrome();
  }
  else if (act === 'fly'){
    const i = +arg, a = AP[i];
    flyTo(a.mx, a.my, Math.max(view.z, 2.6));
    ui.sel = i; ui.build = null; ui.tab = 'network'; openSheet(); render();
  }
  else if (act === 'deselect'){ ui.sel = null; render(); }
  else if (act === 'plan'){ startPlan(); }
  else if (act === 'cancel'){ ui.build = null; ui.sel = null; render(); }
  else if (act === 'pickplane'){ ui.build.pid = +arg; render(); }
  else if (act === 'acceptc'){ acceptCharter(+arg); }
  else if (act === 'acceptdaily'){ acceptDailyOffer(); }
  else if (act === 'rejectc'){ rejectCharter(+arg); }
  else if (act === 'openroute'){ openRoute(); }
  else if (act === 'buy'){ buy(+arg); }
  else if (act === 'sell'){ sell(+arg); }
  else if (act === 'delroute'){
    const r = closeRoute(+arg);
    if (r){ toast('Route closed: '+AP[r.a].iata+' ↔ '+AP[r.b].iata, 'warn'); render(); }
  }
  else if (act === 'borrow'){ borrow(+arg); }
  else if (act === 'repay'){ repay(); }
  else if (act === 'reset'){ resetGame(); }
  else if (act === 'goroute'){ ui.tab = 'routes'; render(); }
  else if (act === 'closeplane'){ ui.plane = null; ui.tab = 'network'; render(); }
  else if (act === 'openrouteplane'){ ui.plane = null; ui.tab = 'routes'; render(); }
  else if (act === 'dest'){
    // the same rows appear on an airport card, where no plan is open yet
    if (!ui.build && ui.sel !== null) startPlan();
    setDestination(+arg);
  }
  else if (act === 'identity'){ showIdentitySetup(true); }
});

sheet.addEventListener('input', e=>{
  const t = e.target;
  if (t.matches('[data-buildprice]') && ui.build){
    ui.build.price = +t.value;
    paintBuild();
  } else if (t.matches('[data-routeprice]')){
    const r = routeOf(+t.dataset.routeprice);
    if (!r) return;
    r.price = +t.value;
    const card = t.closest('[data-route]');
    if (card){
      const e2 = econRoute(r);
      for (const n of card.querySelectorAll('[data-r]')){
        const f = n.dataset.f;
        if (f === 'pax') n.textContent = num(e2.pax);
        else if (f === 'lf') n.textContent = Math.round(e2.lf*100)+'%';
        else if (f === 'profit'){ n.textContent = money(e2.profit); n.className = e2.profit >= 0 ? 'pos' : 'neg'; }
        else if (f === 'price') n.textContent = Math.round(r.price*100)+'%';
      }
    }
    updateHeader();
    save();
  }
});

/* ---------------- search ---------------- */
const q = document.getElementById('q');
const results = document.getElementById('results');
let hits = [], activeHit = -1;

function doSearch(){
  const s = q.value.trim().toLowerCase();
  if (!s){ closeSearch(); return; }
  hits = [];
  for (let i=0;i<N && hits.length<8;i++){
    if (AP[i].k.includes(s)) hits.push(i);
  }
  hits.sort((a,b) => {
    const A = AP[a], B = AP[b];
    const ra = A.iata.toLowerCase() === s ? 0 : A.iata.toLowerCase().startsWith(s) ? 1 : A.city.toLowerCase().startsWith(s) ? 2 : 3;
    const rb = B.iata.toLowerCase() === s ? 0 : B.iata.toLowerCase().startsWith(s) ? 1 : B.city.toLowerCase().startsWith(s) ? 2 : 3;
    return ra - rb || B.pax - A.pax;
  });
  activeHit = hits.length ? 0 : -1;
  results.innerHTML = hits.length ? hits.map((i,ix) => {
    const a = AP[i];
    return `<button data-idx="${i}" ${ix === activeHit ? 'aria-current="true"' : ''}><span class="code">${a.iata}</span>
      <span class="nm"><span class="city">${esc(a.city||a.name)}</span><span class="px">${esc(CC[a.cc]||a.cc)}</span></span>
      <span class="px">${paxFmt(a.pax)}</span></button>`;
  }).join('') : `<div class="empty" style="padding:14px">No airport matches that.</div>`;
  results.classList.add('on');
}
function closeSearch(){ results.classList.remove('on'); results.innerHTML = ''; hits = []; activeHit = -1; }
function pickSearch(i){
  const a = AP[i];
  closeSearch(); q.value = '';
  flyTo(a.mx, a.my, Math.max(view.z, 3));
  ui.sel = i; ui.build = null; ui.tab = 'network'; openSheet();
  render();
}
q.addEventListener('input', doSearch);
q.addEventListener('focus', ()=>{ if (q.value.trim()) doSearch(); });
q.addEventListener('keydown', e=>{
  if (e.key === 'Escape'){ closeSearch(); q.blur(); }
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
    if (!hits.length) return;
    e.preventDefault();
    activeHit = (activeHit + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
    for (let i=0;i<results.children.length;i++){
      const b = results.children[i];
      if (!b.dataset.idx) continue;
      if (i === activeHit) b.setAttribute('aria-current','true');
      else b.removeAttribute('aria-current');
    }
  }
  else if (e.key === 'Enter'){
    if (activeHit >= 0 && hits[activeHit] != null) pickSearch(hits[activeHit]);
    else if (hits.length) pickSearch(hits[0]);
  }
});
results.addEventListener('click', e=>{
  const b = e.target.closest('button[data-idx]');
  if (b) pickSearch(+b.dataset.idx);
});
document.addEventListener('click', e=>{ if (!e.target.closest('.search') && !e.target.closest('#searchToggle')){ closeSearch(); const box = document.querySelector('.search'); if (box) box.classList.remove('open'); const t = document.getElementById('searchToggle'); if (t) t.setAttribute('aria-expanded','false'); } });
const searchToggle = document.getElementById('searchToggle');
if (searchToggle){
  searchToggle.addEventListener('click', e=>{
    e.stopPropagation();
    const box = document.querySelector('.search');
    const open = !box.classList.contains('open');
    box.classList.toggle('open', open);
    searchToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open){ const inp = document.getElementById('q'); if (inp) inp.focus(); }
    else closeSearch();
  });
}

document.addEventListener('keydown', e=>{
  if (e.key === 'Escape'){
    if (ui.build){ ui.build = null; render(); }
    else if (ui.sel !== null){ ui.sel = null; render(); }
  }
  if (e.key === ' ' && document.activeElement.tagName !== 'INPUT'){
    e.preventDefault();
    ui.paused = !ui.paused;
    syncChrome();
  }
});

/* ---------------- game loop ---------------- */
let acc = 0, lastT = performance.now();
function loop(ts){
  const dt = Math.min(1000, ts-lastT);
  lastT = ts;
  // no airline yet: the clock waits on the identity and home-airport screens,
  // so a new game starts on day 1 however long the player takes to set up
  if (!G.setupComplete){ acc = 0; requestAnimationFrame(loop); return; }
  if (!ui.paused){
    acc += dt*ui.speed;
    let guard = 0;
    while (acc >= DAY_MS && guard++ < 40){ acc -= DAY_MS; tick(); }
  }
  requestAnimationFrame(loop);
}

function tick(){
  const n = network();
  G.money += n.profit;
  G.paxCarried = (G.paxCarried || 0) + (n.pax || 0);
  G.day++;
  // daily charter progress
  if (G.activeOffer){
    const o = G.activeOffer;
    const today = G.routes.filter(r => pairKey(r.a, r.b) === pairKey(o.a, o.b))
      .reduce((s, r) => s + econRoute(r).pax, 0);
    o.progress = (o.progress || 0) + today;
  }
  ensureDailyOffer();
  checkGoals();
  advanceCharters();
  G.hist.push({d:G.day, rev:n.rev, cost:n.cost, profit:n.profit});
  if (G.hist.length > 90) G.hist.shift();
  if (G.day % 10 === 0) save(true);
  if (G.money < 0 && !G.warned){
    G.warned = true;
    toast('Cash is negative. Take a loan or close a loss-making route.', 'bad');
  }
  if (G.money > 0) G.warned = false;
  checkProgress();
  refresh();
}

/* ---------------- boot ---------------- */
window.addEventListener('beforeunload', ()=>save(true));
document.addEventListener('visibilitychange', ()=>{ if (document.hidden) save(true); });
window.addEventListener('resize', resize);
if (window.ResizeObserver) new ResizeObserver(resize).observe(wrap);

/* ---------------- loading screen ---------------- */
const LD_FACTS = [
  'Did you know: a 747 wing is longer than the Wright brothers\' first flight',
  'Did you know: most airliners fly slower than a bullet, but they go further',
  'Did you know: the A380 has 4 engines and 22 wheels',
  'Did you know: a plane\'s wing bends up in flight by several metres',
  'Did you know: the cabin is pressurised to about 2,400 m of altitude',
  'Did you know: Bratislava is one of your airports now',
  'Did you know: a jet burns most fuel on takeoff',
  'Tip: one long route pays more per plane than two short ones',
  'Tip: a full plane earns more than a fast one',
  'Tip: keep cash above zero before you buy a new plane',
  'Tip: loans are cheap until the interest arrives',
  'Tip: bigger airports give you more passengers',
  'Tip: the rivals tab shows the other airlines and where they are based'
];
const LD_CLOSE = [
  'Almost there. Fastening seatbelts',
  'One moment, we are still folding the tray tables',
  'Nearly done. The pilot is looking for the keys',
  'Hang on, someone is still boarding',
  'Almost. The wing is being attached'
];
const ldFactOrder = LD_FACTS.slice().sort(()=>Math.random()-0.5);
let ldFactPos = 0;
let ldProgress = 0;
let ldClosing = null;
let ldTimer = null;
function ldSet(p){ if (p > ldProgress) ldProgress = p; const f = document.getElementById('ld-fill'); if (f) f.style.width = ldProgress + '%'; if (ldProgress >= 85 && !ldClosing){ ldClosing = LD_CLOSE[Math.floor(Math.random()*LD_CLOSE.length)]; } }
function ldShowLine(){
  const el = document.getElementById('ld-line');
  if (!el) return;
  if (ldClosing){ el.textContent = ldClosing; return; }
  el.textContent = ldFactOrder[ldFactPos % ldFactOrder.length];
  ldFactPos++;
}
function ldWait(ms){ return new Promise(res=>setTimeout(res, ms)); }
function ldFrame(){ return new Promise(res=>requestAnimationFrame(res)); }
function preloadArt(){
  const keys = Object.keys(ART || {});
  if (!keys.length) return Promise.resolve();
  let done = 0;
  return Promise.all(keys.map(key => new Promise(resolve => {
    const img = new Image();
    const fin = () => { done++; ldSet(10 + Math.round((done / keys.length) * 60)); resolve(); };
    img.onload = fin; img.onerror = fin;
    img.src = ART[key].src;
  })));
}
async function bootLoading(){
  const t0 = performance.now();
  const ld = document.getElementById('loading');
  if (ld) ld.classList.remove('hidden');
  ldSet(5);
  ldShowLine();
  ldTimer = setInterval(ldShowLine, 1800);
  await ldFrame();
  // step: geo data
  ldSet(8);
  await ldFrame();
  // step: art
  await preloadArt();
  await ldFrame();
  // step: save file (already loaded into G at startup)
  ldSet(78);
  await ldFrame();
  // finish progress
  ldSet(100);
  await ldFrame();
  // minimum on-screen time 1.6s
  const elapsed = performance.now() - t0;
  if (elapsed < 1600) await ldWait(1600 - elapsed);
  // stop rotating lines
  if (ldTimer){ clearInterval(ldTimer); ldTimer = null; }
  ldShowLine();
  // fade out
  if (ld) ld.classList.add('hidden');
  await ldWait(260);
  if (ld && ld.parentNode) ld.parentNode.removeChild(ld);
}

function showBuyDialog(i){
  const dlg = document.getElementById('buydlg');
  if (!dlg) return;
  const cls = airportClass(i);
  const regionAirports = (G.ownedAirports||[]).filter(idx=>AP[idx].region===AP[i].region);
  const firstSmall = (regionAirports.length === 0 && cls === 'small');
  const price = firstSmall ? AIRPORT_PRICE[cls]/2 : AIRPORT_PRICE[cls];
  dlg.classList.remove('hidden');
  dlg.innerHTML = `<div class="buy-card">
    <h3>${AP[i].iata} · ${esc(AP[i].city||AP[i].name)}</h3>
    <p class="tiny" style="color:var(--amber);margin:2px 0 10px">Buy this airport first.</p>
    <div class="row"><span>Size class</span><b>${cls}</b></div>
    <div class="row"><span>Passengers / year</span><b>${paxFmt(AP[i].pax)}</b></div>
    <div class="row"><span>Price</span><b>${money(price)}</b></div>
    <div class="btnrow">
      <button class="ghost" style="flex:1" id="buyCancel">Cancel</button>
      <button class="primary" style="flex:1" id="buyOk">Buy</button>
    </div>
  </div>`;
  document.getElementById('buyCancel').onclick = ()=>{ dlg.classList.add('hidden'); dlg.innerHTML=''; };
  document.getElementById('buyOk').onclick = ()=>{
    if (ownsAirport(i)){ dlg.classList.add('hidden'); dlg.innerHTML=''; return; }
    if (G.money < price){ toast('Not enough cash', 'bad'); return; }
    G.money -= price;
    G.ownedAirports.push(i);
    save(true);
    dlg.classList.add('hidden'); dlg.innerHTML='';
    toast('Airport bought: '+AP[i].iata, 'ok');
    ui.sel = i; ui.tab = 'network'; openSheet();
    render();
  };
}
function hideBuyDialog(){ const dlg=document.getElementById('buydlg'); if(dlg){ dlg.classList.add('hidden'); dlg.innerHTML=''; } }

let _identState = {name:'', logo:{type:'base',id:0}, color:LOGO_COLORS[0]};
function showIdentitySetup(edit){
  const el = document.getElementById('setup');
  if (!el) return;
  el.classList.remove('hidden');
  _identState = {
    name: G.airlineName || '',
    logo: G.airlineLogo || {type:'base', id:0},
    color: G.logoColor || '#9aa7a9'
  };
  renderIdentityForm(el, !!edit);
}
function renderIdentityForm(el, edit){
  const name = _identState.name;
  const suggested = SUGGESTED_NAMES.map(n=>`<button class="ghost mini" data-suggest="${n}" style="width:auto">${n}</button>`).join('');
  const logos = BASE_LOGOS.map(l=>`<button class="logo-pick ${_identState.logo.type==='base' && _identState.logo.id===l.id?'on':''}" data-logo="${l.id}" style="width:64px;height:64px;border:2px solid ${_identState.logo.type==='base' && _identState.logo.id===l.id?'var(--amber)':'var(--seam)'};border-radius:var(--r-btn);background:var(--deck);color:${_identState.color};display:grid;place-items:center;cursor:pointer">${logoHtml({type:'base',id:l.id}, _identState.color, 44, _identState.name)}</button>`).join('');
  const monoBtn = `<button class="logo-pick ${_identState.logo.type==='monogram'?'on':''}" data-logo="monogram" style="width:64px;height:64px;border:2px solid ${_identState.logo.type==='monogram'?'var(--amber)':'var(--seam)'};border-radius:var(--r-btn);background:var(--deck);color:${_identState.color};display:grid;place-items:center;cursor:pointer">${logoHtml({type:'monogram'}, _identState.color, 44, _identState.name)}</button>`;
  const defaultBtn = `<button data-color="#9aa7a9" style="width:36px;height:36px;border-radius:50%;border:2px solid ${_identState.color==='#9aa7a9'?'var(--paper)':'transparent'};background:#9aa7a9;cursor:pointer" title="Default"></button>`;
  const colors = defaultBtn + LOGO_COLORS.map(c=>`<button data-color="${c}" style="width:36px;height:36px;border-radius:50%;border:2px solid ${_identState.color===c?'var(--paper)':'transparent'};background:${c};cursor:pointer"></button>`).join('');
  el.innerHTML = `
    <h1 class="setup-title">${edit?'Airline identity':'Name your airline'}</h1>
    <p class="setup-sub">${edit?'Change your name, logo or colour':'You can change this later'}</p>
    <label class="tiny mut" for="idName">Airline name</label>
    <input id="idName" type="text" maxlength="24" value="${esc(name)}" placeholder="e.g. Skyline" style="width:100%;padding:12px;border-radius:var(--r-btn);border:1px solid var(--seam);background:var(--ink);color:var(--paper);font-size:16px">
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 12px">${suggested}</div>
    <h3 style="margin:6px 0 6px">Logo</h3>
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px">
      ${logos}${monoBtn}
      <button id="idUpload" class="ghost" style="width:64px;height:64px;border-radius:var(--r-btn);display:grid;place-items:center;font-size:11px">Upload</button>
    </div>
    <input type="file" id="idFile" accept="image/png,image/jpeg,image/svg+xml" hidden>
    <h3 style="margin:6px 0 6px">Colour</h3>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">${colors}</div>
    <div id="idLogoOpts" style="display:${_identState.logo.type==='upload'?'block':'none'};margin:8px 0 12px">
      <label style="display:block;margin:4px 0;font-size:13px"><input type="checkbox" id="idTint" ${_identState.logo.tint?'checked':''}> Use my colour</label>
      <label style="display:block;margin:4px 0;font-size:13px"><input type="checkbox" id="idTile" ${_identState.logo.tile?'checked':''}> Light tile</label>
    </div>
    <div class="card" style="display:flex;align-items:center;gap:12px;justify-content:center;flex-direction:column;padding:16px">
      <div id="idPreviewLogo">${logoHtml(_identState.logo, _identState.color, 72)}</div>
      <div id="idPreviewName" style="font-weight:600;font-size:16px">${esc((_identState.name||'').trim()||'Your Airline')}</div>
    </div>
    <button class="start-btn" id="idStart" ${canStartIdentity()?'':'disabled'}>${edit?'Save changes':'Start airline'}</button>
    ${edit?'<button class="ghost" id="idCancel" style="margin-top:8px">Cancel</button>':''}
  `;
  // wire
  const input = document.getElementById('idName');
  input.oninput = ()=>{ _identState.name = input.value; updateIdentity(); };
  el.querySelectorAll('[data-suggest]').forEach(b=>{ b.onclick = ()=>{ input.value = b.dataset.suggest; _identState.name = input.value; updateIdentity(); }; });
  el.querySelectorAll('[data-logo]').forEach(b=>{ b.onclick = ()=>{ if (b.dataset.logo === 'monogram') _identState.logo = {type:'monogram'}; else _identState.logo = {type:'base', id:+b.dataset.logo}; updateIdentity(); }; });
  document.getElementById('idUpload').onclick = ()=> document.getElementById('idFile').click();
  document.getElementById('idFile').onchange = (e)=>{
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = ()=>{
        const c = document.createElement('canvas'); c.width=512; c.height=512;
        const ctx = c.getContext('2d');
        const sc = Math.min(512/img.width, 512/img.height);
        const w = img.width*sc, h = img.height*sc;
        ctx.drawImage(img, (512-w)/2, (512-h)/2, w, h);
        const d = ctx.getImageData(0,0,512,512).data;
        let sum = 0, cnt = 0;
        for (let i=0;i<d.length;i+=4){
          if (d[i+3] > 10){ sum += d[i]*0.299 + d[i+1]*0.587 + d[i+2]*0.114; cnt++; }
        }
        const mostlyDark = cnt > 0 && (sum/cnt) < 128;
        _identState.logo = {type:'upload', dataUrl: c.toDataURL('image/png'), tint:false, tile:mostlyDark};
        updateIdentity();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(f);
  };
  el.querySelectorAll('[data-color]').forEach(b=>{ b.onclick = ()=>{ _identState.color = b.dataset.color; updateIdentity(); }; });
  const tintCb = document.getElementById('idTint');
  if (tintCb){ tintCb.onchange = ()=>{ if (_identState.logo && _identState.logo.type==='upload'){ _identState.logo.tint = tintCb.checked; updateIdentity(); } }; }
  const tileCb = document.getElementById('idTile');
  if (tileCb){ tileCb.onchange = ()=>{ if (_identState.logo && _identState.logo.type==='upload'){ _identState.logo.tile = tileCb.checked; updateIdentity(); } }; }
  document.getElementById('idStart').onclick = ()=> finishIdentity(edit);
  if (edit){ const c=document.getElementById('idCancel'); if(c) c.onclick = ()=>{ hideSetup(); render(); }; }
}
function canStartIdentity(){
  const n = (_identState.name||'').trim();
  return n.length>=2 && n.length<=24 && _identState.logo;
}
function updateIdentity(){
  const el = document.getElementById('setup');
  if (!el) return;
  // update color selection borders
  el.querySelectorAll('[data-color]').forEach(b=>{ b.style.border = '2px solid ' + (_identState.color===b.dataset.color?'#fff':'transparent'); });
  el.querySelectorAll('[data-logo]').forEach(b=>{ b.style.borderColor = ((b.dataset.logo==='monogram' && _identState.logo.type==='monogram') || (_identState.logo.type==='base' && _identState.logo.id===+b.dataset.logo))?'var(--amber)':'var(--seam)'; b.style.color = _identState.color; });
  const mb = el.querySelector('[data-logo="monogram"]');
  if (mb) mb.innerHTML = logoHtml({type:'monogram'}, _identState.color, 44, _identState.name);
  const logo = document.getElementById('idPreviewLogo');
  if (logo) logo.innerHTML = logoHtml(_identState.logo, _identState.color, 72);
  const opts = document.getElementById('idLogoOpts');
  if (opts) opts.style.display = (_identState.logo && _identState.logo.type==='upload') ? 'block' : 'none';
  const tintCb = document.getElementById('idTint');
  if (tintCb && _identState.logo && _identState.logo.type==='upload') tintCb.checked = !!_identState.logo.tint;
  const tileCb = document.getElementById('idTile');
  if (tileCb && _identState.logo && _identState.logo.type==='upload') tileCb.checked = !!_identState.logo.tile;
  const nm = document.getElementById('idPreviewName');
  if (nm) nm.textContent = (_identState.name||'').trim() || 'Your Airline';
  const btn = document.getElementById('idStart');
  if (btn) btn.disabled = !canStartIdentity();
}
function finishIdentity(edit){
  if (!canStartIdentity()) return;
  G.airlineName = _identState.name.trim();
  G.airlineLogo = _identState.logo;
  G.logoColor = _identState.color;
  G.identityComplete = true;
  save(true);
  hideSetup();
  if (!edit && !G.setupComplete) showSetup();
  else render();
  // tutorial waits for the full start flow, including the airport choice
}
function showSetup(){
  const el = document.getElementById('setup');
  if (!el) return;
  el.classList.remove('hidden');
  renderRegionScreen();
}
function hideSetup(){ const el=document.getElementById('setup'); if(el){ el.classList.add('hidden'); el.innerHTML=''; } }
function renderRegionScreen(){
  const el = document.getElementById('setup');
  if (!el) return;
  const cards = REGIONS.map((name,ri)=>{
    const airports = AP.map((a,i)=>i).filter(i=>AP[i].region===ri);
    const cheapest = airports.slice().sort((i,j)=>AP[i].pax-AP[j].pax)[0];
    const open = (G.ownedRegions||[]).indexOf(ri) >= 0;
    const routes = G.routes.length;
    let status = open ? 'Open' : (!G.setupComplete ? 'Tap to choose' : (routes >= 10 ? 'Tap to open' : (10-routes)+' routes to open'));
    return `<div class="region-card" data-region="${ri}">
      <div class="rn">${name}</div>
      <div class="rs">${airports.length} airports · cheapest: ${AP[cheapest].iata} (${airportClass(cheapest)})</div>
      <div class="rs">${status}</div>
    </div>`;
  }).join('');
  el.innerHTML = `<h1 class="setup-title">Choose your home region</h1>
    <p class="setup-sub">Pick the continent where your airline starts.</p>
    <p class="setup-rule">10 routes opens a new region</p>
    ${cards}`;
  el.querySelectorAll('.region-card').forEach(card=>{
    card.onclick = ()=>{
      const ri = +card.dataset.region;
      if (!G.setupComplete){
        setupRegion = ri;
        renderAirportScreen();
        return;
      }
      if ((G.ownedRegions||[]).indexOf(ri) >= 0){
        toast(REGIONS[ri]+' is already open', 'ok');
      } else if (G.routes.length >= 10){
        G.ownedRegions.push(ri);
        save(true);
        toast(REGIONS[ri]+' opened', 'ok');
        renderRegionScreen();
      } else {
        toast('Locked — open this region first', 'warn');
      }
    };
  });
}
let setupRegion = null;
let setupAirport = null;
function renderAirportScreen(){
  const el = document.getElementById('setup');
  if (!el) return;
  const region = setupRegion;
  const airports = AP.map((a,i)=>i).filter(i=>AP[i].region===region && airportClass(i)==='small')
    .sort((i,j)=>AP[i].pax-AP[j].pax);
  const rows = airports.map(i=>{
    return `<div class="airport-row ${setupAirport===i?'on':''}" data-airport="${i}">
      <div><div class="ai">${AP[i].iata}</div><div class="am">${esc(AP[i].city||AP[i].name)} · ${paxFmt(AP[i].pax)} pax</div></div>
      <div class="am">Free</div>
    </div>`;
  }).join('');
  el.innerHTML = `<h1 class="setup-title">${REGIONS[region]}</h1>
    <p class="setup-sub">Pick your starting airport. Small airports only.</p>
    <p class="setup-rule">10 routes opens a new region</p>
    ${rows}
    <button class="start-btn" id="startHere" ${setupAirport===null?'disabled':''}>Start here</button>`;
  el.querySelectorAll('.airport-row').forEach(row=>{
    row.onclick = ()=>{ setupAirport = +row.dataset.airport; renderAirportScreen(); };
  });
  const btn = document.getElementById('startHere');
  if (btn){
    btn.onclick = ()=>{
      if (setupAirport === null) return;
      G.homeRegion = region;
      G.ownedRegions = [region];
      G.ownedAirports = [setupAirport];
      G.setupComplete = true;
      save(true);
      hideSetup();
      render();
      lastT = performance.now(); acc = 0;
      requestAnimationFrame(loop);
      startTutorialIfNeeded();
    };
  }
}

/* ---------------- tutorial ---------------- */
function startTutorialIfNeeded(){
  try {
    if (!G.identityComplete || !G.setupComplete) return;
    if (!G.tutorial) G.tutorial = {step:0,done:false,skipped:false};
    // never replay the tutorial on a save that already progressed
    if (!G.tutorial.done && !G.tutorial.skipped && (G.day > 5 || (G.routes && G.routes.length > 0) || (G.planes && G.planes.length > 1))) {
      G.tutorial.done = true; G.tutorial.skipped = true; save(true); return;
    }
    if (G.tutorial.done || G.tutorial.skipped) return;
    showTutorialStep();
  } catch(e){}
}
function finishTutorial(){
  G.tutorial.done = true; G.tutorial.skipped = G.tutorial.skipped || false;
  save(true);
  const o = document.getElementById('tut-overlay'); if (o) o.remove();
}
function skipTutorialAll(){
  G.tutorial.skipped = true; G.tutorial.done = true;
  save(true);
  const o = document.getElementById('tut-overlay'); if (o) o.remove();
}
function nextTutorial(){
  G.tutorial.step = (G.tutorial.step||0) + 1;
  if (G.tutorial.step >= 3){ finishTutorial(); return; }
  save(true);
  showTutorialStep();
}
function skipTutorialStep(){ nextTutorial(); }
function ensureTutorialOverlay(){
  let o = document.getElementById('tut-overlay');
  if (o) return o;
  o = document.createElement('div');
  o.id = 'tut-overlay';
  o.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999';
  o.innerHTML = '<div id="tut-ring" style="position:fixed;border:3px solid var(--amber);border-radius:var(--radius);box-shadow:0 0 0 9999px rgba(10,18,22,.55);pointer-events:none;display:none"></div>' +
    '<div id="tut-card" style="position:fixed;left:50%;top:72px;transform:translateX(-50%);width:320px;max-width:90vw;background:var(--deck);color:var(--paper);padding:14px;border-radius:var(--radius);border:1px solid var(--seam2);pointer-events:auto;box-shadow:0 8px 24px rgba(10,18,22,.6)"></div>';
  document.body.appendChild(o);
  return o;
}
function highlightEl(sel){
  const ring = document.getElementById('tut-ring');
  if (!ring) return false;
  const el = sel ? document.querySelector(sel) : null;
  if (!el){ ring.style.display='none'; return false; }
  const r = el.getBoundingClientRect();
  ring.style.display = 'block';
  ring.style.left = (r.left-6)+'px';
  ring.style.top = (r.top-6)+'px';
  ring.style.width = (r.width+12)+'px';
  ring.style.height = (r.height+12)+'px';
  return true;
}
function showTutorialStep(){
  try {
    ensureTutorialOverlay();
    const step = G.tutorial.step || 0;
    const card = document.getElementById('tut-card');
    if (!card) return;
    let text = '', target = null, action = null;
    if (step === 0){
      text = 'Buy your next plane. Open Fleet and choose an aircraft to order.';
      ui.tab = 'fleet'; openSheet(); render();
      target = '.panel [data-act^="buy:"]';
      if (!document.querySelector(target)) target = '[data-act="tab:fleet"]' ;
    } else if (step === 1){
      // pre-pick a short, profitable route
      let routeProfit = null;
      let routeKm = null;
      let routeFallback = false;
      try {
        const home = (G.ownedAirports && G.ownedAirports[0] != null) ? G.ownedAirports[0] : null;
        if (home != null){
          const plane = (G.planes.find(p=>!routeForPlane(p.id)) || G.planes[0]);
          const ti = plane ? plane.t : 0;
          let candidates = [];
          for (let i=0;i<AP.length;i++){
            if (i===home) continue;
            const km = distKm(AP[home], AP[i]);
            if (km < 300 || km > 1200) continue;
            const profit = routeEcon(home, i, ti, 1).profit;
            candidates.push({i, km, profit});
          }
          let chosen = candidates.filter(c=>c.profit > 0).sort((a,b)=>b.profit-a.profit)[0];
          if (!chosen && candidates.length){
            chosen = candidates.slice().sort((a,b)=>b.profit-a.profit)[0];
            routeFallback = true;
          }
          if (!chosen){
            let bestI = -1, bestProfit = -Infinity, bestKm = 0;
            for (let i=0;i<AP.length;i++){
              if (i===home) continue;
              const km = distKm(AP[home], AP[i]);
              if (km <= 0) continue;
              const profit = routeEcon(home, i, ti, 1).profit;
              if (profit > bestProfit){ bestProfit = profit; bestI = i; bestKm = km; }
            }
            if (bestI >= 0){ chosen = {i:bestI, km:bestKm, profit:bestProfit}; routeFallback = true; }
          }
          if (chosen){
            routeProfit = chosen.profit;
            routeKm = chosen.km;
            ui.build = {a:home, b:chosen.i, pid:plane.id, price:1};
            ui.tab = 'network'; ui.sel = home; openSheet(); render();
          }
        }
      } catch(e){}
      if (routeProfit !== null){
        const net = money(routeProfit);
        const km = Math.round(routeKm || 0);
        if (routeFallback){
          text = 'Open your first route. No short route is profitable, so this is the best option: about ' + km + ' km, ' + net + '/day. Tap the highlighted airport, then Open route.';
        } else {
          text = 'Open your first route. This route is about ' + km + ' km and earns ' + net + '/day. Tap the highlighted airport, then Open route.';
        }
      } else {
        text = 'Open your first route. Tap the highlighted airport, then Open route.';
      }
      target = 'button.primary';
    } else if (step === 2){
      text = 'Check your cash. Your money shows in the top cards.';
      target = '#hud-pills';
    }
    card.innerHTML = `<div style="font-size:13px;margin-bottom:10px">${text}</div>
      <div style="display:flex;gap:8px;justify-content:flex-end">
        <button id="tut-skipall" class="ghost mini" style="width:auto">Skip all</button>
        <button id="tut-skip" class="ghost mini" style="width:auto">Skip</button>
        <button id="tut-next" class="primary mini" style="width:auto">Next</button>
      </div>`;
    document.getElementById('tut-next').onclick = nextTutorial;
    document.getElementById('tut-skip').onclick = skipTutorialStep;
    document.getElementById('tut-skipall').onclick = skipTutorialAll;
    if (step === 2){ document.getElementById('tut-next').textContent = 'Done'; }
    // if target missing, skip silently
    setTimeout(()=>{ if (!highlightEl(target)) { /* skip step silently */ nextTutorial(); } }, 50);
  } catch(e){ try{ nextTutorial(); }catch(_){} }
}

resize();
requestAnimationFrame(frame);
bootLoading().then(()=>{
  if (!G.identityComplete){ showIdentitySetup(false); }
  else if (!G.setupComplete){ showSetup(); }
  else { render(); lastT = performance.now(); acc = 0; requestAnimationFrame(loop); startTutorialIfNeeded(); }
});

/* PWA install + service worker registration */
(function(){
  try {
    const isFile = location.protocol === 'file:';
    const isSecure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (!isFile && isSecure && 'serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
      });
    }
    let deferred = null;
    const btn = document.getElementById('installBtn');
    function syncInstallBtn(){
      if (!btn) return;
      btn.hidden = !(deferred && G.identityComplete && G.setupComplete);
    }
    window.syncInstallBtn = syncInstallBtn;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferred = e;
      syncInstallBtn();
    });
    syncInstallBtn();
    if (btn) {
      btn.addEventListener('click', async () => {
        if (!deferred) return;
        deferred.prompt();
        try { await deferred.userChoice; } catch(_) {}
        deferred = null;
        syncInstallBtn();
      });
    }
    window.addEventListener('appinstalled', () => {
      deferred = null;
      syncInstallBtn();
    });
  } catch(_) {}
})();
