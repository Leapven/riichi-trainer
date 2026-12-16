function toC(ids){ const c=new Int8Array(34); for(const i of ids) c[i>>2]++; return c; }

function canFormSetsInSuit(c, base) {
  let a = c[base], b = c[base+1];
  for (let i = 0; i < 7; i++) {
    const r = a % 3;
    if (b < r || c[base+i+2] < r) return false;
    a = b - r; b = c[base+i+2] - r;
  }
  return (a % 3 === 0) && (b % 3 === 0);
}

function isAgariFast(c, mCnt = 0) {
  if (mCnt === 0) {
    let pairs = 0;
    for (let i = 0; i < 34; i++) if (c[i] === 2) pairs++;
    if (pairs === 7) return true;
    let u = 0, p = 0;
    for (const i of YAO) if (c[i] > 0) { u++; if (c[i] >= 2) p = 1; }
    if (u === 13 && p === 1) return true;
  }
  let oddHonors = 0;
  for (let i = 27; i < 34; i++) {
    const r = c[i] % 3;
    if (r === 1) return false;
    if (r === 2) oddHonors++;
  }
  if (oddHonors > 1) return false;
  if (oddHonors === 1) return canFormSetsInSuit(c, 0) && canFormSetsInSuit(c, 9) && canFormSetsInSuit(c, 18);
  const sOk = [canFormSetsInSuit(c, 0), canFormSetsInSuit(c, 9), canFormSetsInSuit(c, 18)];
  for (let s = 0; s < 3; s++) {
    if (!sOk[(s+1)%3] || !sOk[(s+2)%3]) continue;
    const base = s * 9;
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += c[base + i];
    if (sum % 3 !== 2) continue;
    for (let i = 0; i < 9; i++) {
      if (c[base + i] >= 2) {
        c[base + i] -= 2;
        const ok = canFormSetsInSuit(c, base);
        c[base + i] += 2;
        if (ok) return true;
      }
    }
  }
  return false;
}

function shanten(c, mCnt=0) {
  let min = 8;
  if (!mCnt) {
    let u=0, p=0, pr=0, kd=0;
    for(const i of YAO) if(c[i]>0){ u++; if(c[i]>=2) p=1; }
    min = Math.min(min, 13 - u - p);
    for(let i=0;i<34;i++) if(c[i]>0){ kd++; if(c[i]>=2) pr++; }
    min = Math.min(min, 6 - pr + Math.max(0, 7 - kd));
  }

  function solveSuit(base) {
    let key = 0;
    for(let i=0;i<9;i++) key = key*5 + c[base+i];
    if(suitCache.has(key)) return suitCache.get(key);
    const states = new Uint8Array(10);
    // Partition the first remaining tile into every legal group or skip it.
    function visit(i,m,t,h) {
      while(i<9 && !c[base+i]) i++;
      if(i===9) {
        const k=h*5+m;
        states[k]=Math.max(states[k],1+m+Math.min(4-m,t));
        return;
      }
      const x=base+i;
      c[x]--;
      visit(i,m,t,h);
      if(c[x]){
        c[x]--;
        if(!h) visit(i,m,t,1);
        visit(i,m,t+1,h);
        if(c[x]) { c[x]--; visit(i,m+1,t,h); c[x]++; }
        c[x]++;
      }
      for(let d=1;d<=2 && i+d<9;d++) if(c[x+d]){
        c[x+d]--;
        visit(i,m,t+1,h);
        if(d===1 && i<7 && c[x+2]){
          c[x+2]--; visit(i,m+1,t,h); c[x+2]++;
        }
        c[x+d]++;
      }
      c[x]++;
    }
    visit(0,0,0,0);
    if(suitCache.size>=30000) suitCache.clear();
    suitCache.set(key,states);
    return states;
  }
  const s0 = solveSuit(0), s1 = solveSuit(9), s2 = solveSuit(18);
  let hM = 0, hP = 0;
  for (let i = 27; i < 34; i++) {
    if (c[i] >= 3) hM++;
    else if (c[i] === 2) hP++;
  }
  for (let k0 = 0; k0 < 10; k0++) {
    if (!s0[k0]) continue;
    const hp0 = k0 >= 5 ? 1 : 0, m0 = k0 % 5, t0 = s0[k0] - 1 - m0;
    for (let k1 = 0; k1 < 10; k1++) {
      if (!s1[k1]) continue;
      const hp1 = k1 >= 5 ? 1 : 0, m1 = k1 % 5, t1 = s1[k1] - 1 - m1;
      for (let k2 = 0; k2 < 10; k2++) {
        if (!s2[k2]) continue;
        const hp2 = k2 >= 5 ? 1 : 0, m2 = k2 % 5, t2 = s2[k2] - 1 - m2;
        const totM = mCnt + hM + m0 + m1 + m2;
        const suitPairs = hp0 + hp1 + hp2 + hP;
        const hasHead = suitPairs > 0 ? 1 : 0;
        const extraPairsAsTaatsu = suitPairs > 1 ? suitPairs - 1 : 0;
        const totT = Math.min(Math.max(0, 4 - totM), t0 + t1 + t2 + extraPairsAsTaatsu);
        const sh = 8 - 2 * totM - totT - hasHead;
        if (sh < min) min = sh;
      }
    }
  }
  return min;
}


const suitCache = new Map();
