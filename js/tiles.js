function takeTileForMeld(hand, targetType) {
  for (let i = hand.length - 1; i >= 0; i--) {
    if ((hand[i] >> 2) === targetType) return hand.splice(i, 1)[0];
  }
  return null;
}

function nextD(i) {
  if (G.pCnt===3 && i===0) return 8;
  return i<9?(i===8?0:i+1):i<18?(i===17?9:i+1):i<27?(i===26?18:i+1):i<31?(i===30?27:i+1):(i===33?31:i+1);
}

function getKuikae(kind, calledT, pairTypes) {
  if (kind === 'pon') return [calledT];
  const a = Math.min(...pairTypes), b = Math.max(...pairTypes), suit = Math.floor(calledT / 9);
  const res = [calledT];
  if (b - a === 1) {
    if (calledT === a - 1 && Math.floor((b + 1) / 9) === suit && b + 1 < 27) res.push(b + 1);
    if (calledT === b + 1 && a - 1 >= 0 && Math.floor((a - 1) / 9) === suit) res.push(a - 1);
  }
  return res;
}

function showBanner(txt, ms=900) {
  const el = document.getElementById('callout');
  el.textContent = txt; el.classList.remove('hide');
  if(callTmr) clearTimeout(callTmr);
  callTmr = setTimeout(() => el.classList.add('hide'), ms);
}

function tHTML(x, o={}) {
  let t = o.raw ? x : (x>>2), aka = !o.raw && isAka(x);
  let sz = o.sz==='rv'?'t-rv':(o.sz==='mn'?'t-mn':'');
  let rkCls = o.rk ? `rk-${o.rk}` : '';
  let mHl = (hlType === t) ? 'match-hl' : '';
  let cl = ['tile',sz,rkCls,mHl,o.sel?'sel':'',o.whl?'win-hl':'',o.dis?'dis':'',o.dim?'dim':'',o.side?'side':'',o.gap?'gap':''].filter(Boolean).join(' ');
  let tag = o.rk ? `<span class="rk-tag r${o.rk}">${o.rk===1?'★1':o.rk}</span>` : '';
  let rTag = '';
  if (o.risk !== undefined) {
    let rCls = o.risk === 0 ? 'safe' : (o.risk <= 6 ? 'mid' : 'high');
    rTag = `<span class="risk-tag ${rCls}">${o.risk}%</span>`;
  }
  let face = '';
  if (t !== 31) {
    let nm = T_FILES[t];
    if (aka) nm = t===4?'Man5-Dora':(t===13?'Pin5-Dora':'Sou5-Dora');
    face = `<img class="tile-img" src="${CDN}${nm}.svg" alt="${nm}" onerror="this.replaceWith(document.createTextNode(tileName(${x},${!!o.raw})))">`;
  }
  return `<div class="${cl}" data-ttype="${t}" ${o.id!==undefined?`data-tid="${o.id}"`:''}>${tag}${rTag}${face}</div>`;
}

function highlightMatches(t) {
  hlType = t;
  document.querySelectorAll('[data-ttype]').forEach(el => {
    el.classList.toggle('match-hl', Number(el.dataset.ttype) === t);
  });
}
document.body.addEventListener('pointerover', e => {
  let el = e.target.closest('#p-hand [data-ttype], #tenpai-bar [data-ttype], #et-hand [data-ttype]');
  if (el) highlightMatches(Number(el.dataset.ttype));
});
document.body.addEventListener('pointerout', e => {
  if (e.target.closest('#p-hand [data-ttype], #tenpai-bar [data-ttype], #et-hand [data-ttype]')) highlightMatches(-1);
});

function renderMeldHTML(m, owner) {
  if (m.k === 'ankan') {
    return `<div class="m-grp"><div class="tile t-mn back"></div>${tHTML(m.t[1], {sz:'mn'})}${tHTML(m.t[2], {sz:'mn'})}<div class="tile t-mn back"></div></div>`;
  }
  const calledId = m.called !== undefined ? m.called : m.t[0];
  const fromP = m.from !== undefined ? m.from : ((owner + 3) % G.pCnt);
  let dir = 'left';
  if (G.pCnt === 4) {
    const rel = (fromP - owner + 4) % 4;
    dir = rel === 1 ? 'right' : (rel === 2 ? 'mid' : 'left');
  } else {
    const rel = (fromP - owner + 3) % 3;
    dir = rel === 1 ? 'right' : 'left';
  }
  if (m.k === 'chii') {
    const others = m.t.filter(x => x !== calledId).sort((a,b) => (a>>2)-(b>>2));
    return `<div class="m-grp"><div class="m-side-wrap">${tHTML(calledId, {sz:'mn'})}</div>${others.map(i => tHTML(i, {sz:'mn'})).join('')}</div>`;
  }
  if (m.k === 'kakan') {
    const addedId = m.added !== undefined ? m.added : m.t[3];
    const others = m.t.filter(x => x !== calledId && x !== addedId);
    const stack = `<div class="m-kakan-wrap">${tHTML(addedId, {sz:'mn'})}${tHTML(calledId, {sz:'mn'})}</div>`;
    if (dir === 'left') return `<div class="m-grp">${stack}${others.map(i=>tHTML(i,{sz:'mn'})).join('')}</div>`;
    if (dir === 'mid') return `<div class="m-grp">${tHTML(others[0],{sz:'mn'})}${stack}${tHTML(others[1],{sz:'mn'})}</div>`;
    return `<div class="m-grp">${others.map(i=>tHTML(i,{sz:'mn'})).join('')}${stack}</div>`;
  }
  const others = m.t.filter(x => x !== calledId);
  const sideTile = `<div class="m-side-wrap">${tHTML(calledId, {sz:'mn'})}</div>`;
  if (dir === 'left') return `<div class="m-grp">${sideTile}${others.map(i=>tHTML(i,{sz:'mn'})).join('')}</div>`;
  if (dir === 'mid') return `<div class="m-grp">${tHTML(others[0],{sz:'mn'})}${sideTile}${others.slice(1).map(i=>tHTML(i,{sz:'mn'})).join('')}</div>`;
  return `<div class="m-grp">${others.map(i=>tHTML(i,{sz:'mn'})).join('')}${sideTile}</div>`;
}

function animateTileToRiver(p, tileId) {
  const rv = document.getElementById(`rv-${p}`);
  if (!rv || !rv.lastElementChild) return;
  const targetEl = rv.lastElementChild;
  const tRect = targetEl.getBoundingClientRect();
  let sX = tRect.left, sY = tRect.top;
  if (p === 0) {
    const ph = document.getElementById('p-hand');
    const tiles = ph ? ph.querySelectorAll('.tile') : [];
    const srcEl = tiles.length ? tiles[Math.min(tiles.length - 1, Math.max(0, G.tedashiIdx[0] >= 0 ? G.tedashiIdx[0] : tiles.length - 1))] : ph;
    if (srcEl) { const sr = srcEl.getBoundingClientRect(); sX = sr.left; sY = sr.top; }
  } else {
    const bh = document.getElementById(`bhand-${p}`);
    if (bh) {
      const kids = bh.children;
      const idx = G.tedashiIdx[p] >= 0 && G.tedashiIdx[p] < kids.length ? G.tedashiIdx[p] : Math.max(0, kids.length - 1);
      const refEl = kids[idx] || bh;
      const br = refEl.getBoundingClientRect();
      sX = br.left; sY = br.top;
    }
  }
  targetEl.style.opacity = '0';
  const ghost = document.createElement('div');
  ghost.className = 'tile t-rv';
  ghost.style.cssText = `position:fixed;left:${sX}px;top:${sY}px;z-index:95;pointer-events:none;box-shadow:0 10px 22px rgba(0,0,0,0.75);`;
  const t = tileId >> 2, aka = isAka(tileId);
  if (t !== 31) {
    let nm = T_FILES[t];
    if (aka) nm = t === 4 ? 'Man5-Dora' : (t === 13 ? 'Pin5-Dora' : 'Sou5-Dora');
    ghost.innerHTML = `<img class="tile-img" src="${CDN}${nm}.svg" alt="${nm}" onerror="this.replaceWith(document.createTextNode(tileName(${tileId})))">`;
  }
  document.body.appendChild(ghost);
  const dx = tRect.left - sX, dy = tRect.top - sY;
  const endRot = p === 1 ? -90 : (p === 2 ? 180 : (p === 3 ? 90 : 0));
  if (ghost.animate) {
    const anim = ghost.animate([
      { transform: `translate(0px, 0px) scale(1.25) rotate(0deg)`, opacity: 0.95 },
      { transform: `translate(${dx}px, ${dy}px) scale(1) rotate(${endRot}deg)`, opacity: 1 }
    ], { duration: 240, easing: 'cubic-bezier(0.2, 0.85, 0.3, 1)', fill: 'forwards' });
    anim.onfinish = () => { ghost.remove(); if (targetEl) targetEl.style.opacity = '1'; };
  } else {
    ghost.remove();
    if (targetEl) targetEl.style.opacity = '1';
  }
}
