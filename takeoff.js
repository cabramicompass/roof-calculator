/* Takeoff: edge types along the roof outline, hip / valley / ridge lines, and counted roof items (curbs, drains, boots ...).
   Stored per roof in r.v: TOE (edge types, tied to the outline), TOL (lines), TOM (items). Feet, in the outline's own frame.
   Lengths: the outline is a plan view, so rakes and sidewalls (which run up the slope) and hips and valleys are stretched by the
   roof slope; eaves, ridges, headwalls and edges are level. Hips and valleys assume equal pitch both sides (45 degrees in plan). */
const TO_EDGE = [["eave","Eave","#1a73e8"],["rake","Rake","#0d9488"],["sidewall","Sidewall","#7c3aed"],["headwall","Headwall","#b45309"],["parapet","Parapet wall","#6b7280"],["edge","Roof edge","#0b4f9c"]];
const TO_LINE = [["ridge","Ridge","#dc2626"],["hip","Hip","#ea580c"],["valley","Valley","#2563eb"]];
const TO_ITEM = [["curb","Curb","C",true],["hatch","Roof hatch","H",true],["drain","Drain","D"],["overflow","Overflow drain","O"],["boot","Pipe boot","B"],["scupper","Scupper","S"]];
const TO_TRIM = {eave:["Eave trim / drip edge","Edge metal"], rake:["Rake trim","Edge metal"], sidewall:["Sidewall flashing","Wall flashing"], headwall:["Headwall flashing","Wall flashing"], parapet:["Parapet coping","Coping / wall flashing"], edge:["Edge trim","Edge metal"], ridge:["Ridge cap","Ridge"], hip:["Hip cap","Hip"], valley:["Valley","Valley"]};
const TO = {tool:"eave", pend:null, undo:[], cw:"3", cl:"3", hover:null};
const toJ = (s, d) => { try{ const o = JSON.parse(s || "null"); return o == null ? d : o; }catch(e){ return d; } };
const toName = k => ([...TO_EDGE, ...TO_LINE, ...TO_ITEM].find(x=>x[0] === k) || [k, k])[1];
const toCol = k => ([...TO_EDGE, ...TO_LINE].find(x=>x[0] === k) || [0,0,"#9aa5b1"])[2];
/* read the takeoff for a roof: edge types (reset when the outline changes), lines, items */
function toData(v){
  const P = basePoly(v); if(!P || P.length < 3) return null;
  const e = toJ(v.TOE, null), et = e && e.k === edgeKey(P) && Array.isArray(e.t) ? P.map((_, i)=>e.t[i] || "") : P.map(()=>"");
  const L = toJ(v.TOL, []).filter(l=>Array.isArray(l) && l.length >= 5), M = toJ(v.TOM, []).filter(m=>Array.isArray(m) && m.length >= 3);
  return {P, et, L, M};
}
function toSlope(v){ const p = slopeNum(v.SLOPE) / 12; return {p, k: Math.sqrt(1 + p*p), kh: Math.sqrt(1 + p*p/2)}; }
/* totals: LF by type (plan and true length), item counts and curb / hatch flashing */
function toSum(v){
  const d = toData(v); if(!d) return null;
  const s = toSlope(v), lf = {}, add = (t, plan) => { if(!t) return; const f = /rake|sidewall/.test(t) ? s.k : /hip|valley/.test(t) ? s.kh : 1; const o = lf[t] || (lf[t] = {plan:0, lf:0}); o.plan += plan; o.lf += plan*f; };
  d.P.forEach((_, i)=>add(d.et[i], edgeLen(d.P, i)));
  d.L.forEach(l=>add(l[4], Math.hypot(l[2]-l[0], l[3]-l[1])));
  const items = {}; d.M.forEach(m=>{ const o = items[m[0]] || (items[m[0]] = {n:0, fl:0, sizes:[]}); o.n++; if(TO_ITEM.find(x=>x[0] === m[0] && x[3])){ const w = +m[3] || 0, l = +m[4] || 0; o.fl += 2*(w + l); o.sizes.push(w + "' x " + l + "'"); } });
  const plan = Math.abs(polyArea(d.P)), unset = d.et.reduce((t, x, i)=>t + (x ? 0 : edgeLen(d.P, i)), 0);
  return {d, s, lf, items, plan, sf: plan*s.k, unset, any: Object.keys(lf).length || d.M.length};
}
function toSave(r, fn){
  TO.undo.push([r.v.TOE, r.v.TOL, r.v.TOM]); if(TO.undo.length > 60) TO.undo.shift();
  fn(); ["TOE","TOL","TOM"].forEach(k=>{ if(r.v[k] === "[]" || r.v[k] === "") delete r.v[k]; });
  toRender(); try{ calcSave(); }catch(e){}
}
const toFt = n => Math.round(n).toLocaleString("en-US");
/* the plan: outline with edge types, lines and items, drawn to scale */
function toSvg(v, sm, opt){
  const o = opt || {}, d = sm.d, P = d.P; let X0 = Infinity, Y0 = Infinity, X1 = -Infinity, Y1 = -Infinity;
  P.forEach(([x,y])=>{ X0 = Math.min(X0,x); Y0 = Math.min(Y0,y); X1 = Math.max(X1,x); Y1 = Math.max(Y1,y); });
  const Wd = o.w || 720, Hd = o.h || 420, k = Math.min(Wd/((X1-X0)||1), Hd/((Y1-Y0)||1)), pad = 28, T = ([x,y]) => [pad + (x-X0)*k, pad + (y-Y0)*k], f = n => (+n).toFixed(1);
  TO.view = {k, pad, X0, Y0};
  const path = P.map(T).map((q,i)=>(i?"L":"M")+f(q[0])+" "+f(q[1])).join(" ") + " Z";
  const edges = P.map((a,i)=>{ const A = T(a), B = T(P[(i+1)%P.length]), t = d.et[i], L = edgeLen(P, i), mx = (A[0]+B[0])/2, my = (A[1]+B[1])/2;
    return `<g class="toe" data-e="${i}"><line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="transparent" stroke-width="18"/><line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${t ? toCol(t) : "#9aa5b1"}" stroke-width="${t ? 5 : 3}" stroke-linecap="round"${t ? "" : ' stroke-dasharray="6 5"'}/>${L*k > 46 ? `<text x="${f(mx)}" y="${f(my)}" dy="-7" text-anchor="middle" font-size="11" font-weight="700" fill="${t ? toCol(t) : "#5f6b7a"}" paint-order="stroke" stroke="#fff" stroke-width="3">${esc((t ? toName(t) + " " : "") + Math.round(L) + "'")}</text>` : ""}</g>`; }).join("");
  const lines = d.L.map((l,i)=>{ const A = T([l[0],l[1]]), B = T([l[2],l[3]]); return `<g class="tol" data-l="${i}"><line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="transparent" stroke-width="14"/><line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(B[0])}" y2="${f(B[1])}" stroke="${toCol(l[4])}" stroke-width="4" stroke-linecap="round"/></g>`; }).join("");
  const items = d.M.map((m,i)=>{ const [x,y] = T([m[1], m[2]]), it = TO_ITEM.find(q=>q[0] === m[0]) || [m[0], m[0], "?"];
    if(it[3]){ const w = Math.max(10, (+m[3]||0)*k), h = Math.max(10, (+m[4]||0)*k); return `<g class="tom" data-m="${i}"><rect x="${f(x-w/2)}" y="${f(y-h/2)}" width="${f(w)}" height="${f(h)}" fill="#fff4c2" stroke="#8a5a00" stroke-width="2"/><text x="${f(x)}" y="${f(y+4)}" text-anchor="middle" font-size="11" font-weight="700" fill="#8a5a00">${it[2]}</text></g>`; }
    return `<g class="tom" data-m="${i}"><circle cx="${f(x)}" cy="${f(y)}" r="8" fill="${m[0] === "drain" ? "#1a73e8" : m[0] === "overflow" ? "#0d9488" : m[0] === "scupper" ? "#7c3aed" : "#374151"}" stroke="#fff" stroke-width="1.5"/><text x="${f(x)}" y="${f(y+3.5)}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${it[2]}</text></g>`; }).join("");
  const pend = TO.pend && !o.pdf ? (()=>{ const A = T(TO.pend); return `<circle cx="${f(A[0])}" cy="${f(A[1])}" r="5" fill="${toCol(TO.tool)}"/><line class="topv" x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(A[0])}" y2="${f(A[1])}" stroke="${toCol(TO.tool)}" stroke-width="3" stroke-dasharray="6 4" pointer-events="none"/>`; })() : "";
  return `<svg class="tosvg" viewBox="0 0 ${f((X1-X0)*k+pad*2)} ${f((Y1-Y0)*k+pad*2)}" width="100%" style="max-width:${f((X1-X0)*k+pad*2)}px;touch-action:none" role="img" aria-label="Roof takeoff plan"><path class="topoly" d="${path}" fill="#eef3f9"/>${lines}${edges}${items}${pend}</svg>`;
}
function toRender(){
  const box = $("calcTake"); if(!box || typeof CALC === "undefined" || !CALC.roofs) return;
  const r = CALC.roofs[CALC.active]; if(!r){ box.innerHTML = ""; return; }
  const sm = toSum(r.v);
  if(!sm){ box.innerHTML = `<div class="xpan"><div class="xh">TAKEOFF: EDGES AND ROOF ITEMS</div><div class="xb"><p class="hint" style="margin:0">Enter the roof size (or find the outline) first.</p></div></div>`; return; }
  const mt = typeof mtIs === "function" && mtIs(r.v), E = s => esc(String(s == null ? "" : s));
  const chip = ([k, l, c]) => `<button type="button" class="tochip${TO.tool === k ? " on" : ""}" data-tool="${k}" style="--c:${c || "#374151"}">${E(l)}</button>`;
  const hint = TO_EDGE.some(x=>x[0] === TO.tool) ? "Tap an edge of the outline to make it a " + toName(TO.tool).toLowerCase() + ". Tap it again to clear it."
    : TO_LINE.some(x=>x[0] === TO.tool) ? "Tap where the " + toName(TO.tool).toLowerCase() + " starts, then where it ends. Points snap to corners, line ends and the outline." + (TO.pend ? " Tap Esc or the same point to cancel." : "")
    : TO.tool === "erase" ? "Tap a line or item to remove it, or an edge to clear its type."
    : "Tap the plan to place a " + toName(TO.tool).toLowerCase() + "." + (TO_ITEM.find(x=>x[0] === TO.tool && x[3]) ? " New ones use the size below." : "");
  const sized = TO_ITEM.find(x=>x[0] === TO.tool && x[3]);
  const lfRows = [...TO_EDGE, ...TO_LINE].filter(([k])=>sm.lf[k]).map(([k, l])=>{ const o = sm.lf[k], tr = TO_TRIM[k] ? TO_TRIM[k][mt ? 0 : 1] : ""; return `<tr><td><span class="tosw" style="background:${toCol(k)}"></span>${E(l)}</td><td>${toFt(o.plan)}</td><td class="b">${toFt(o.lf)}</td><td>${E(tr)}</td><td>${Math.ceil(o.lf/10)}</td></tr>`; }).join("");
  const itRows = TO_ITEM.filter(([k])=>sm.items[k]).map(([k, l, , sz])=>{ const o = sm.items[k]; return `<tr><td>${E(l)}</td><td class="b">${o.n}</td><td>${sz ? E([...new Set(o.sizes)].join(", ")) : ""}</td><td>${sz ? toFt(o.fl) + " LF" : ""}</td></tr>`; }).join("");
  const sizeList = sm.d.M.map((m,i)=>[m,i]).filter(([m])=>TO_ITEM.find(x=>x[0] === m[0] && x[3]));
  box.innerHTML = `<div class="xpan"><div class="xh">TAKEOFF: EDGES AND ROOF ITEMS</div><div class="xb">
    <div class="tobar"><span class="tolab">Edges</span>${TO_EDGE.map(chip).join("")}</div>
    <div class="tobar"><span class="tolab">Lines</span>${TO_LINE.map(chip).join("")}<span class="tolab">Items</span>${TO_ITEM.map(([k,l])=>chip([k,l])).join("")}<button type="button" class="tochip${TO.tool === "erase" ? " on" : ""}" data-tool="erase" style="--c:#b2321f">Erase</button><button type="button" id="toUndo" ${TO.undo.length ? "" : "disabled"}>Undo</button><button type="button" id="toClr">Clear all</button></div>
    ${sized ? `<div class="tobar"><label class="f half">New ${E(toName(TO.tool).toLowerCase())} width (ft)<input type="text" id="toCw" inputmode="decimal" value="${E(TO.cw)}"></label><label class="f half">length (ft)<input type="text" id="toCl" inputmode="decimal" value="${E(TO.cl)}"></label></div>` : ""}
    <p class="hint" style="margin:4px 0">${E(hint)}</p>
    <div class="towrap">${toSvg(r.v, sm)}</div>
    <div class="tosum">
      <table class="kv"><tr><th colspan="2">Roof surface</th></tr><tr><td>Plan area</td><td>${toFt(sm.plan)} sf</td></tr><tr><td>Slope ${E(r.v.SLOPE || "1/4:12")}</td><td>× ${sm.s.k.toFixed(3)}</td></tr><tr><td>Roof surface (slope adjusted)</td><td class="b">${toFt(sm.sf)} sf (${(sm.sf/100).toFixed(1)} sq)</td></tr>${sm.unset > 0.5 ? `<tr><td>Edges with no type</td><td>${toFt(sm.unset)} ft</td></tr>` : ""}</table>
      ${lfRows ? `<div class="xwrap"><table class="xtab mt"><thead><tr class="h"><th>Edge / line</th><th>Plan LF</th><th>True LF</th><th>${mt ? "Trim" : "Flashing"}</th><th>Pcs @ 10'</th></tr></thead><tbody>${lfRows}</tbody></table></div>` : ""}
      ${itRows ? `<div class="xwrap"><table class="xtab mt"><thead><tr class="h"><th>Item</th><th>Count</th><th>Sizes</th><th>Flashing</th></tr></thead><tbody>${itRows}</tbody></table></div>` : ""}
      ${sizeList.length ? `<details class="mtfail"><summary>Curb and hatch sizes (${sizeList.length})</summary><div class="tosz">${sizeList.map(([m,i], n)=>`<span>${E(toName(m[0]))} ${n+1}: <input type="text" inputmode="decimal" data-mi="${i}" data-mk="3" value="${E(m[3])}"> × <input type="text" inputmode="decimal" data-mi="${i}" data-mk="4" value="${E(m[4])}"> ft</span>`).join("")}</div></details>` : ""}
      <p class="hint">True LF: rakes and sidewalls × ${sm.s.k.toFixed(3)}, hips and valleys × ${sm.s.kh.toFixed(3)} (equal pitch both sides) for the ${E(r.v.SLOPE || "1/4:12")} slope; eaves, ridges, headwalls and edges are level. Curb and hatch flashing = perimeter, 2 × (width + length). Pieces at 10 ft, no laps or waste. Estimate only: check against the drawings.</p>
    </div></div></div>`;
  box.querySelectorAll("[data-tool]").forEach(b=>b.onclick = ()=>{ TO.tool = b.dataset.tool; TO.pend = null; toRender(); });
  if($("toUndo")) $("toUndo").onclick = ()=>{ const u = TO.undo.pop(); if(!u) return; ["TOE","TOL","TOM"].forEach((k,i)=>{ if(u[i] == null) delete r.v[k]; else r.v[k] = u[i]; }); toRender(); try{ calcSave(); }catch(e){} };
  $("toClr").onclick = ()=>{ if(!sm.any) return; toSave(r, ()=>{ delete r.v.TOE; delete r.v.TOL; delete r.v.TOM; }); };
  ["toCw","toCl"].forEach((id, i)=>{ const el = $(id); if(el) el.oninput = ()=>{ TO[i ? "cl" : "cw"] = el.value; }; });
  box.querySelectorAll("[data-mi]").forEach(el=>el.onchange = ()=>{ const n = parseFloat(el.value); if(!(n > 0)) return; toSave(r, ()=>{ const M = toJ(r.v.TOM, []); if(M[+el.dataset.mi]){ M[+el.dataset.mi][+el.dataset.mk] = n; r.v.TOM = JSON.stringify(M); } }); });
  toWire(box, r, sm);
}
function toWire(box, r, sm){
  const svg = box.querySelector(".tosvg"); if(!svg) return;
  const V = TO.view, d = sm.d, P = d.P;
  const pt = e => { const m = svg.getScreenCTM(); if(!m) return [0,0]; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()); return [q.x, q.y]; };
  const toF = ([x,y]) => [V.X0 + (x - V.pad)/V.k, V.Y0 + (y - V.pad)/V.k], toS = ([x,y]) => [V.pad + (x-V.X0)*V.k, V.pad + (y-V.Y0)*V.k];
  const r1 = n => Math.round(n*10)/10;
  const snap = s => {   // corners and line ends first, then the outline, within 12 px
    const pts = P.concat(d.L.flatMap(l=>[[l[0],l[1]],[l[2],l[3]]])); let best = null, bd = 12;
    pts.forEach(p=>{ const q = toS(p), dd = Math.hypot(q[0]-s[0], q[1]-s[1]); if(dd < bd){ bd = dd; best = p; } });
    if(best) return best.slice();
    for(let i=0;i<P.length;i++){ const a = toS(P[i]), b = toS(P[(i+1)%P.length]); if(segDist(s[0], s[1], a, b) < 10){ const A = P[i], B = P[(i+1)%P.length], L = edgeLen(P, i) || 1, f = toF(s);
        let t = ((f[0]-A[0])*(B[0]-A[0]) + (f[1]-A[1])*(B[1]-A[1]))/(L*L); t = Math.max(0, Math.min(1, t)); if(Math.abs(t - 0.5)*L*V.k < 10) t = 0.5; return [A[0] + (B[0]-A[0])*t, A[1] + (B[1]-A[1])*t]; } }
    return toF(s); };
  const nearEdge = s => { let bi = -1, bd = 12; P.forEach((a,i)=>{ const dd = segDist(s[0], s[1], toS(a), toS(P[(i+1)%P.length])); if(dd < bd){ bd = dd; bi = i; } }); return bi; };
  svg.onpointermove = e => { const pv = svg.querySelector(".topv"); if(!pv || !TO.pend) return; const q = toS(snap(pt(e))); pv.setAttribute("x2", q[0]); pv.setAttribute("y2", q[1]); };
  svg.onclick = e => {
    const s = pt(e), tool = TO.tool, hit = e.target.closest("[data-l],[data-m]");
    if(tool === "erase"){
      if(hit && hit.dataset.l != null) return toSave(r, ()=>{ const L = toJ(r.v.TOL, []); L.splice(+hit.dataset.l, 1); r.v.TOL = JSON.stringify(L); });
      if(hit && hit.dataset.m != null) return toSave(r, ()=>{ const M = toJ(r.v.TOM, []); M.splice(+hit.dataset.m, 1); r.v.TOM = JSON.stringify(M); });
      const i = nearEdge(s); if(i >= 0 && d.et[i]) toSave(r, ()=>{ const t = d.et.slice(); t[i] = ""; r.v.TOE = JSON.stringify({k: edgeKey(P), t}); });
      return; }
    if(TO_EDGE.some(x=>x[0] === tool)){ const i = nearEdge(s); if(i < 0) return; toSave(r, ()=>{ const t = d.et.slice(); t[i] = t[i] === tool ? "" : tool; r.v.TOE = JSON.stringify({k: edgeKey(P), t}); }); return; }
    if(TO_LINE.some(x=>x[0] === tool)){ const p = snap(s);
      if(!TO.pend){ TO.pend = p; toRender(); return; }
      const a = TO.pend; TO.pend = null; if(Math.hypot(p[0]-a[0], p[1]-a[1]) < 1){ toRender(); return; }
      toSave(r, ()=>{ const L = toJ(r.v.TOL, []); L.push([r1(a[0]), r1(a[1]), r1(p[0]), r1(p[1]), tool]); r.v.TOL = JSON.stringify(L); }); return; }
    const it = TO_ITEM.find(x=>x[0] === tool); if(!it) return; const f = toF(s);
    if(!inPoly(f[0], f[1], P) && nearEdge(s) < 0) return;
    toSave(r, ()=>{ const M = toJ(r.v.TOM, []), w = parseFloat(TO.cw) > 0 ? parseFloat(TO.cw) : 3, l = parseFloat(TO.cl) > 0 ? parseFloat(TO.cl) : 3; M.push(it[3] ? [tool, r1(f[0]), r1(f[1]), w, l] : [tool, r1(f[0]), r1(f[1])]); r.v.TOM = JSON.stringify(M); });
  };
}
document.addEventListener("keydown", e=>{ if(e.key === "Escape" && TO.pend){ TO.pend = null; toRender(); } });
/* takeoff page for the Summary PDF (added when anything is marked) */
async function toPdfPage(doc, c, r){
  const sm = toSum(r.v); if(!sm || !sm.any) return false;
  const mt = typeof mtIs === "function" && mtIs(r.v);
  const F = await doc.embedFont(StandardFonts.Helvetica), FB = await doc.embedFont(StandardFonts.HelveticaBold);
  const W = 612, H = 792, M = 30, CW = W - 2*M, page = doc.addPage([W,H]);
  const hex = h => rgb(parseInt(h.slice(1,3),16)/255, parseInt(h.slice(3,5),16)/255, parseInt(h.slice(5,7),16)/255);
  const C = {dark:hex("#1F2A36"), blue:hex("#0B4F9C"), line:hex("#B8C4D0"), grey:hex("#5F6B7A"), white:rgb(1,1,1), head:hex("#DDEBF7")};
  let y = H - M;
  const T = (t,x,yy,f=F,sz=7.5,col=INK)=>{ t = clean(t); if(t) page.drawText(t,{x,y:yy,size:sz,font:f,color:col}); };
  const band = t=>{ page.drawRectangle({x:M,y:y-13,width:CW,height:13,color:C.dark}); T(t,M+5,y-9.5,FB,8,C.white); y -= 15; };
  const row = (cols, ws, f, fill)=>{ let x = M; cols.forEach((t,i)=>{ page.drawRectangle({x,y:y-12,width:ws[i],height:12,color:fill||C.white,borderColor:C.line,borderWidth:.4}); T(String(t??""),x+3,y-8.5,f,7); x += ws[i]; }); y -= 12; };
  page.drawRectangle({x:M,y:y-14,width:CW,height:14,color:C.blue}); T("Takeoff  |  " + clean(c.project || "Project") + "  |  " + clean(roofTag(c)), M+5, y-10, FB, 8.5, C.white); y -= 20;
  band("ROOF PLAN: EDGE TYPES, LINES AND ITEMS");
  { const P = sm.d.P; let X0 = Infinity, Y0 = Infinity, X1 = -Infinity, Y1 = -Infinity; P.forEach(([x,yy])=>{ X0 = Math.min(X0,x); Y0 = Math.min(Y0,yy); X1 = Math.max(X1,x); Y1 = Math.max(Y1,yy); });
    const k = Math.min((CW-40)/((X1-X0)||1), 330/((Y1-Y0)||1)), w = (X1-X0)*k, h = (Y1-Y0)*k, ox = M + (CW - w)/2, oy = y - 14;
    const S = ([x,yy]) => [ox + (x-X0)*k, oy - (yy-Y0)*k];
    const ln = (a, b, col, th, dash) => page.drawLine({start:{x:a[0],y:a[1]}, end:{x:b[0],y:b[1]}, thickness:th, color:col, dashArray:dash});
    page.drawSvgPath && page.drawSvgPath("M" + P.map(p=>{ const q = S(p); return (q[0]).toFixed(1) + " " + (H - q[1]).toFixed(1); }).join(" L") + " Z", {x:0, y:H, color:hex("#EEF3F9")});
    sm.d.L.forEach(l=>ln(S([l[0],l[1]]), S([l[2],l[3]]), hex(toCol(l[4])), 2));
    P.forEach((a,i)=>{ const t = sm.d.et[i], A = S(a), B = S(P[(i+1)%P.length]); ln(A, B, t ? hex(toCol(t)) : hex("#9AA5B1"), t ? 2.6 : 1.2, t ? undefined : [3,3]);
      const L = edgeLen(P, i); if(L*k > 40){ const lab = clean((t ? toName(t) + " " : "") + Math.round(L) + "'"), fw = F.widthOfTextAtSize(lab, 6.5), mx = (A[0]+B[0])/2, my = (A[1]+B[1])/2;
        page.drawRectangle({x:mx-fw/2-1.5, y:my+2, width:fw+3, height:8, color:C.white}); T(lab, mx-fw/2, my+3.5, FB, 6.5, t ? hex(toCol(t)) : C.grey); } });
    sm.d.M.forEach(m=>{ const q = S([m[1], m[2]]), it = TO_ITEM.find(x=>x[0] === m[0]) || [m[0], m[0], "?"];
      if(it[3]){ const ww = Math.max(6, (+m[3]||0)*k), hh = Math.max(6, (+m[4]||0)*k); page.drawRectangle({x:q[0]-ww/2, y:q[1]-hh/2, width:ww, height:hh, color:hex("#FFF4C2"), borderColor:hex("#8A5A00"), borderWidth:1}); }
      else page.drawCircle({x:q[0], y:q[1], size:4.5, color:m[0] === "drain" ? hex("#1A73E8") : m[0] === "overflow" ? hex("#0D9488") : m[0] === "scupper" ? hex("#7C3AED") : hex("#374151")});
      T(it[2], q[0]-2.2, q[1]-2.4, FB, 6, it[3] ? hex("#8A5A00") : C.white); });
    y = oy - h - 10;
    let lx = M; [...TO_EDGE, ...TO_LINE].filter(([kk])=>sm.lf[kk]).forEach(([kk, l])=>{ page.drawRectangle({x:lx, y:y-6, width:12, height:3, color:hex(toCol(kk))}); T(l, lx+15, y-7, F, 7); lx += 24 + F.widthOfTextAtSize(l, 7); });
    TO_ITEM.filter(([kk])=>sm.items[kk]).forEach(([kk, l, ch])=>{ T(ch + " = " + l, lx, y-7, F, 7, C.grey); lx += 12 + F.widthOfTextAtSize(ch + " = " + l, 7); });
    y -= 16; }
  band("ROOF SURFACE");
  row(["Plan area", toFt(sm.plan) + " sf", "Slope " + (r.v.SLOPE || "1/4:12") + " (x " + sm.s.k.toFixed(3) + ")", "Roof surface " + toFt(sm.sf) + " sf (" + (sm.sf/100).toFixed(1) + " sq)"], [CW*0.2, CW*0.2, CW*0.25, CW*0.35], F);
  if(sm.unset > 0.5) row(["Edges with no type", toFt(sm.unset) + " ft", "", ""], [CW*0.2, CW*0.2, CW*0.25, CW*0.35], F);
  y -= 6;
  const lfK = [...TO_EDGE, ...TO_LINE].filter(([k])=>sm.lf[k]);
  if(lfK.length){ band("EDGES AND LINES (LINEAR FEET)"); const ws = [CW*0.2, CW*0.15, CW*0.15, CW*0.35, CW*0.15];
    row(["Edge / line", "Plan LF", "True LF", mt ? "Trim" : "Flashing", "Pcs @ 10 ft"], ws, FB, C.head);
    lfK.forEach(([k, l])=>{ const o = sm.lf[k]; row([l, toFt(o.plan), toFt(o.lf), TO_TRIM[k] ? TO_TRIM[k][mt ? 0 : 1] : "", Math.ceil(o.lf/10)], ws, F); }); y -= 6; }
  const itK = TO_ITEM.filter(([k])=>sm.items[k]);
  if(itK.length){ band("ROOF ITEMS"); const ws = [CW*0.25, CW*0.12, CW*0.43, CW*0.2];
    row(["Item", "Count", "Sizes", "Flashing"], ws, FB, C.head);
    itK.forEach(([k, l, , sz])=>{ const o = sm.items[k]; row([l, o.n, sz ? [...new Set(o.sizes)].join(", ") : "", sz ? toFt(o.fl) + " LF" : ""], ws, F); }); y -= 6; }
  ["True LF: rakes and sidewalls x " + sm.s.k.toFixed(3) + ", hips and valleys x " + sm.s.kh.toFixed(3) + " (equal pitch both sides) for the " + (r.v.SLOPE || "1/4:12") + " slope; eaves, ridges, headwalls and edges are level.",
   "Curb and hatch flashing = perimeter, 2 x (width + length). Pieces at 10 ft, no laps or waste. Estimate only: check every quantity against the drawings."]
    .forEach(t=>wrap(clean(t), F, 6.5, CW).forEach(l=>{ T(l, M, y-7, F, 6.5, C.grey); y -= 8.5; }));
  return true;
}
