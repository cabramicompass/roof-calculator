/* Metal roofs: PAC CLAD approvals and clip spacing by roof zone (merged from the PAC CLAD Wind Calc).
   Clip spacing from the PAC CLAD Miami-Dade NOAs (carried statewide by FL24423 outside the HVHZ) and the other PAC CLAD
   Florida approvals, pulled Nov 4, 2026. Pressures come from the calculator (ASCE 7-22 C&C, ASD), the same as single-ply.
   Row: s = spacing in inches (0 = continuous clip, null = per install details), m = MDP psf, c = clip type, x = extras. */
const MT_SYS = ["Single-ply (Carlisle)", "Metal (PAC CLAD)"];
const MT_DECK = ["Plywood / wood plank", "Steel deck (22 ga)", "Purlins / open framing", "Not stated in approval", "Any"];
const MT_DECK_K = ["Wood", "Steel", "Purlin", "Other", "All"];
const MT = (()=>{
  const W_UL = "ASTM D226 Type II (4 in side lap, 6 in end lap, tin caps 6 in o.c. laps, 2 rows 12 in o.c. field) or approved NOA underlayment";
  const S_UL = "Quick Stick HT or approved NOA underlayment";
  const S_DECK = "22 ga G60 deck, #12 x 2 in HWH every flute, sidelaps 6 in o.c.; 3/4 to 4 in insulation (20 psi) per RAS 117; 1/2 in DensDeck Roof Board";
  const W_DECK = "19/32 in plywood or plank (reroof 15/32 in min), 8d ring shank 6 in o.c. min";
  const NOA = [
   {k:"22-1104.02",fl:"24423.2",exp:"11/09/2027",panel:"5V Crimp",mat:"Steel",ga:"24 ga",w:"20.5 to 24 in",deck:"Wood",unit:"screw",att:"#10 HWH screws along overlapping ribs, 3/16 in past sheathing",interp:true,rows:[{s:16,m:82.25},{s:8,m:176}]},
   {k:"22-1104.03",fl:"24423.1",exp:"11/09/2027",panel:"5V Crimp",mat:"Aluminum",ga:"0.032 in",w:"20.5 to 24 in",deck:"Wood",unit:"screw",att:"#10 HWH stainless screws along overlapping ribs, 3/16 in past sheathing",interp:true,rows:[{s:16,m:74.75},{s:8,m:176}]},
   {k:"22-1104.04",fl:"24423.13",exp:"04/18/2028",panel:"Tite-Loc Plus",mat:"Steel",ga:"24 ga",w:"12 to 18 in",deck:"Steel",slope:"2:12 (1:12 under 2020 FBC)",unit:"clip",att:"Tite-Loc Plus clips, 2 #14 x 6 in pan head per clip, 1/2 in past deck, 180 deg seam",interp:true,rows:[{s:24,m:106.75},{s:6,m:196.75}]},
   {k:"22-1104.05",fl:"24423.14",exp:"04/18/2028",panel:"Tite-Loc Plus",mat:"Steel",ga:"24 ga",w:"12 to 18 in",deck:"Wood",slope:"1:12",unit:"clip",att:"Tite-Loc Plus clips, 2 #10 x 1-1/2 in pancake head per clip, 3/16 in past sheathing, 180 deg seam",interp:true,rows:[{s:36,m:59.75,x:"Deck nails 6 in o.c."},{s:24,m:114.25,x:"Deck nails 6 in o.c."},{s:6,m:204.25,x:"Deck nails 3 in o.c."}]},
   {k:"22-1104.06",fl:"24423.11",exp:"04/18/2028",panel:"Tite-Loc Plus",mat:"Aluminum",ga:"0.032 in",w:"12 to 18 in",deck:"Wood",slope:"1:12",unit:"clip",att:"Tite-Loc Plus clips, 2 #10 x 1-1/2 in pancake head per clip, 3/16 in past sheathing, 180 deg seam",interp:true,rows:[{s:36,m:59.75,x:"Deck nails 6 in o.c."},{s:24,m:121.75,x:"Deck nails 6 in o.c."},{s:6,m:174.25,x:"Deck nails 3 in o.c."}]},
   {k:"22-1104.07",fl:"24423.12",exp:"04/18/2028",panel:"Tite-Loc Plus",mat:"Aluminum",ga:"0.032 in",w:"12 to 18 in",deck:"Steel",slope:"2:12 (1:12 under 2020 FBC)",unit:"clip",att:"Tite-Loc Plus clips, 2 #14 x 6 in pan head per clip, 1/2 in past deck, 180 deg seam",interp:true,rows:[{s:24,m:114.25},{s:6,m:204.25}]},
   {k:"22-1104.08",fl:"24423.10",exp:"04/18/2028",panel:"Snap-Clad",mat:"Steel",ga:"24 ga",w:"12 to 18 in",deck:"Steel",slope:"2:12",unit:"clip",att:"Snap-Clad clips, #14 pan head (2 per individual clip, 8 per continuous), 1/2 in past deck",interp:false,rows:[{s:24,m:103,c:"Individual"},{s:0,m:181.75,c:"Continuous"}]},
   {k:"22-1104.09",fl:"24423.6",exp:"04/18/2028",panel:"Snap-Clad",mat:"Aluminum",ga:"0.032 in",w:"12 to 18 in",deck:"Steel",slope:"2:12",unit:"clip",att:"Snap-Clad clips, #14 pan head (2 per individual clip, 8 per continuous), 1/2 in past deck",interp:false,rows:[{s:12,m:103,c:"Individual"},{s:0,m:174.25,c:"Continuous"}]},
   {k:"22-1104.10",fl:"24423.9",exp:"04/18/2028",panel:"Snap-Clad",mat:"Steel",ga:"24 ga",w:"12 to 18 in",deck:"Wood",slope:"2:12",unit:"clip",att:"Snap-Clad clips, #10 screws (2 per individual clip, 8 per continuous), 3/16 in past sheathing",interp:true,rows:[{s:36,m:56,c:"Individual"},{s:24,m:95.5,c:"Individual"},{s:6,m:116,c:"Individual"},{s:0,m:144.25,c:"Continuous"}]},
   {k:"22-1104.11",fl:"24423.7",exp:"04/18/2028",panel:"Snap-Clad",mat:"Aluminum",ga:"0.032 in",w:"12 to 18 in",deck:"Wood",slope:"2:12",unit:"clip",att:"Snap-Clad individual clips, 2 #10 pancake head per clip, 3/16 in past sheathing",interp:true,rows:[{s:24,m:86},{s:6,m:153.5}]},
   {k:"22-1104.12",fl:"24423.8",exp:"04/18/2028",panel:"Snap-Clad",mat:"Aluminum",ga:"0.040 in",w:"12 to 18 in",deck:"Wood",slope:"2:12",unit:"clip",att:"Snap-Clad individual clips, 2 #10 pancake head per clip, 3/16 in past sheathing; deck nails 8d x 2 in ring shank",note:"New construction 19/32 in deck only",interp:true,rows:[{s:24,m:110.5,x:"Deck nails 6 in o.c."},{s:6,m:174.25,x:"Deck nails 3 in o.c."}]},
   {k:"22-1104.13",fl:"24423.5",exp:"04/18/2028",panel:"PAC-150",mat:"Steel",ga:"24 ga",w:"12 to 20 in",deck:"Wood",slope:"1:12",unit:"clip",att:"PAC-150 fixed or sliding clip, 2 #10 x 1-1/2 in pancake head per clip (sliding clip: outer holes), 3/16 in past sheathing",interp:false,rows:[{s:36,m:71,x:"180 deg seam"},{s:24,m:69.25,x:"90 or 180 deg seam"},{s:12,m:136.75,x:"180 deg seam"},{s:6,m:114.25,x:"90 or 180 deg seam"}]},
   {k:"22-1104.14",fl:"24423.4",exp:"04/18/2028",panel:"PAC-150",mat:"Aluminum",ga:"0.032 in",w:"12 to 20 in",deck:"Wood",slope:"1:12",unit:"clip",att:"PAC-150 fixed or sliding clip, 2 #10 x 1-1/2 in pancake head per clip (sliding clip: outer holes), 3/16 in past sheathing",interp:false,rows:[{s:36,m:67.25,x:"180 deg seam"},{s:24,m:69.25,x:"90 or 180 deg seam"},{s:12,m:166.75,x:"180 deg seam"},{s:6,m:99.25,x:"90 or 180 deg seam"}]},
   {k:"22-1104.15",fl:"24423.3",exp:"04/18/2028",panel:"Edge-Loc 1.0",mat:"Steel",ga:"24 ga",w:"16 in",deck:"Wood",slope:"2:12",unit:"screw",att:"#10-13 x 1 in pancake head screws, 3/16 in past sheathing",interp:true,rows:[{s:16,m:59.75},{s:6.75,m:101}]}
  ];
  const A = [];
  NOA.forEach(n=>{
    const base = {panel:n.panel,mat:n.mat,ga:n.ga,w:n.w,deck:n.deck,slope:n.slope,unit:n.unit,att:n.att,note:n.note,ul:n.deck==="Wood"?W_UL:S_UL,deckSpec:n.deck==="Wood"?W_DECK:S_DECK,rows:n.rows};
    A.push({...base,hz:"HVHZ",src:"NOA "+n.k,exp:n.exp,interp:false,noa:true});
    A.push({...base,hz:"NON",src:"FL24423."+n.fl.split(".")[1]+" (NOA "+n.k+")",exp:n.exp,interp:n.interp,noa:true});
  });
  [["Steel","24 ga",134.75,161],["Aluminum","0.032 in",108.5,221]].forEach(([mat,ga,a,b],i)=>{
    const it = {panel:"PAC-150",mat,ga,w:"18 in max",deck:"Steel",unit:"clip",att:"24 ga steel clips 2 in long, 2 #12 PHSM screws per clip into B deck, mechanical seam",deckSpec:"22 ga steel B deck",ul:"Per approval install instructions",rows:[{s:24,m:a},{s:6,m:b}],exp:"Approved 08/11/2026"};
    A.push({...it,hz:"HVHZ",src:"FL48166."+(i*2+1)+"/."+(i*2+2)}); A.push({...it,hz:"NON",src:"FL48166."+(i*2+1)+"/."+(i*2+2)});
  });
  const s6 = (arr,start=6)=>arr.map((m,i)=>({s:start+6*i,m}));
  const FLW = o=>A.push({hz:"NON",deck:"Wood",unit:"clip",deckSpec:W_DECK,ul:"Per approval install details",exp:"Approved 12/13/2023",...o});
  FLW({src:"FL32994.1",panel:"PAC-150",mat:"Aluminum",ga:"0.032 in",w:"12 to 20 in (values at 20 in)",att:"PAC-150 clips, 2 screws per clip, 90 deg seam",rows:s6([99.3,89.3,79.3,69.3])});
  FLW({src:"FL32994.2",panel:"PAC-150",mat:"Aluminum",ga:"0.032 in",w:"12 to 20 in (values at 20 in)",att:"PAC-150 clips, 2 screws per clip, 180 deg seam",rows:s6([166.8,142.8,118.9,94.9,71.0],12)});
  FLW({src:"FL32994.3",panel:"PAC-150",mat:"Steel",ga:"24 ga",w:"12 to 20 in (values at 20 in)",att:"PAC-150 clips, 2 screws per clip, 90 deg seam",rows:s6([114.3,99.3,84.3,69.3])});
  FLW({src:"FL32994.4",panel:"PAC-150",mat:"Steel",ga:"24 ga",w:"12 to 20 in (values at 20 in)",att:"PAC-150 clips, 2 screws per clip, 180 deg seam",rows:s6([136.8,122.2,107.6,93.1,78.5],12)});
  FLW({src:"FL32994.5",panel:"Snap-Clad",mat:"Aluminum",ga:"0.032 in",w:"12 to 18 in (values at 18 in)",att:"Snap-Clad clips, 2 screws per clip",rows:s6([153.5,135.5,117.5,99.5,81.5,63.5])});
  FLW({src:"FL32994.6",panel:"Snap-Clad",mat:"Aluminum",ga:"0.040 in",w:"12 to 18 in (values at 18 in)",att:"Snap-Clad clips, 2 screws per clip",rows:s6([174.2,158.1,141.9,128.8,109.6,93.5])});
  FLW({src:"FL32994.7",panel:"Snap-Clad",mat:"Steel",ga:"24 ga",w:"12 to 18 in (values at 18 in)",att:"Snap-Clad clips, 2 screws per clip",rows:s6([144.5,128.1,111.9,95.8,79.6,63.5])});
  FLW({src:"FL32994.8",panel:"Tite-Loc Plus",mat:"Aluminum",ga:"0.032 in",w:"12 to 18 in (values at 18 in)",att:"Tite-Loc Plus clips, 2 screws per clip",rows:s6([174.2,159.2,144.2,129.2,96.4,63.5])});
  FLW({src:"FL32994.9",panel:"Tite-Loc Plus",mat:"Steel",ga:"24 ga",w:"12 to 18 in (values at 18 in)",att:"Tite-Loc Plus clips, 2 screws per clip",rows:s6([204.5,176.3,148.1,119.9,91.7,63.5])});
  [["S1","Aluminum","0.032 in","Continuous",78,140.4],["S2","Aluminum","0.032 in","Individual",28.6,65],["S3","Aluminum","0.040 in","Continuous",91,127.15],["S4","Aluminum","0.040 in","Individual",38.75,78],
   ["S5","Steel","24 ga","Continuous",98.8,119.85],["S6","Steel","24 ga","Individual",33.8,65],["S7","Steel","22 ga","Continuous",91,147.95],["S8","Steel","22 ga","Individual",46.85,72.8]].forEach((r,i)=>{
    A.push({hz:"NON",src:"FL32994."+(10+i),panel:"T-250",mat:r[1],ga:r[2],w:"16 in",deck:"Other",unit:r[3]==="Continuous"?"screw":"clip",att:r[3]==="Continuous"?"Continuous clips; spacing shown is screw spacing":"Individual clips",exp:"Approved 12/13/2023",deckSpec:"Not stated in FL summary, see T-250 install details",ul:"Per approval install details",rows:[{s:60,m:r[4]},{s:24,m:r[5]}]});
  });
  const SP = o=>A.push({hz:"NON",deck:"Purlin",unit:"span",deckSpec:"Purlins / open framing, panel spans between supports",ul:"Per approval install details",...o});
  const ft = pairs=>pairs.map(([f,m])=>({s:f*12,m}));
  SP({src:"FL32994.18",panel:"7.2 Panel",mat:"Steel",ga:"24 ga",w:"36 in",att:"Exposed fastened, per install details (SF 2.0 included)",exp:"Approved 12/13/2023",rows:ft([[2,159.7],[3,132.7],[4,105.8],[5,78.85]])});
  SP({src:"FL32994.19",panel:"7.2 Panel",mat:"Aluminum",ga:"0.032 in",w:"36 in",att:"Exposed fastened, per install details (SF 2.0 included)",exp:"Approved 12/13/2023",rows:ft([[2,104.05],[3,89.7],[4,75.4],[5,61.15]])});
  SP({src:"FL32994.20/.21",panel:"7.2 Panel",mat:"Aluminum",ga:"0.050 in",w:"36 in",att:"Exposed fastened, per install details (SF 2.0 included)",exp:"Approved 12/13/2023",rows:ft([[1,192.1],[2,162.2],[3,132.4],[4,102.5],[5,72.75],[7,57.2],[8,48.5],[9,39.85],[10,31.2]])});
  SP({src:"FL35396.1",panel:"Corrugated 2.67 x 7/8",mat:"Steel",ga:"24 ga",w:"Per profile",att:"Exposed fastened, per install details",exp:"Approved 12/13/2023",rows:ft([[2,159.8],[5,78.6]])});
  SP({src:"FL35396.1",panel:"Corrugated 2.67 x 7/8",mat:"Aluminum",ga:"0.032 in",w:"Per profile",att:"Exposed fastened, per install details",exp:"Approved 12/13/2023",rows:ft([[2,156.4],[5,47.1]])});
  SP({src:"FL35396.6",panel:"M-36",mat:"Steel",ga:"24 ga",w:"36 in",att:"Exposed fastened, more spans in load tables",exp:"Approved 12/13/2023",rows:ft([[1,120],[5,80]])});
  SP({src:"FL35396.6",panel:"M-36",mat:"Aluminum",ga:"0.032 in",w:"36 in",att:"Exposed fastened, more spans in load tables",exp:"Approved 12/13/2023",rows:ft([[1,107],[5,70]])});
  [["24 ga","Steel",159.1,49.5],["22 ga","Steel",154.1,52.8],["0.032 in","Aluminum",143.2,28.8],["0.040 in","Aluminum",143.2,49.7]].forEach(r=>
    SP({src:"FL35396.9",panel:"R-36",mat:r[1],ga:r[0],w:"36 in",att:"Exposed fastened, more spans in load tables",exp:"Approved 12/13/2023",rows:ft([[2,r[2]],[5,r[3]]])}));
  [["Steel","24 ga","18 in",[[60,31.8],[24,99.4]]],["Aluminum","0.032 in","16 in",[[60,23.6],[24,57.4]]],["Aluminum","0.032 in","18 in",[[60,21],[24,52.2]]],["Aluminum","0.040 in","18 in",[[60,56],[12,202.5]]]].forEach((r,i)=>
    A.push({hz:"NON",src:"FL5562."+(i+1),panel:"Tite-Loc Plus",mat:r[0],ga:r[1],w:r[2],deck:"Purlin",unit:"clip",att:"Tite-Loc Plus clips to 16 ga min purlins",deckSpec:"16 ga min purlins",ul:"Per approval install details",exp:"Approved 10/17/2023",rows:r[3].map(([s,m])=>({s,m}))}));
  const FD = {ul:"Per approval install details",exp:"Approved 12/13/2023",hz:"NON",unit:"clip",panel:"Tite-Loc Plus",att:"Tite-Loc Plus clips"};
  A.push({...FD,src:"FL35396.12",mat:"Aluminum",ga:"0.040 in",w:"12 in",deck:"Other",deckSpec:"Not stated in FL summary, see install details",rows:[{s:24,m:107.9},{s:12,m:146.9},{s:6,m:152.1}]});
  A.push({...FD,src:"FL35396.12",mat:"Aluminum",ga:"0.040 in",w:"16 in",deck:"Other",deckSpec:"Not stated in FL summary, see install details",rows:[{s:24,m:76.7},{s:12,m:87.15},{s:6,m:105.3}]});
  A.push({...FD,src:"FL35396.13",mat:"Aluminum",ga:"0.040 in",w:"12 in",deck:"Steel",att:"Tite-Loc Plus clips to 22 ga B deck",deckSpec:"22 ga steel B deck",rows:[{s:48,m:52.5},{s:12,m:160.95}]});
  A.push({...FD,src:"FL35396.14",mat:"Steel",ga:"22 ga",w:"12 in",deck:"Steel",att:"Tite-Loc Plus clips to 22 ga B deck",deckSpec:"22 ga steel B deck",rows:[{s:48,m:56},{s:6,m:186.4}]});
  A.push({...FD,src:"FL35396.15",mat:"Steel",ga:"24 ga",w:"18 in",deck:"Steel",att:"Tite-Loc Plus clips to 22 ga B deck",deckSpec:"22 ga steel B deck",rows:[{s:48,m:30},{s:6,m:78.5}]});
  A.push({...FD,src:"FL35396.16",mat:"Aluminum",ga:"0.032 in",w:"16 in",deck:"Wood",deckSpec:"19/32 in min plywood",rows:[{s:24,m:61.1},{s:12,m:74.1}]});
  const ONE = o=>A.push({hz:"NON",unit:"clip",ul:"Per approval install details",exp:"Approved 12/13/2023",...o});
  ONE({src:"FL35396.3",panel:"Edge-Loc 1.0",mat:"Aluminum",ga:"0.032 in",w:"16 in",deck:"Wood",deckSpec:"1/2 in min plywood",att:"Per install details",rows:[{s:null,m:52.5}]});
  ONE({src:"FL35396.10",panel:"Snap-Clad Copper",mat:"Copper",ga:"16 oz",w:"16 in",deck:"Wood",deckSpec:"19/32 in APA rated plywood, joints sealed",att:"Stainless clips, 2 #10-16 x 1 in pancake head SS screws per clip",rows:[{s:24,m:52.5}]});
  ONE({src:"FL35396.4",panel:"Large Precision Tile",mat:"Aluminum",ga:"0.032 in",w:"14.5 in",deck:"Other",deckSpec:"See install details",att:"Per install details",rows:[{s:null,m:202}]});
  ONE({src:"FL35396.5",panel:"Large Precision Tile",mat:"Steel",ga:"24 ga",w:"14.5 in",deck:"Other",deckSpec:"See install details",att:"Per install details",rows:[{s:null,m:248}]});
  ONE({src:"FL35396.7",panel:"Precision Diamond Tile",mat:"Aluminum",ga:"0.032 in",w:"7.25 in",deck:"Other",deckSpec:"See install details",att:"Per install details",rows:[{s:null,m:217}]});
  ONE({src:"FL35396.8",panel:"Precision Diamond Tile",mat:"Steel",ga:"24 ga",w:"7.25 in",deck:"Other",deckSpec:"See install details",att:"Per install details",rows:[{s:null,m:243}]});
  ONE({src:"FL35396.11",panel:"Snap-On Batten",mat:"Steel",ga:"24 ga",w:"Per profile",deck:"Other",deckSpec:"Full deck, see install details",att:"Concealed clips with snap on batten cap",rows:[{s:12,m:41.6}]});
  ONE({src:"FL35396.11",panel:"Snap-On Batten",mat:"Aluminum",ga:"0.032 in",w:"Per profile",deck:"Other",deckSpec:"Full deck, see install details",att:"Concealed clips with snap on batten cap",rows:[{s:12,m:41.3}]});
  ONE({src:"FL47183.1",panel:"Insulated Metal Roof Panel",mat:"Steel",ga:"Per PEER",w:"Per PEER",deck:"Other",deckSpec:"Refer to PEER Section 5",att:"Per evaluation report",exp:"Approved 02/11/2025",rows:[{s:null,m:57.3}]});
  A.forEach((a,i)=>{ a.key = a.src + "|" + a.panel + "|" + a.mat + "|" + a.ga + "|" + a.w + "|" + i; });
  return A;
})();
const MT_TOP = ["Tite-Loc Plus","Snap-Clad","PAC-150"];
const MT_PANELS = [...new Set(MT.map(a=>a.panel))].sort((x,y)=>{ const i = MT_TOP.indexOf(x), j = MT_TOP.indexOf(y); return (i<0?9:i) - (j<0?9:j) || x.localeCompare(y); }).concat(["All panels"]);

function mtIs(v){ return /^Metal/.test((v||{}).RSYS || ""); }
function mtHz(job){ return /HVHZ|Broward|Miami/i.test((job||{}).B7 || "") ? "HVHZ" : "NON"; }
function mtFmt(a, r){
  if(!r) return "Exceeds approval";
  if(r.s === null) return "Per install details";
  if(r.s === 0) return "Continuous clip";
  if(a.unit === "span") return "Max span " + (r.s/12) + " ft";
  return (Number.isInteger(r.s) ? r.s : r.s.toFixed(2)) + " in o.c. " + (a.unit === "screw" ? "screws" : "clips") + (r.c === "Individual" ? " (individual)" : "");
}
function mtShort(a, r){ return !r ? "Exceeds" : r.s === null ? "Per details" : r.s === 0 ? "Continuous" : a.unit === "span" ? (r.s/12) + " ft span" : (Number.isInteger(r.s) ? r.s : r.s.toFixed(2)) + '" o.c.'; }
function mtMinSlope(a){ if(!a.slope) return null; const m = [...a.slope.matchAll(/(\d+(?:\.\d+)?)\s*"?\s*:\s*12/g)].map(x=>+x[1]); return m.length ? Math.min(...m) : null; }
/* the widest listed spacing whose MDP meets P; with interpolation on (non HVHZ, FL24423 only), the spacing between two listed rows, rounded down to the inch */
function mtBest(a, P, interp){
  const rank = r => r.s === null ? -1 : r.s === 0 ? -0.5 : r.s;
  let pick = null;
  a.rows.filter(r=>r.m >= P).forEach(r=>{ if(!pick || rank(r) > rank(pick) || (rank(r) === rank(pick) && r.m > pick.m)) pick = r; });
  if(!pick) return null;
  let out = {...pick, interp:false};
  if(a.hz === "NON" && a.interp && interp && pick.s > 0){
    const wider = a.rows.filter(r=>r.s > 0 && (r.c||"") === (pick.c||"")).sort((x,y)=>x.s - y.s).find(r=>r.s > pick.s);
    if(wider && wider.m < P && pick.m > wider.m){ const sf = Math.floor(pick.s + (pick.m - P)*(wider.s - pick.s)/(pick.m - wider.m)); if(sf > pick.s) out = {...pick, s:sf, interp:true, m:P}; }
  }
  return out;
}
/* zone pressures for a metal roof: the calculator's ASD zone pressures (up to 7 degrees), or the GCp entered for steeper roofs */
function mtZones(r, calc){
  const v = r.v || {}, steep = slopeNum(v.SLOPE) > SLOPE_MAX + 1e-9;
  if(steep){
    const qh = +calcVal("Wind Calc","B25"), kd = +calcVal("Wind Calc","B22"), gi = +calcVal("Wind Calc","B24");
    return {steep:true, qh, zones: ["Zone 1","Zone 2","Zone 3"].map((n, i)=>{ const g = parseFloat(v["MG"+(i+1)]); return g < 0 && qh > 0 ? {n, z:i+1, g, P: Math.abs(0.6*qh*kd*(g - gi)), area:null} : null; }).filter(Boolean)};
  }
  const A = calc && calc.zoneArea, pa = i => { const t = calc && calc.press && calc.press[i+1] ? parseFloat(String(calc.press[i+1][5]).replace(/,/g, "")) : NaN; return isFinite(t) ? t : null; };
  const zones = [18,19,20,21].map((row, i)=>{ const p = calcVal(IN_S, "B"+row); if(typeof p !== "number") return null;
    const area = A ? A[i] : pa(i); if(area != null && !(area > 0.5)) return null;
    return {n: ["Zone 1'","Zone 1","Zone 2","Zone 3"][i], z:i, P:Math.abs(p), area}; }).filter(Boolean);
  return {steep:false, zones};
}
/* rank the approvals for this roof; keep the picked one (v.MPICK) when it still meets every zone */
function mtRun(r, calc, job){
  const v = r.v || {}, Z = mtZones(r, calc), hz = mtHz(job), interp = /^Yes/.test(v.MINT||""), all = /^Yes/.test(v.MALL||"");
  const deck = MT_DECK_K[Math.max(0, MT_DECK.indexOf(v.MDECK || MT_DECK[0]))], mat = v.MMAT || "Any", pan = v.MPAN || MT_PANELS[0], sl = slopeNum(v.SLOPE);
  const pool = MT.filter(a=>a.hz === hz && (a.noa || all) && (deck === "All" || a.deck === deck) && (mat === "Any" || a.mat === mat) && (pan === "All panels" || a.panel === pan));
  const sk = q => q && q.r ? (q.r.s === null ? -1 : q.r.s === 0 ? -0.5 : q.r.s) : -9;
  const res = pool.map(a=>{ const z = Z.zones.map(q=>({...q, r:mtBest(a, q.P, interp)})); const ms = mtMinSlope(a), slopeBad = ms != null && sl < ms - 1e-9;
    return {a, z, ms, slopeBad, pass: z.length > 0 && z.every(q=>q.r) && !slopeBad}; });
  const fld = x => sk(x.z.find(q=>/1'|Zone 1$/.test(q.n)) || x.z[0]);
  res.sort((x,y)=>(y.pass - x.pass) || (fld(y) - fld(x)) || (sk(y.z[y.z.length-1]) - sk(x.z[x.z.length-1])));
  const pass = res.filter(x=>x.pass), fail = res.filter(x=>!x.pass);
  const sel = pass.find(x=>x.a.key === v.MPICK) || pass[0] || null;
  const pw = parseFloat(v.MPW) > 0 ? parseFloat(v.MPW) : 16;
  if(sel) sel.z.forEach(q=>{ q.count = q.r && q.r.s > 0 && sel.a.unit !== "span" && q.area ? Math.ceil(q.area*144/(pw*q.r.s)) : null; });
  return {hz, interp, steep:Z.steep, qh:Z.qh, zones:Z.zones, pool:pool.length, pass, fail, sel, pw, maxP: Z.zones.length ? Math.max(...Z.zones.map(z=>z.P)) : 0};
}
/* metal roof results in place of the single-ply approvals */
function mtRender(r){
  const m = r.calc && r.calc.metal, E = s => esc(String(s == null ? "" : s));
  ["calcAsm","calcPat","calcSpec","calcWar","calcZones"].forEach(id=>{ const el = $(id); if(el) el.innerHTML = ""; });
  if(!m){ return; }
  const unit = m.sel && m.sel.a.unit === "screw" ? "screws" : "clips";
  $("calcStatus").className = "cstat " + (m.sel ? "ok" : "warn");
  $("calcStatus").innerHTML = m.zones.length ? `<b>${m.pass.length} PAC CLAD approval${m.pass.length === 1 ? "" : "s"} meet every zone.</b><span>${m.hz === "HVHZ" ? "HVHZ: Miami-Dade NOA values only, no interpolation" : "Non HVHZ"} · highest ASD ${m.maxP.toFixed(1)} psf · ${m.pool} checked</span>`
    : `<b>${m.steep ? "Enter the GCp for each zone (Zone 1, 2 and 3) to get clip spacing." : "Finish the inputs to get clip spacing."}</b><span>${m.steep ? "Over 7 degrees, ASCE 7-22 Fig. 30.3-2B to 2I set GCp by roof type (gable or hip) and angle. Use the 10 sf value." : ""}</span>`;
  const windBar = `<div class="wbar"><span><b>${E(calcVal("Wind Calc","B10"))} mph</b> ultimate</span><span>Exposure ${E(calcVal(IN_S,"B8"))}</span><span>h ${E(calcVal(IN_S,"B10"))} ft</span>${m.zones.map(z=>`<span>${E(z.n)}: <b>${z.P.toFixed(1)} psf</b></span>`).join("")}</div>`;
  const fx = n => Math.round(n).toLocaleString("en-US");
  const zrow = s => s ? `<div class="xwrap"><table class="xtab mt"><thead><tr class="h"><th>Zone</th><th>ASD psf</th><th>Max ${unit === "screws" ? "screw" : "clip"} spacing</th><th>Also required</th><th>Area sf</th><th>Est. ${unit}</th></tr></thead><tbody>${s.z.map(q=>`<tr><td class="b">${E(q.n)}</td><td>${q.P.toFixed(1)}</td><td class="b">${E(mtFmt(s.a, q.r))}${q.r && q.r.interp ? " (interpolated)" : ""}</td><td>${E(q.r && q.r.x || "")}</td><td>${q.area != null ? fx(q.area) : ""}</td><td>${q.count != null ? fx(q.count) : q.r && q.r.s === 0 ? "Continuous" : ""}</td></tr>`).join("")}</tbody></table></div>` : "";
  const list = (L, ok) => L.map(x=>`<tr class="${m.sel && x.a.key === m.sel.a.key ? "on" : ""}" ${ok ? `data-k="${E(x.a.key)}"` : ""}><td class="rk">${ok ? `<input type="radio" name="mtPick" ${m.sel && x.a.key === m.sel.a.key ? "checked" : ""} aria-label="Use ${E(x.a.panel)}">` : ""}</td><td class="b">${E(x.a.panel)} · ${E(x.a.mat)} ${E(x.a.ga)}</td><td>${E(x.a.src)}</td><td>${E(x.a.w)}</td>${x.z.map(q=>`<td>${E(mtShort(x.a, q.r))}</td>`).join("")}<td>${x.slopeBad ? "Slope below " + x.ms + ":12 min" : ok ? "Meets every zone" : "Does not meet"}</td></tr>`).join("");
  const head = `<thead><tr class="h"><th></th><th>Panel</th><th>Approval</th><th>Width</th>${m.zones.map(z=>`<th>${E(z.n)}</th>`).join("")}<th>Result</th></tr></thead>`;
  $("calcTop").innerHTML = windBar + (m.zones.length ? (m.pass.length ? `<div class="xwrap"><table class="xtab mt">${head}<tbody>${list(m.pass, true)}</tbody></table></div><p class="hint">Widest spacing first. Click a row to use that approval.</p>`
      : `<div class="missing">${m.fail.length && m.fail.every(x=>x.slopeBad) ? "The roof slope (" + E((r.v||{}).SLOPE || "1/4:12") + ") is below the minimum slope of every approval checked (1:12 or 2:12). Check the roof slope." : "No PAC CLAD approval meets these pressures with this panel, material and deck. Try another deck, material or panel."}</div>`)
    + (m.fail.length ? `<details class="mtfail"><summary>Does not meet (${m.fail.length})</summary><div class="xwrap"><table class="xtab mt">${head}<tbody>${list(m.fail, false)}</tbody></table></div></details>` : "") : "");
  $("calcTop").querySelectorAll("tr[data-k]").forEach(tr=>tr.onclick=()=>{ CALC.roofs[CALC.active].v.MPICK = tr.dataset.k; calcRunActive(true); });
  const s = m.sel;
  $("calcWar").innerHTML = s ? `<div class="xpan"><div class="xh">${E(s.a.panel)} · ${E(s.a.mat)} ${E(s.a.ga)} · ${E(s.a.src)}</div><div class="xb">${zrow(s)}
    <table class="kv"><tr><td>Panel width</td><td>${E(s.a.w)}${s.a.slope ? " · min slope " + E(s.a.slope) : ""}</td></tr><tr><td>Attachment</td><td>${E(s.a.att)}</td></tr><tr><td>Deck</td><td>${E(s.a.deckSpec)}</td></tr><tr><td>Underlayment</td><td>${E(s.a.ul)}</td></tr>${s.a.note ? `<tr><td>Note</td><td>${E(s.a.note)}</td></tr>` : ""}<tr><td>Approval date</td><td>${E(/Approved/.test(s.a.exp||"") ? s.a.exp : "NOA expires " + (s.a.exp||""))}</td></tr></table>
    <p class="hint">Clip counts: zone area ÷ (panel width ${E(m.pw)} in × spacing). Estimate only, no waste, edges or ends. Deck nailing 8d ring shank at 6 in o.c. minimum unless the row says tighter.</p></div></div>` : "";
  { const g = r.calc.grid; const lab = m.zones.map(z=>z.n + (s ? ": " + mtShort(s.a, s.z.find(q=>q.n === z.n).r) : "")).join(" · ");
    $("calcPlan").innerHTML = !m.steep && g ? `<div class="xpan"><div class="xh">ROOF ZONES AND CLIP SPACING</div><div class="xb"><div class="zlay mt"><div class="zleg"><b>${E(lab)}</b>${m.zones.map(z=>`<span style="--z:${["#F2F2F2","#F8CBAD","#C6E0B4","#A6A6A6"][z.z]};--zt:#14202e">${E(z.n)}${z.area != null ? " · " + fx(z.area) + " sf" : ""}</span>`).join("")}</div>${zoneSvg(g)}</div></div></div>`
      : m.steep ? `<div class="xpan"><div class="xh">ROOF ZONES</div><div class="xb"><p class="hint" style="margin:0">Over 7 degrees: zones for gable and hip roofs are not drawn. Use the table.</p></div></div>` : ""; }
  $("calcDraw").innerHTML = "";
}
/* Summary PDF for a metal roof (one page) */
async function mtPdf(c){
  const m = c.metal, s = m && m.sel;
  const doc = await PDFDocument.create();
  const F = await doc.embedFont(StandardFonts.Helvetica), FB = await doc.embedFont(StandardFonts.HelveticaBold);
  const W = 612, H = 792, M = 30, CW = W - 2*M, page = doc.addPage([W,H]);
  const hex = h => rgb(parseInt(h.slice(0,2),16)/255, parseInt(h.slice(2,4),16)/255, parseInt(h.slice(4,6),16)/255);
  const C = {dark:hex("1F2A36"), blue:hex("0B4F9C"), line:hex("B8C4D0"), grey:hex("5F6B7A"), white:rgb(1,1,1), z:[hex("F2F2F2"),hex("F8CBAD"),hex("C6E0B4"),hex("A6A6A6")]};
  let y = H - M;
  const T = (t,x,yy,f=F,sz=7.5,col=INK)=>{ t = clean(t); if(t) page.drawText(t,{x,y:yy,size:sz,font:f,color:col}); };
  const fit = (t,f,sz,w)=>{ t = clean(t); while(t && f.widthOfTextAtSize(t,sz) > w) t = t.slice(0,-1); return t; };
  const band = t=>{ page.drawRectangle({x:M,y:y-13,width:CW,height:13,color:C.dark}); T(t,M+5,y-9.5,FB,8,C.white); y -= 15; };
  const cell = (x,yy,w,h,fill)=>page.drawRectangle({x,y:yy-h,width:w,height:h,color:fill||C.white,borderColor:C.line,borderWidth:.4});
  const row = (cols, ws, h, f, fill)=>{ let x = M; cols.forEach((t,i)=>{ cell(x,y,ws[i],h,fill); const ls = wrap(String(t??""), f, 7, ws[i]-6).slice(0, Math.max(1, Math.floor((h-3)/8))); ls.forEach((l,k)=>T(l,x+3,y-8.5-k*8,f,7)); x += ws[i]; }); y -= h; };
  try{ const cm = await doc.embedPng(await fetchBytes("img/compass_h.png")); const ch = 30; page.drawImage(cm,{x:W-M-ch*cm.width/cm.height,y:y-31,width:ch*cm.width/cm.height,height:ch}); }catch(e){ console.warn(e); }
  T(fit(c.project || "Metal Roof Summary", FB, 15, 380), M, y-16, FB, 15, C.blue);
  T(fit(roofTag(c) + (c.location ? " · " + c.location : ""), F, 8.5, 380), M, y-29, F, 8.5, INK);
  y -= 40;
  page.drawRectangle({x:M,y:y-14,width:CW,height:14,color:C.blue}); T("Metal Roof Summary  |  PAC CLAD  |  ASCE 7-22  |  Florida Building Code 8th Ed. (2023)",M+5,y-10,FB,8.5,C.white);
  { const dt = new Date().toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}); T(dt,W-M-5-F.widthOfTextAtSize(dt,8),y-10,F,8,C.white); } y -= 20;
  band("PROJECT INFORMATION");
  const info = (c.info||[]).filter(p=>!["Approval","Velocity pressure qh","Adjoining roof edges","Zone layout"].includes(p[0]));
  info.unshift(["Approval", s ? s.a.src + " (" + (m.hz === "HVHZ" ? "HVHZ" : "non HVHZ") + ")" : "None meets every zone"]);
  for(let i=0;i<info.length;i+=2){ const a = info[i], b = info[i+1] || ["",""]; row([a[0], a[1], b[0], b[1]], [CW*0.18, CW*0.32, CW*0.18, CW*0.32], 12, F); }
  y -= 6; band("ASSEMBLY");
  if(s){ [["Panel", s.a.panel + " · " + s.a.mat + " " + s.a.ga + " · width " + s.a.w + (s.a.slope ? " · min slope " + s.a.slope : "")], ["Attachment", s.a.att], ["Deck", s.a.deckSpec], ["Underlayment", s.a.ul]].concat(s.a.note ? [["Note", s.a.note]] : [])
      .forEach(([k,v])=>{ const n = wrap(clean(v), F, 7, CW*0.82-6).length; row([k, v], [CW*0.18, CW*0.82], Math.max(12, n*8+4), F); }); }
  else row(["No PAC CLAD approval meets every zone with this panel, material and deck."], [CW], 12, F);
  y -= 6; band("CLIP SPACING BY ROOF ZONE (ASD)");
  const unit = s && s.a.unit === "screw" ? "screws" : "clips", ws = [CW*0.14, CW*0.12, CW*0.26, CW*0.22, CW*0.12, CW*0.14];
  row(["Zone","ASD psf","Max " + (unit === "screws" ? "screw" : "clip") + " spacing","Also required","Area sf","Est. " + unit], ws, 12, FB, hex("DDEBF7"));
  const fx = n => Math.round(n).toLocaleString("en-US");
  (s ? s.z : m.zones.map(z=>({...z, r:null}))).forEach(q=>row([q.n, q.P.toFixed(1), s ? mtFmt(s.a, q.r) + (q.r && q.r.interp ? " (interpolated)" : "") : "", q.r && q.r.x || "", q.area != null ? fx(q.area) : "", q.count != null ? fx(q.count) : q.r && q.r.s === 0 ? "Continuous" : ""], ws, 12, F));
  if(s) { T("Clip counts: zone area / (panel width " + m.pw + " in x spacing). Estimate only, no waste, edges or ends.", M, y-9, F, 6.5, C.grey); y -= 14; } else y -= 4;
  const g = c.grid;
  if(g && !m.steep){ y -= 2; band("ROOF ZONES (DRAWN TO SCALE)");
    const sc = Math.min(CW/g.nc, Math.max(60, y - 150)/g.nr), w = sc*g.nc, h = sc*g.nr, x0 = M + (CW - w)/2;
    for(let r2=0;r2<g.nr;r2++){ let j = 0; while(j < g.nc){ const z = g.cells[r2][j]; let k = j; while(k < g.nc && g.cells[r2][k] === z) k++;
      if(z != null && !isNaN(z)) page.drawRectangle({x:x0 + j*sc, y:y - (r2+1)*sc, width:(k-j)*sc + 0.2, height:sc + 0.2, color:C.z[z] || C.z[0]}); j = k; } }
    page.drawRectangle({x:x0, y:y-h, width:w, height:h, borderColor:C.grey, borderWidth:.6});
    y -= h + 6; let lx = M; m.zones.forEach(z=>{ page.drawRectangle({x:lx,y:y-8,width:9,height:8,color:C.z[z.z],borderColor:C.line,borderWidth:.4}); const t = z.n + (s ? ": " + mtShort(s.a, (s.z.find(q=>q.n === z.n)||{}).r) : ""); T(t, lx+12, y-7, F, 7); lx += 22 + F.widthOfTextAtSize(clean(t), 7); }); y -= 14; }
  const notes = ["Pressures: ASCE 7-22 C&C, ASD = 0.6 x ultimate, GCp at 10 sf, positive GCpi (worst case uplift). Same method as the single-ply calculator.",
    m.hz === "HVHZ" ? "HVHZ: Miami-Dade NOA values only. No interpolation or extrapolation (NOA limitation 2)." : "Non HVHZ: FL24423 carries the PAC CLAD NOAs statewide." + (m.interp ? " Interpolated spacing is allowed by FL24423, rounded down to the inch, using the stricter row's extras." : ""),
    "Estimating aid only. Verify against the current PAC CLAD approval, the drawings and the authority having jurisdiction. Not a substitute for the engineer of record."];
  y -= 4; notes.forEach(t=>wrap(clean(t), F, 6.5, CW).forEach(l=>{ if(y > 20){ T(l, M, y-7, F, 6.5, C.grey); y -= 8.5; } }));
  return doc;
}

/* the Carlisle / PAC CLAD switch: sets every roof of the job (new roofs follow it) */
function mtSetSys(metal){
  const sys = MT_SYS[metal ? 1 : 0]; CALC.job.RSYS = sys;
  CALC.roofs.forEach(r=>{ r.v.RSYS = sys; });
  calcRenderForm(); calcRunAll();
}
