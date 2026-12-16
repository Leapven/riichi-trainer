const CT = { suitPref: -1, curSuit: 0, handIds: [], waits: [], picked: new Set(), checked: false, solved: 0, total: 0 };
const SUIT_LABEL = ['Ман (m)', 'Пин (p)', 'Соу (s)'];

function startChinitsuTrainer() {
  if (tmr) clearTimeout(tmr);
  if (autoTmr) clearTimeout(autoTmr);
  G.pCnt=4; mode = 'chinitsu';
  document.getElementById('hud').classList.add('hide');
  document.getElementById('table').classList.add('hide');
  document.getElementById('extra-trainer').classList.add('hide');
  document.getElementById('b-tr').classList.add('hide');
  document.getElementById('b-tap').classList.add('hide');
  document.getElementById('chinitsu-trainer').classList.remove('hide');
  generateChinitsuPuzzle();
}

function generateChinitsuPuzzle() {
  CT.checked = false;
  CT.picked.clear();
  document.getElementById('ct-explain').classList.add('hide');
  document.getElementById('ct-check-btn').classList.remove('hide');
  document.getElementById('ct-next-btn').classList.add('hide');
  const suit = CT.suitPref >= 0 ? CT.suitPref : Math.floor(Math.random() * 3);
  CT.curSuit = suit;
  const base = suit * 9;
  let bestCounts = null, bestWaits = [];
  for (let attempt = 0; attempt < 60; attempt++) {
    const c = new Int8Array(34);
    let ok = true;
    if (attempt > 25 && Math.random() < 0.12) {
      const nums = [0,1,2,3,4,5,6,7,8].sort(() => Math.random() - 0.5).slice(0, 7);
      for (const n of nums) c[base + n] = 2;
    } else {
      const pairN = Math.floor(Math.random() * 9);
      c[base + pairN] += 2;
      for (let s = 0; s < 4; s++) {
        if (Math.random() < 0.76) {
          const st = Math.floor(Math.random() * 7);
          if (c[base+st]<4 && c[base+st+1]<4 && c[base+st+2]<4) {
            c[base+st]++; c[base+st+1]++; c[base+st+2]++;
          } else { ok = false; break; }
        } else {
          const tr = Math.floor(Math.random() * 9);
          if (c[base+tr] <= 1) c[base+tr] += 3;
          else { ok = false; break; }
        }
      }
    }
    if (!ok) continue;
    const present = [];
    for (let n = 0; n < 9; n++) if (c[base + n] > 0) present.push(base + n);
    const rmT = present[Math.floor(Math.random() * present.length)];
    c[rmT]--;
    const waits = [];
    for (let n = 0; n < 9; n++) {
      const wt = base + n;
      if (c[wt] >= 4) continue;
      c[wt]++;
      if (isAgariFast(c, 0)) waits.push(wt);
      c[wt]--;
    }
    if (waits.length > bestWaits.length) {
      bestCounts = Int8Array.from(c);
      bestWaits = waits;
      if (waits.length >= 3 && Math.random() < 0.75) break;
    }
  }
  const ids = [];
  for (let n = 0; n < 9; n++) {
    const t = base + n, count = bestCounts[t];
    for (let k = 0; k < count; k++) {
      const copyIdx = (n === 4) ? ((k % 3) + 1) : k;
      ids.push(t * 4 + copyIdx);
    }
  }
  srt(ids);
  CT.handIds = ids;
  CT.waits = bestWaits;
  renderChinitsuPuzzle();
}

function explainChinitsuWait(hand13Ids, waitType) {
  const c = toC(hand13Ids);
  c[waitType]++;
  const variants = [];
  function solve(cnt, idx, sets, pT) {
    while (idx < 34 && cnt[idx] === 0) idx++;
    if (idx >= 34) {
      const roles = [];
      if (pT === waitType) roles.push({ priority: 2, targetIdx: 4, desc: `Танки (ожидание в пару ${(waitType%9)+1}-${(waitType%9)+1})` });
      sets.forEach((s, sIdx) => {
        if (s.k === 'k' && s.t === waitType) {
          roles.push({ priority: 3, targetIdx: sIdx, desc: `Шампон (закрытие триплета ${(waitType%9)+1}-${(waitType%9)+1}-${(waitType%9)+1})` });
        } else if (s.k === 's' && waitType >= s.t && waitType <= s.t + 2) {
          const pos = waitType - s.t, n1 = (s.t%9)+1, n2 = n1+1, n3 = n1+2;
          if (pos === 1) roles.push({ priority: 4, targetIdx: sIdx, desc: `Канчан (в дырку ${n1}–[${n2}]–${n3})` });
          else if ((pos === 2 && (s.t%9) === 0) || (pos === 0 && (s.t%9) === 6)) roles.push({ priority: 4, targetIdx: sIdx, desc: `Пенчан (краевое в стрит ${n1}-${n2}-${n3})` });
          else roles.push({ priority: 5, targetIdx: sIdx, desc: `Рянмен (двустороннее в стрит ${n1}-${n2}-${n3})` });
        }
      });
      roles.sort((a, b) => b.priority - a.priority);
      const bestRole = roles[0];
      const blk = sets.map(s => s.k === 'k' ? [s.t, s.t, s.t] : [s.t, s.t+1, s.t+2]);
      blk.push([pT, pT]);
      const allDescs = [...new Set(roles.map(r => r.desc))];
      variants.push({ priority: bestRole ? bestRole.priority : 1, waitKind: allDescs.join(' или '), blocks: blk, winBlockIdx: bestRole ? bestRole.targetIdx : 0, waitTile: waitType });
      return;
    }
    if (cnt[idx] >= 3) { cnt[idx] -= 3; sets.push({k:'k', t:idx}); solve(cnt, idx, sets, pT); sets.pop(); cnt[idx] += 3; }
    if (idx < 27 && (idx % 9) <= 6 && cnt[idx+1] > 0 && cnt[idx+2] > 0) {
      cnt[idx]--; cnt[idx+1]--; cnt[idx+2]--; sets.push({k:'s', t:idx}); solve(cnt, idx, sets, pT); sets.pop(); cnt[idx]++; cnt[idx+1]++; cnt[idx+2]++;
    }
  }
  for (let p = 0; p < 34; p++) {
    if (c[p] >= 2) { c[p] -= 2; solve(c, 0, [], p); c[p] += 2; }
  }
  let pairs = 0; const chiiBlocks = [];
  for (let i = 0; i < 34; i++) if (c[i] === 2) { pairs++; chiiBlocks.push([i, i]); }
  if (pairs === 7) {
    const wIdx = chiiBlocks.findIndex(b => b[0] === waitType);
    variants.push({ priority: 1, waitKind: `Чиитойцу Танки (7-я пара ${(waitType%9)+1}-${(waitType%9)+1})`, blocks: chiiBlocks, winBlockIdx: wIdx, waitTile: waitType });
  }
  variants.sort((a, b) => b.priority - a.priority);
  return variants[0];
}

function renderChinitsuPuzzle() {
  document.getElementById('s-badge').textContent = 'Тренажёр Чинитсу';
  document.getElementById('s-badge').className = 'badge tenpai';
  document.getElementById('f-badge').classList.add('hide');
  document.getElementById('ct-stat').textContent = `Верно полностью: ${CT.solved} из ${CT.total}`;
  document.getElementById('ct-hand').innerHTML = CT.handIds.map(id => tHTML(id)).join('');
  const base = CT.curSuit * 9;
  let optsHtml = '';
  for (let n = 0; n < 9; n++) {
    const t = base + n, isWait = CT.waits.includes(t), isPicked = CT.picked.has(t);
    let cls = 'ct-opt';
    if (!CT.checked) { if (isPicked) cls += ' picked'; }
    else {
      if (isWait && isPicked) cls += ' ans-ok';
      else if (isWait && !isPicked) cls += ' ans-miss';
      else if (!isWait && isPicked) cls += ' ans-wrong';
    }
    optsHtml += `<div class="${cls}" data-ctopt="${t}">${tHTML(t, {raw: true, sz: 'rv'})}<span class="ct-opt-lbl">${n + 1}</span></div>`;
  }
  document.getElementById('ct-options').innerHTML = optsHtml;
}

function checkChinitsuAnswer() {
  if (CT.checked) return;
  CT.checked = true; CT.total++;
  const handCounts = toC(CT.handIds);
  const allCorrect = CT.waits.every(w => CT.picked.has(w)) && [...CT.picked].every(p => CT.waits.includes(p));
  if (allCorrect) CT.solved++;
  renderChinitsuPuzzle();
  document.getElementById('ct-check-btn').classList.add('hide');
  document.getElementById('ct-next-btn').classList.remove('hide');
  const expBox = document.getElementById('ct-explain');
  expBox.classList.remove('hide');
  let html = `<div class="exp-head" style="color:${allCorrect?'#4ade80':'#fde047'}">${allCorrect ? '✅ Идеально! Все ожидания найдены верно!' : `Найдено: ${CT.waits.filter(w=>CT.picked.has(w)).length} из ${CT.waits.length} ожиданий`}</div>`;
  for (const wt of CT.waits) {
    const found = CT.picked.has(wt), leftInWall = Math.max(0, 4 - handCounts[wt]);
    const exp = explainChinitsuWait(CT.handIds, wt);
    const blocksHtml = exp ? exp.blocks.map((b, bIdx) => {
      const isWinBlk = (bIdx === exp.winBlockIdx);
      let hlUsed = false;
      const tilesInBlk = b.map(t => {
        const hl = isWinBlk && t === wt && !hlUsed;
        if (hl) hlUsed = true;
        return tHTML(t, {raw: true, sz: 'mn', whl: hl});
      }).join('');
      return `<div class="exp-blk" style="${isWinBlk?'border-color:var(--gold);background:rgba(230,193,104,0.18);':''}">${tilesInBlk}</div>`;
    }).join('') : '';
    html += `<div class="exp-item ${found?'ok':'miss'}"><div><b>${found?'✓ Верно:':'⚠ Пропущено:'} Ожидание на ${(wt%9)+1} ${SUIT_LABEL[CT.curSuit]}</b> (осталось ${leftInWall} шт.)</div><div style="color:#cbd5e1;font-size:11px;">${exp ? exp.waitKind : ''}</div><div class="exp-blocks">${blocksHtml}</div></div>`;
  }
  for (const pt of CT.picked) {
    if (!CT.waits.includes(pt)) {
      const reason = handCounts[pt] >= 4
        ? 'Все 4 копии этого тайла уже находятся в вашей руке (5-го тайла в наборе не существует).'
        : 'При добавлении этого тайла рука не раскладывается на 4 сета и 1 пару.';
      html += `<div class="exp-item wrong"><b>✗ Ошибка: ${(pt%9)+1} ${SUIT_LABEL[CT.curSuit]} не даёт победу</b><span style="color:#fca5a5;font-size:11px;">${reason}</span></div>`;
    }
  }
  expBox.innerHTML = html;
}
