function getVis(G, h) {
  const v = new Int8Array(34);
  for(const i of h) v[i>>2]++;
  for(const i of G.dInd) v[i>>2]++;
  for(let p=0;p<G.pCnt;p++){
    for(const d of G.rv[p]) v[d.id>>2]++;
    for(const k of G.kita[p]) v[k>>2]++;
    for(const m of G.ml[p]) for(const i of m.t) v[i>>2]++;
  }
  return v;
}

function getTableOnlyVis() {
  let v = new Int8Array(34);
  for (let i of G.dInd) v[i >> 2]++;
  for (let p = 0; p < G.pCnt; p++) {
    for (let d of G.rv[p]) v[d.id >> 2]++;
    for (let k of G.kita[p]) v[k >> 2]++;
    for (let m of G.ml[p]) for (let i of m.t) v[i >> 2]++;
  }
  return v;
}

function tileShapeValue(id, c, p, vis, doraTypes) {
  const t = id >> 2;
  let val = 0;
  if (isAka(id)) val += 28;
  for (const dt of doraTypes) if (t === dt) val += 26;
  if (t >= 27) {
    const isYakuhai = t >= 31 || t === 27 + G.rW || t === 27 + sWind(p);
    const left = Math.max(0, 4 - vis[t]);
    if (c[t] >= 3) return val + 60;
    if (c[t] === 2) return val + (isYakuhai ? 42 + left * 4 : 20 + left * 2);
    if (!isYakuhai) return val + (left >= 3 ? 2 : 0);
    return val + (left >= 3 ? 9 : (left === 2 ? 5 : 1));
  }
  const n = t % 9;
  val += [1, 4, 8, 10, 11, 10, 8, 4, 1][n];
  if (c[t] >= 2) val += 18;
  if (n > 0 && c[t - 1] > 0) val += (n >= 2 && n <= 7) ? 14 : 8;
  if (n < 8 && c[t + 1] > 0) val += (n >= 1 && n <= 6) ? 14 : 8;
  if (n > 1 && c[t - 2] > 0) val += 6;
  if (n < 7 && c[t + 2] > 0) val += 6;
  for (const dt of doraTypes) {
    if (dt < 27 && Math.floor(dt / 9) === Math.floor(t / 9)) {
      if (Math.abs(dt - t) === 1) val += 14;
      else if (Math.abs(dt - t) === 2) val += 7;
    }
  }
  return val;
}

function evalYakuSynergy(c, mCnt) {
  let bonus = 0;
  for (let n = 0; n <= 6; n++) {
    let suitsWithBlock = 0, fullSets = 0;
    for (let s = 0; s < 3; s++) {
      const b = s * 9 + n;
      const has1 = c[b] > 0 ? 1 : 0, has2 = c[b+1] > 0 ? 1 : 0, has3 = c[b+2] > 0 ? 1 : 0;
      if (has1 + has2 + has3 === 3) { suitsWithBlock++; fullSets++; }
      else if (has1 + has2 + has3 === 2) { suitsWithBlock++; }
    }
    if (suitsWithBlock === 3) bonus += 24 + fullSets * 8;
  }
  for (let s = 0; s < 3; s++) {
    const b = s * 9;
    const b1 = (c[b]>0?1:0) + (c[b+1]>0?1:0) + (c[b+2]>0?1:0);
    const b2 = (c[b+3]>0?1:0) + (c[b+4]>0?1:0) + (c[b+5]>0?1:0);
    const b3 = (c[b+6]>0?1:0) + (c[b+7]>0?1:0) + (c[b+8]>0?1:0);
    if (b1 >= 2 && b2 >= 2 && b3 >= 2 && (b1 + b2 + b3 >= 7)) bonus += 22;
  }
  let hasYao = false;
  for (const y of YAO) if (c[y] > 0) { hasYao = true; break; }
  if (!hasYao) {
    let edgeTaatsu = 0;
    for (let s = 0; s < 3; s++) {
      const b = s * 9;
      if (c[b+1] > 0 && c[b+2] > 0 && c[b+3] === 0) edgeTaatsu++;
      if (c[b+6] > 0 && c[b+7] > 0 && c[b+5] === 0) edgeTaatsu++;
    }
    bonus += edgeTaatsu === 0 ? 14 : 6;
  }
  return bonus;
}

function analyze(h, mCnt, vis, forbid=[], p=0) {
  const c = toC(h), curS = shanten(c, mCnt), res = [], seen = new Set();
  const doraTypes = G.dInd.map(i => nextD(i >> 2));
  for (let idx = 0; idx < h.length; idx++) {
    const id = h[idx], t = id >> 2;
    const key = t * 2 + (isAka(id) ? 1 : 0);
    if (seen.has(key) || forbid.includes(t)) continue;
    seen.add(key);
    c[t]--;
    const sA = shanten(c, mCnt);
    let uke = 0, goodUke = 0;
    for (let dt = 0; dt < 34; dt++) {
      if (!validT(dt) || c[dt] >= 4) continue;
      c[dt]++;
      const improved = sA === 0 ? isAgariFast(c, mCnt) : (shanten(c, mCnt) < sA);
      if (improved) {
        const left = Math.max(0, 4 - vis[dt]);
        uke += left;
        if (dt < 27 && (dt % 9) >= 1 && (dt % 9) <= 7) goodUke += left;
      }
      c[dt]--;
    }
    const yakuBonus = evalYakuSynergy(c, mCnt);
    const discardCost = tileShapeValue(id, c, p, vis, doraTypes);
    c[t]++;
    const uzakuScore = uke * 10 + goodUke * 1.2 + yakuBonus - discardCost;
    res.push({ t, id, sA, uke, uzakuScore, yakuBonus, cardIdx: idx });
  }
  res.sort((a, b) => a.sA !== b.sA ? a.sA - b.sA : b.uzakuScore - a.uzakuScore);
  return { curS, res };
}

function getWaits(h13, mCnt) {
  if (h13.length % 3 !== 1) return [];
  const c = toC(h13);
  const w = [];
  for(let t=0;t<34;t++){
    if(validT(t) && c[t]<4){
      c[t]++;
      if(isAgariFast(c, mCnt)) w.push(t);
      c[t]--;
    }
  }
  return w;
}

function isYakuhaiTile(p, t) {
  return t>=31 || t===27+G.rW || t===27+sWind(p);
}

function evaluateCallTrainer(p, callKind, calledId, comboTypes) {
  const hand = G.h[p].slice(), melds = G.ml[p], mCnt = melds.length;
  const vis = getVis(G, hand), curS = shanten(toC(hand), mCnt);
  const calledT = calledId >> 2;
  const rem = hand.slice(), takenIds = [];
  for (const nt of comboTypes) {
    const tk = takeTileForMeld(rem, nt);
    if (tk !== null) takenIds.push(tk);
  }
  const newMelds = [...melds, { k: callKind, t: [calledId, ...takenIds] }];
  const forbid = getKuikae(callKind, calledT, comboTypes);
  const afterAn = analyze(rem, mCnt + 1, vis, forbid, p);
  if (!afterAn.res.length) return { call: false, pct: 5, reason: 'Нет допустимого сброса (Куикаэ)' };
  const bestD = afterAn.res[0], sAfter = bestD.sA;
  if (sAfter >= curS) return { call: false, pct: 12, reason: `Пас: не ускоряет руку (${sAfter}-шантен)` };
  const dIdx = rem.findIndex(x => (x>>2) === bestD.t);
  const allTilesAfter = [...rem.filter((_,i)=>i!==dIdx), ...newMelds.flatMap(m=>m.t)];
  const allTypes = allTilesAfter.map(x => x>>2);
  const cAfter = toC(rem); cAfter[bestD.t]--;
  const hasYakuhaiMeld = newMelds.some(m => m.k !== 'chii' && isYakuhaiTile(p, m.t[0]>>2));
  const hasClosedYakuhaiTrip = [27+G.rW, 27+sWind(p), 31, 32, 33].some(yt => cAfter[yt] >= 3);
  const hasYakuhaiPairLive = [27+G.rW, 27+sWind(p), 31, 32, 33].some(yt => cAfter[yt] === 2 && vis[yt] < 4);
  const meldsSimple = newMelds.every(m => m.t.every(x => !isYao(x>>2)));
  const simpleCnt = allTypes.filter(t => !isYao(t)).length;
  const isTanyaoViable = meldsSimple && (simpleCnt >= 11 || (sAfter === 0 && allTypes.every(t => !isYao(t))));
  let honitsuSuit = -1;
  for (let s = 0; s < 3; s++) {
    const meldsOk = newMelds.every(m => m.t.every(x => Math.floor((x>>2)/9)===s || (x>>2)>=27));
    const suitCnt = allTypes.filter(t => Math.floor(t/9)===s || t>=27).length;
    const pureSuitCnt = allTypes.filter(t => Math.floor(t/9)===s).length;
    if (meldsOk && suitCnt >= 11 && pureSuitCnt >= 7) honitsuSuit = s;
  }
  const noChii = newMelds.every(m => m.k !== 'chii');
  let pairsAndTrips = newMelds.length;
  for (let t=0; t<34; t++) if (cAfter[t] >= 2) pairsAndTrips++;
  const isToitoiViable = noChii && callKind === 'pon' && pairsAndTrips >= 4 && sAfter <= 1;
  let yakuName = '';
  if (hasYakuhaiMeld || hasClosedYakuhaiTrip) yakuName = 'Якухай';
  else if (isTanyaoViable) yakuName = 'Куитан (Таняо)';
  else if (honitsuSuit >= 0) yakuName = 'Хонитсу';
  else if (isToitoiViable) yakuName = 'Тойтой';
  else if (hasYakuhaiPairLive && sAfter <= 1) yakuName = 'Атодзуке Якухай';
  if (!yakuName) return { call: false, pct: 14, reason: 'Пас: открытие оставит руку без Яку' };
  const enemyRiichi = Array.from({length:G.pCnt},(_,i)=>i).some(i => i!==p && G.riichi[i]);
  if (enemyRiichi && sAfter >= 2) return { call: false, pct: 18, reason: 'Пас: опасно открываться против Риичи' };
  const dT = G.dInd.map(i=>nextD(i>>2));
  let doraCnt = G.kita[p].length;
  for (const id of allTilesAfter) {
    if (isAka(id)) doraCnt++;
    for (const d of dT) if ((id>>2) === d) doraCnt++;
  }
  if (sAfter === 0) return { call: true, pct: 95, reason: `Тенпай! (${yakuName}${doraCnt?`, Дора ${doraCnt}`:''})` };
  if (sAfter === 1) {
    if (enemyRiichi && doraCnt === 0) return { call: false, pct: 34, reason: 'Пас: дешёвая рука против Риичи' };
    return { call: true, pct: 86, reason: `1-шантен (${yakuName}, ${bestD.uke} аутов)` };
  }
  if (callKind === 'pon' && isYakuhaiTile(p, calledT)) return { call: true, pct: 80, reason: `Пон на ${yakuName} (${sAfter}-шантен)` };
  if (honitsuSuit >= 0 || doraCnt >= 2) return { call: true, pct: 74, reason: `Ускорение дорогой руки (${yakuName})` };
  return { call: false, pct: 36, reason: `Пас: далеко до тенпая (${sAfter}-шантен), лучше закрытая` };
}

function evaluateRiichiTrainer(p) {
  const h13 = G.drw!==null ? G.h[p].filter(x=>x!==G.drw) : G.h[p];
  const waits = getWaits(h13, G.ml[p].length);
  if (!waits.length) return null;
  const vis = getVis(G, G.h[p]);
  const waitLeft = waits.reduce((s, wt) => s + Math.max(0, 4 - vis[wt]), 0);
  if (waitLeft === 0) return { riichi: false, pct: 10, reason: 'Каратен: все победные тайлы уже вышли' };
  const sampleW = waits[0] * 4 + 1;
  const noRiichiWin = evalWin([...h13, sampleW], G.ml[p], G.kita[p], sampleW, false, {
    rW:G.rW, sW:sWind(p), riichi:false, dblR:false, ipp:false, rinshan:false, chankan:false, haitei:false, dInd:G.dInd, uInd:[]
  });
  if (!noRiichiWin) return { riichi: true, pct: 98, reason: `Риичи обязателен (без него нет Яку, аутов: ${waitLeft})` };
  if (noRiichiWin.han >= 6 && waitLeft <= 2) return { riichi: false, pct: 76, reason: `Даматен: уже ${noRiichiWin.han} Хан, скрытое ожидание` };
  return { riichi: true, pct: 92, reason: `Риичи (+Иппацу/Ура-дора, в стене аутов: ${waitLeft})` };
}
