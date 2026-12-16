let BT = { active: false, step: 0, maxSteps: 6, history: [], trapScenario: false, trapType: -1, trapExplain: '', botWaitTypes: [] };

function startInteractiveBetaori() {
  if (tmr) clearTimeout(tmr);
  if (autoTmr) clearTimeout(autoTmr);
  mode = 'betaori';
  for(const id of ['side-3','seat-3','rv-3']) $(id).classList.remove('hide');
  BT.active = true; BT.step = 0; BT.maxSteps = 6; BT.history = [];
  document.getElementById('chinitsu-trainer').classList.add('hide');
  document.getElementById('extra-trainer').classList.add('hide');
  document.getElementById('b-tr').classList.add('hide');
  document.getElementById('b-tap').classList.add('hide');
  document.getElementById('hud').classList.remove('hide');
  document.getElementById('table').classList.remove('hide');
  document.getElementById('modal').classList.add('hide');

  G.pCnt = 4; G.rW = 0; G.dlr = 1; G.hon = 0; G.rPool = 1;
  G.sc = [25000, 24000, 25000, 25000];
  G.ml = [[],[],[],[]]; G.kita = [[],[],[],[]]; G.rv = [[],[],[],[]];
  G.riichi = [false, true, false, false]; G.dblR = [false,false,false,false];
  G.ipp = [false, true, false, false]; G.tf = [false,false,false,false]; G.rf = [false,false,false,false];
  G.tedashiIdx = [-1,-1,-1,-1]; G.winHl = null; G.forbid = []; G.pRiichi = false;

  let perm = [0, 1, 2].sort(() => Math.random() - 0.5);
  let s0 = perm[0] * 9, s1 = perm[1] * 9, s2 = perm[2] * 9;
  let sn0 = ['m','p','s'][perm[0]], sn1 = ['m','p','s'][perm[1]], sn2 = ['m','p','s'][perm[2]];

  let scType = Math.floor(Math.random() * 4);
  BT.trapScenario = (scType >= 2);
  let used = new Int8Array(34);
  let take = t => { let c = used[t]++; return t * 4 + (c % 4); };

  G.dInd = [take(s1 + 3)];
  G.uInd = [take(s2 + 1)];

  let bot1HandT = [], bot1RiverT = [], playerRiverT = [], playerHandT = [], drawQueueT = [], botTurnDraws = [];

  if (scType === 0) {
    bot1HandT = [s0+2, s0+3, s0+4, s0+6, s0+7, s1+2, s1+3, s1+4, s2+4, s2+5, s2+6, 28, 28];
    BT.botWaitTypes = [s0+5, s0+8];
    bot1RiverT = [s0+0, s1+4, s2+3, 27, 29, 31, s1+7, s2+6];
    playerRiverT = [27, 29, 30, s0+1, s1+8, s2+7];
    G.rv[2] = [take(31), take(s2+1), take(s2+1), take(30), take(s0+1), take(s1+0)].map(id => ({id, side:false, dim:false}));
    G.rv[3] = [take(31), take(s2+1), take(s0+1), take(29), take(s2+8), take(32)].map(id => ({id, side:false, dim:false}));
    playerHandT = [31, s2+0, s1+1, s2+1, s0+5, s0+8, s0+4, s1+3, s1+5, s2+4, s2+5, 32, 33, s0+3];
    drawQueueT = [s1+6, s2+8, 32, s0+2, s1+2];
    botTurnDraws = [
      [s0+0, s1+4, 32],
      [27, s2+3, 32],
      [29, s1+7, s0+2],
      [s2+6, 30, s1+0],
      [s0+0, 27, 29]
    ];
  } else if (scType === 1) {
    bot1HandT = [s0+1, s0+2, s1+3, s1+4, s1+5, s2+2, s2+3, s2+4, s2+6, s2+7, s2+8, 32, 32];
    BT.botWaitTypes = [s0+0, s0+3];
    bot1RiverT = [s1+1, s1+7, s2+3, s0+7, 27, 28, 30, s2+5];
    playerRiverT = [27, 28, 29, s0+8, s1+0, s2+7];
    G.rv[2] = [take(33), take(33), take(s0+6), take(29), take(31), take(s1+8)].map(id => ({id, side:false, dim:false}));
    G.rv[3] = [take(33), take(s2+2), take(s1+0), take(29), take(31), take(s0+6)].map(id => ({id, side:false, dim:false}));
    playerHandT = [33, s2+0, s1+4, s2+8, s0+0, s0+3, s0+4, s0+5, s1+2, s1+5, s2+1, s2+4, 31, 32];
    drawQueueT = [s0+4, 31, s1+6, s2+2, s0+5];
    botTurnDraws = [
      [s1+1, 31, s0+6],
      [s2+3, s1+7, 29],
      [s0+7, 28, s2+2],
      [30, s2+5, s1+8],
      [27, s1+1, 30]
    ];
  } else if (scType === 2) {
    bot1HandT = [s0+0, s0+1, s1+1, s1+2, s1+3, s1+5, s1+6, s1+7, s2+2, s2+3, s2+4, 31, 31];
    BT.botWaitTypes = [s0+2];
    bot1RiverT = [s0+5, s1+0, s2+0, s2+8, 27, 28, 29, 30];
    playerRiverT = [27, 28, 30, s0+8, s1+8, s2+7];
    G.rv[2] = [take(s1+8), take(s2+7), take(27), take(28), take(33), take(33)].map(id => ({id, side:false, dim:false}));
    G.rv[3] = [take(s0+8), take(s1+7), take(29), take(30), take(33), take(32)].map(id => ({id, side:false, dim:false}));
    BT.trapType = s0 + 2;
    BT.trapExplain = `В реке соперника лежала <b>6${sn0}</b>, поэтому <b>3${sn0}</b> являлась <b>Суджи (риск 5%)</b> и защищала от Рянмена 3-6${sn0}. Но соперник ждал в краевой <b>Пенчан 1-2${sn0} на 3${sn0}</b>! При руке из опасных центральных бессуджи (18–25%) сброс Суджи <b>3${sn0}</b> — это <b>100% верное математическое решение</b>, даже когда оно попадает в редкий Пенчан.`;
    playerHandT = [s0+2, s0+3, s0+4, s1+3, s1+4, s1+5, s2+3, s2+4, s2+5, s1+2, s2+2, 31, 32, 32];
    drawQueueT = [33, s1+6, s2+6, s0+6, s1+2];
    botTurnDraws = [
      [s1+0, s2+0, 32],
      [s2+8, 27, s0+8],
      [28, 29, s1+7],
      [30, s0+5, 27],
      [s1+0, 28, 29]
    ];
  } else {
    bot1HandT = [s0+1, s0+2, s0+3, s0+5, s0+6, s0+7, s1+1, s1+1, s2+2, s2+3, s2+4, s2+6, s2+6];
    BT.botWaitTypes = [s1+1, s2+6];
    bot1RiverT = [s1+4, s0+0, s0+8, s2+0, 27, 28, 29, 30];
    playerRiverT = [27, 29, 30, s0+7, s1+8, s2+8];
    G.rv[2] = [take(s0+7), take(s2+8), take(27), take(28), take(31), take(31)].map(id => ({id, side:false, dim:false}));
    G.rv[3] = [take(s0+6), take(s1+8), take(29), take(30), take(31), take(32)].map(id => ({id, side:false, dim:false}));
    BT.trapType = s1 + 1;
    BT.trapExplain = `Соперник ранее сбросил <b>5${sn1}</b>, поэтому <b>2${sn1}</b> стала <b>Суджи (риск 4%)</b> и не била в Рянмен 2-5${sn1}. Однако у соперника было ожидание в две пары — <b>Шампон на 2${sn1} и 7${sn2}</b>! Поскольку в вашей руке не было Генбутсу и Кабе, выбор Суджи <b>2${sn1}</b> — <b>абсолютно правильный ход по теории Бетаори</b>.`;
    playerHandT = [s1+1, s0+3, s0+4, s1+3, s1+5, s2+3, s2+4, s2+5, s2+6, s0+2, s1+2, 32, 33, 33];
    drawQueueT = [31, s0+5, s2+2, 32, s1+6];
    botTurnDraws = [
      [s0+0, s2+0, 32],
      [s0+8, 27, s1+8],
      [28, 29, s2+8],
      [30, s1+4, 27],
      [s0+0, 28, 30]
    ];
  }

  let rSet = new Set(bot1RiverT);
  playerHandT = playerHandT.map(t => rSet.has(t) ? (s0 + 4) : t);
  drawQueueT = drawQueueT.map(t => rSet.has(t) ? (s1 + 3) : t);

  G.h[1] = bot1HandT.map(t => take(t));
  G.rv[1] = bot1RiverT.map((t, idx) => ({ id: take(t), side: idx === bot1RiverT.length - 1, dim: false }));
  G.rv[0] = playerRiverT.map(t => ({ id: take(t), side: false, dim: false }));
  G.h[2] = Array.from({length:13}, () => take(27));
  G.h[3] = Array.from({length:13}, () => take(28));
  G.h[0] = playerHandT.map(t => take(t));
  G.drw = G.h[0][G.h[0].length - 1];
  srt(G.h[0]);

  G.wall = drawQueueT.map(t => take(t));
  BT.botTurnDraws = botTurnDraws.map(roundArr => roundArr.map(t => take(t)));

  G.turn = 0; G.ph = 'play';
  document.getElementById('side-3').classList.remove('hide');
  document.getElementById('seat-3').classList.remove('hide');
  document.getElementById('rv-3').classList.remove('hide');

  showBanner('🛡 БЕТАОРИ: Продержитесь 6 ходов в защите!', 1300);
  render();
}

function handleBetaoriPlayerDiscard(id) {
  let t = id >> 2;
  let dMap = calcLiveDangerMap();
  let ranked = [...G.h[0]].map(hid => ({
    id: hid, t: hid >> 2, pct: dMap.get(hid).pct, reason: dMap.get(hid).reason
  })).sort((a, b) => a.pct - b.pct);

  let bestSafe = ranked[0];
  let pickedInfo = ranked.find(x => x.t === t) || bestSafe;
  G.ph='bot';
  BT.step++;

  let isHit = BT.botWaitTypes.includes(t);
  let isSujiTrap = isHit && BT.trapScenario && t === BT.trapType && pickedInfo.pct <= bestSafe.pct + 2;
  let isRisky = pickedInfo.pct > bestSafe.pct + 4;
  let status = isSujiTrap ? 'trap_ok' : (isHit ? 'ron' : (isRisky ? 'risky' : 'ok'));

  BT.history.push({
    step: BT.step,
    pickedId: id,
    pickedPct: pickedInfo.pct,
    pickedReason: pickedInfo.reason,
    bestId: bestSafe.id,
    bestPct: bestSafe.pct,
    bestReason: bestSafe.reason,
    status
  });

  let idx = G.h[0].indexOf(id);
  if (idx >= 0) G.h[0].splice(idx, 1);
  srt(G.h[0]);
  G.drw = null; G.ipp[1] = false;
  G.rv[0].push({ id, side: false, dim: false });
  render();
  animateTileToRiver(0, id);

  if (isHit) {
    ET.total++;
    if (isSujiTrap) {
      ET.solved++;
      showBanner('РОН! (Ловушка Суджи — Ход верный!)', 1400);
      tmr = setTimeout(() => showBetaoriResultModal(
        '✅ Теоретически ВЕРНЫЙ ход! (Ловушка Суджи)',
        `Статистика Бетаори: ${ET.solved} / ${ET.total} • Вы выбрали самый безопасный тайл (${pickedInfo.pct}%)`,
        id, true, BT.trapExplain
      ), 1200);
    } else {
      showBanner('РОН! Вы набросили в Риичи!', 1400);
      tmr = setTimeout(() => showBetaoriResultModal(
        `❌ Наброс в Рон на ходе ${BT.step} из ${BT.maxSteps}!`,
        `Вы сбросили опасный тайл (${pickedInfo.pct}% — ${pickedInfo.reason})`,
        id, false,
        `На ходе #${BT.step} вы сбросили тайл с риском <b>${pickedInfo.pct}%</b> и попали в ожидание соперника. В руке был надёжный выход: <b>${bestSafe.pct}% (${bestSafe.reason})</b>.`
      ), 1200);
    }
    return;
  }

  if (isRisky) {
    showBanner(`⚠️ Риск ${pickedInfo.pct}% (пронесло, в руке был ${bestSafe.pct}%)`, 1100);
  }

  if (BT.step >= BT.maxSteps || G.wall.length === 0) {
    ET.total++;
    const riskyCnt = BT.history.filter(h => h.status === 'risky').length;
    if (riskyCnt === 0) ET.solved++;
    showBanner(riskyCnt === 0 ? '🏆 БЕТАОРИ ПРОЙДЕН ИДЕАЛЬНО (6/6)!' : `🏁 Вы выжили 6 ходов (рискованных: ${riskyCnt})`, 1400);
    tmr = setTimeout(() => showBetaoriResultModal(
      riskyCnt === 0 ? '🏆 Идеальный Бетаори! Все 6 ходов без ошибок!' : `🏁 Раздача завершена! Вы выжили (неточных ходов: ${riskyCnt} из ${BT.maxSteps})`,
      `Статистика идеальных Бетаори: ${ET.solved} / ${ET.total}`,
      null, riskyCnt === 0,
      riskyCnt === 0
        ? 'Вы безупречно отыграли все 6 ходов на живом столе, читая Генбутсу, Кабе, 4-е благородные и Суджи!'
        : `Вы дожили до конца 6 ходов без наброса в Рон, но в <b>${riskyCnt}</b> из 6 ходов сбрасывали неоправданно опасные тайлы, когда в руке была более надёжная защита. Изучите сводку ваших ходов ниже:`
    ), 1200);
    return;
  }

  const botRoundIdx = BT.step - 1;
  const bTiles = (BT.botTurnDraws && BT.botTurnDraws[botRoundIdx]) || [108, 112, 116];

  function runBotStep(bIdx) {
    if (mode !== 'betaori') return;
    if (bIdx > 3) {
      let nextDraw = G.wall.shift();
      G.turn = 0; G.drw = nextDraw; G.h[0].push(nextDraw); G.ph = 'play';
      if (!isRisky) showBanner(`Ход защиты ${BT.step + 1} из ${BT.maxSteps}`, 650);
      render();
      return;
    }
    G.ph = 'bot'; G.turn = bIdx;
    const bTile = bTiles[bIdx - 1];
    G.drw = bTile;
    render();
    tmr = setTimeout(() => {
      if (mode !== 'betaori') return;
      G.drw = null;
      G.tedashiIdx[bIdx] = -1;
      G.rv[bIdx].push({ id: bTile, side: false, dim: false });
      render();
      animateTileToRiver(bIdx, bTile);
      tmr = setTimeout(() => runBotStep(bIdx + 1), 270);
    }, 250);
  }

  tmr = setTimeout(() => runBotStep(1), 320);
}

function showBetaoriResultModal(title, sub, hitId, isSuccess, explainHtml) {
  G.ph = 'modal';
  document.getElementById('modal').classList.remove('hide');
  document.getElementById('m-t').textContent = title;
  document.getElementById('m-t').style.color = isSuccess ? '#4ade80' : '#fde047';
  document.getElementById('m-s').textContent = sub;

  let botH = G.h[1].slice(); srt(botH);
  let waitIcons = BT.botWaitTypes.map(wt => tHTML(wt, {raw:true, sz:'rv', whl:true})).join('');
  document.getElementById('m-h').innerHTML = `
    <div style="width:100%;font-size:11px;color:var(--gold);font-weight:800;text-align:center;margin-bottom:4px;">Раскрытая рука Риичи-бота и его реальные ожидания:</div>
    ${botH.map(i => tHTML(i, {sz:'rv'})).join('')}
    <div class="win-box"><span>ЖДАЛ НА</span><div style="display:flex;gap:2px;">${waitIcons}</div></div>
  `;

  let histHtml = BT.history.map(h => {
    const badge = h.status === 'ok' || h.status === 'trap_ok'
      ? `<span style="color:#4ade80;font-weight:800;">✅ Оптимально (${h.pickedPct}%)</span>`
      : (h.status === 'risky'
          ? `<span style="color:#fde047;font-weight:800;">⚠️ Риск ${h.pickedPct}% (пронесло)</span>`
          : `<span style="color:#f87171;font-weight:800;">❌ Наброс в Рон (${h.pickedPct}%)</span>`);
    return `
      <div class="yr" style="flex-direction:column;align-items:flex-start;gap:3px;border-bottom:1px solid rgba(255,255,255,0.1);padding:5px 0;">
        <div style="display:flex;justify-content:space-between;width:100%;align-items:center;">
          <span style="display:flex;align-items:center;gap:5px;"><b>Ход #${h.step}:</b> Ваш сброс ${tHTML(h.pickedId, {sz:'mn'})}</span>
          ${badge}
        </div>
        <div style="font-size:10.5px;color:#cbd5e1;display:flex;align-items:center;gap:4px;flex-wrap:wrap;">
          <span>Ваш тайл: ${h.pickedReason}</span> •
          <span style="color:#86efac;display:inline-flex;align-items:center;gap:3px;">Лучший: ${tHTML(h.bestId, {sz:'mn'})} (<b>${h.bestPct}%</b> — ${h.bestReason})</span>
        </div>
      </div>
    `;
  }).join('');

  document.getElementById('m-y').innerHTML = `
    <div style="background:rgba(255,255,255,0.06);padding:8px;border-radius:6px;line-height:1.4;color:#e2e8f0;margin-bottom:4px;">${explainHtml}</div>
    <div style="font-weight:800;color:var(--gold);font-size:11.5px;">📋 Сводка всех ваших решений по ходам:</div>
    ${histHtml}
  `;
  document.getElementById('m-d').innerHTML = '';
  let oldDw = document.getElementById('b-dw-toggle'), oldP = document.getElementById('dw-panel'), oldLg = document.getElementById('b-log-toggle'), oldLp = document.getElementById('log-panel');
  if (oldDw) oldDw.remove(); if (oldP) oldP.remove(); if (oldLg) oldLg.remove(); if (oldLp) oldLp.remove();
  document.getElementById('b-next').textContent = 'Следующая раздача Бетаори ▶';
}

function calcTileDangerForEnemy(t, rSet, totalVis, tableVis, doraTypes) {
  if (rSet.has(t)) return { pct: 0, reason: 'Генбутсу (100% безопасно, уже в дискарде врага)' };
  let doraAdd = doraTypes.includes(t) ? 4 : 0;
  if (t >= 27) {
    let onTable = tableVis[t];
    if (onTable >= 3 || totalVis[t] >= 4) {
      return { pct: 0, reason: '4-й благородный (3 уже на столе: Шампон и Танки невозможны, только Кокуши)' };
    }
    if (onTable === 2) return { pct: 2 + doraAdd, reason: 'Вышло 2 на столе (Шампон невозможен, риск только на редкий Танки)' };
    if (onTable === 1) return { pct: 5 + doraAdd, reason: 'Вышел 1 на столе (возможен Шампон или Танки)' };
    return { pct: 11 + doraAdd, reason: 'Живой благородный (0 на столе, опасен на Шампон и Танки)' };
  }

  let s = Math.floor(t / 9), n = t % 9;
  let sn = ['m', 'p', 's'][s];
  let kabeLeft = (n >= 2) && (totalVis[t - 1] >= 4 || totalVis[t - 2] >= 4);
  let kabeRight = (n <= 6) && (totalVis[t + 1] >= 4 || totalVis[t + 2] >= 4);
  let sujiLeft = (n >= 3) && (rSet.has(t - 3) || kabeLeft);
  let sujiRight = (n <= 5) && (rSet.has(t + 3) || kabeRight);
  let oneChanceLeft = (n >= 2) && (totalVis[t - 1] === 3 || totalVis[t - 2] === 3);
  let oneChanceRight = (n <= 6) && (totalVis[t + 1] === 3 || totalVis[t + 2] === 3);

  if (n === 0 || n === 8) {
    let isKabe = (n === 0) ? kabeRight : kabeLeft;
    let isSuji = (n === 0) ? sujiRight : sujiLeft;
    let isOneCh = (n === 0) ? oneChanceRight : oneChanceLeft;
    if (isKabe) return { pct: 1 + doraAdd, reason: 'Кабе (No-chance): все 4 копии соседнего тайла видимы' };
    if (isSuji) return { pct: 2 + doraAdd, reason: `Суджи-терминал к ${n===0?4:6}${sn} (защищён от Рянмена)` };
    if (isOneCh) return { pct: 5 + doraAdd, reason: 'Уан-шанс (видимы 3 из 4 соседних связок)' };
    return { pct: 9 + doraAdd, reason: `Терминал без Суджи (опасен на Рянмен ${n===0?'1-4':'6-9'}${sn})` };
  }
  if (n === 1 || n === 7) {
    let isKabe = (n === 1) ? kabeRight : kabeLeft;
    let isSuji = (n === 1) ? sujiRight : sujiLeft;
    if (isKabe) return { pct: 2 + doraAdd, reason: `Кабе (No-chance): все 4 копии ${n===1?3:7}${sn} видимы` };
    if (isSuji) return { pct: 4 + doraAdd, reason: `Суджи к 5${sn} (отсечён Рянмен, возможен только Канчан/Шампон)` };
    return { pct: 14 + doraAdd, reason: `Опасный тайл ${n+1}${sn} без Суджи` };
  }
  if (n === 2 || n === 6) {
    let isKabe = (n === 2) ? kabeRight : kabeLeft;
    let isSuji = (n === 2) ? sujiRight : sujiLeft;
    if (isKabe) return { pct: 3 + doraAdd, reason: 'Кабе (Стена) отсекает центральный Рянмен' };
    if (isSuji) return { pct: 5 + doraAdd, reason: `Суджи к ${n===2?6:4}${sn} (нет Рянмена, но возможен Пенчан/Канчан)` };
    return { pct: 18 + doraAdd, reason: `Опасный тайл ${n+1}${sn} без Суджи` };
  }
  if (sujiLeft && sujiRight) return { pct: 3 + doraAdd, reason: `Накасуджи ${n+1}${sn} (защищён с обеих сторон)` };
  if (sujiLeft || sujiRight) return { pct: 12 + doraAdd, reason: `Катасуджи ${n+1}${sn} (прикрыта только одна сторона)` };
  return { pct: 23 + doraAdd, reason: `Центральный бессуджи ${n+1}${sn} (двойная угроза Рянмена)` };
}

function calcLiveDangerMap() {
  let enemies = Array.from({length: G.pCnt}, (_, i) => i).filter(i => i !== 0 && G.riichi[i]);
  if (!enemies.length) return null;
  let totalVis = getVis(G, G.h[0]);
  let tableVis = getTableOnlyVis();
  let doraT = G.dInd.map(i => nextD(i >> 2));
  let map = new Map();
  for (let id of G.h[0]) {
    let t = id >> 2, maxPct = 0, worstReason = '';
    for (let ep of enemies) {
      let rSet = discardedTypes(ep);
      let res = calcTileDangerForEnemy(t, rSet, totalVis, tableVis, doraT);
      if (res.pct >= maxPct) { maxPct = res.pct; worstReason = res.reason; }
    }
    map.set(id, { pct: maxPct, reason: worstReason });
  }
  return map;
}
