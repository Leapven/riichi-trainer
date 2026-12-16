function showM(t, s, win, wId, tsumo, yl, dl) {

  G.summary=[t,s,win,wId,tsumo,yl,dl]; saveState();
  render(); document.getElementById('modal').classList.remove('hide');
  const mtEl = document.getElementById('m-t');
  mtEl.textContent = t; mtEl.style.color = 'var(--gold)';
  document.getElementById('m-s').textContent = s;
  const h13 = G.h[win].slice();
  if (wId !== null && tsumo) { const wi = h13.indexOf(wId); if (wi >= 0) h13.splice(wi, 1); }
  srt(h13);
  const mHtml = G.ml[win].map(m=>renderMeldHTML(m, win)).join('');
  const kHtml = G.kita[win].length ? `<div class="m-grp">${G.kita[win].map(i=>tHTML(i,{sz:'mn'})).join('')}</div>` : '';
  const winBox = wId!==null ? `<div class="win-box"><span>${tsumo?'ЦУМО':'РОН'}</span>${tHTML(wId,{sz:'rv',whl:true})}</div>` : '';
  document.getElementById('m-h').innerHTML = h13.map(i=>tHTML(i,{sz:'rv'})).join('') + mHtml + kHtml + winBox;
  document.getElementById('m-y').innerHTML = yl.map(y=>`<div class="yr"><span>${y.n}</span><b style="color:var(--gold)">${typeof y.h==='number'?y.h+' Хан':y.h}</b></div>`).join('');
  const idxs = Array.from({length:G.pCnt},(_,i)=>i);
  document.getElementById('m-d').innerHTML = idxs.map(p=>`<div class="db"><span>${p===0?'Вы':'Бот '+WS[sWind(p)]}</span><span>${G.sc[p]} <b class="${dl[p]>0?'pos':(dl[p]<0?'neg':'')}">(${dl[p]>0?'+'+dl[p]:dl[p]})</b></span></div>`).join('');
  const nextBtn = document.getElementById('b-next');
  nextBtn.textContent = 'Дальше';

  const card = document.getElementById('m-card');
  const oldBtn = document.getElementById('b-dw-toggle'), oldBox = document.getElementById('dw-panel');
  const oldLogBtn = document.getElementById('b-log-toggle'), oldLogBox = document.getElementById('log-panel');
  if (oldBtn) oldBtn.remove(); if (oldBox) oldBox.remove();
  if (oldLogBtn) oldLogBtn.remove(); if (oldLogBox) oldLogBox.remove();

  if (G.dead && G.dead.length) {
    const dwBtn = document.createElement('button');
    dwBtn.id = 'b-dw-toggle'; dwBtn.className = 'btn'; dwBtn.style.cssText = 'width:100%;padding:7px;';
    dwBtn.textContent = '👁 Показать мёртвую стену и следующие тайлы';
    const dwBox = document.createElement('div');
    dwBox.id = 'dw-panel'; dwBox.className = 'hide';
    const doraRow = G.dead.slice(0, 5).map((id, idx) => tHTML(id, {sz: 'mn', whl: idx < G.dInd.length})).join('');
    const uraRow = G.dead.slice(5, 10).map((id, idx) => tHTML(id, {sz: 'mn', whl: G.riichi[win] && idx < G.uInd.length})).join('');
    const rinshanRow = G.dead.slice(10, 14).map(id => tHTML(id, {sz: 'mn'})).join('');
    const nextWallRow = G.wall.slice(0, 12).map(id => tHTML(id, {sz: 'mn'})).join('');
    dwBox.innerHTML = `<div class="dw-row"><span class="dw-lbl">Индик. Доры:</span>${doraRow}<span style="margin-left:6px;color:#94a3b8;font-size:10px;">Риншан:</span>${rinshanRow}</div><div class="dw-row"><span class="dw-lbl">Индик. Ура:</span>${uraRow}</div><div class="dw-row"><span class="dw-lbl">След. в стене:</span>${nextWallRow || '<span>Стена пуста</span>'}</div>`;
    dwBtn.onclick = () => {
      const hidden = dwBox.classList.toggle('hide');
      dwBtn.textContent = hidden ? '👁 Показать мёртвую стену и следующие тайлы' : '🔼 Скрыть мёртвую стену';
    };
    card.insertBefore(dwBtn, nextBtn);
    card.insertBefore(dwBox, nextBtn);
  }

  if (G.moveLog && G.moveLog.length && mode !== 'betaori') {
    let mistakes = G.moveLog.filter(m => !m.isOpt);
    let acc = Math.round(((G.moveLog.length - mistakes.length) / G.moveLog.length) * 100);
    let logBtn = document.createElement('button');
    logBtn.id = 'b-log-toggle'; logBtn.className = 'btn';
    logBtn.style.cssText = 'width:100%;padding:7px;border-color:#38bdf8;color:#7dd3fc;';
    logBtn.textContent = `📊 Разбор ходов (Точность: ${acc}% • Неточностей: ${mistakes.length})`;

    let logBox = document.createElement('div');
    logBox.id = 'log-panel'; logBox.className = 'hide';
    logBox.innerHTML = !mistakes.length
      ? `<div style="color:#4ade80;font-weight:800;text-align:center;">🌟 Идеальная раздача! Все ваши сбросы совпали с рекомендациями Тренера.</div>`
      : mistakes.map(m => `
        <div class="log-item">
          <div style="display:flex;justify-content:space-between;font-weight:800;">
            <span>Ход #${m.turn}</span>
            <span style="color:#fde047">Укеире: ${m.chosenUke} шт. вместо ${m.bestUke} шт.</span>
          </div>
          <div style="display:flex;gap:1px;flex-wrap:wrap;">${m.hand.map(x => tHTML(x, {sz:'mn', whl: x===m.bestId})).join('')}</div>
          <div style="display:flex;align-items:center;gap:6px;margin-top:2px;">
            <span style="color:#fca5a5">Ваш сброс:</span>${tHTML(m.chosenId, {sz:'mn'})}
            <span style="color:#86efac;margin-left:6px;">Лучший ход:</span>${tHTML(m.bestId, {sz:'mn'})}
          </div>
        </div>
      `).join('');

    logBtn.onclick = () => logBox.classList.toggle('hide');
    card.insertBefore(logBtn, nextBtn);
    card.insertBefore(logBox, nextBtn);
  }
}

function showFinalStandings() {
  G.matchOver = true;

  saveState();
  const idxs = Array.from({length:G.pCnt},(_,i)=>i);
  if (G.rPool > 0) { const topP = [...idxs].sort((a,b)=>G.sc[b]-G.sc[a])[0]; G.sc[topP] += G.rPool * 1000; G.rPool = 0; }
  const order = [...idxs].sort((a,b) => G.sc[b] - G.sc[a]);
  const myPlace = order.indexOf(0) + 1, startSc = G.pCnt===3 ? 35000 : 25000;
  document.getElementById('modal').classList.remove('hide');
  const oldBtn = document.getElementById('b-dw-toggle'), oldBox = document.getElementById('dw-panel');
  const oldLogBtn = document.getElementById('b-log-toggle'), oldLogBox = document.getElementById('log-panel');
  if (oldBtn) oldBtn.remove(); if (oldBox) oldBox.remove();
  if (oldLogBtn) oldLogBtn.remove(); if (oldLogBox) oldLogBox.remove();
  const mtEl = document.getElementById('m-t');
  mtEl.textContent = `Матч окончен! Ваше место: ${myPlace}-е`; mtEl.style.color = 'var(--gold)';
  document.getElementById('m-s').textContent = `${G.pCnt===3?'Санма (3 игрока)':'Йонма (4 игрока)'} • ${roundLen===2?'Ханчан':'Тонпусен'}`;
  document.getElementById('m-h').innerHTML = ''; document.getElementById('m-d').innerHTML = '';
  const medals = ['🥇 1 место','🥈 2 место','🥉 3 место','4 место'];
  document.getElementById('m-y').innerHTML = order.map((p, idx) => {
    const diff = ((G.sc[p] - startSc) / 1000).toFixed(1);
    return `<div class="yr" style="padding:4px 0;font-size:14px;"><span><b>${medals[idx]}</b> — ${p===0?'Вы (Игрок)':'Бот '+WS[sWind(p)]}</span><span style="color:var(--gold);font-weight:800;">${G.sc[p]} (${diff>=0?'+'+diff:diff}k)</span></div>`;
  }).join('');
  document.getElementById('b-next').textContent = 'В главное меню';
}

function render() {
  if (['chinitsu', 'nanikiru', 'score_quiz'].includes(mode)) return;
  const isOrasu = (mode==='east'||mode==='south') && G.rW===roundLen-1 && G.dlr===G.pCnt-1;
  const wName = G.rW === 0 ? 'Восток' : 'Юг';
  document.getElementById('r-lbl').textContent = `${wName} ${G.dlr+1}${isOrasu?' (ОРАС)':''}`;
  document.getElementById('w-lbl').textContent = `Стена: ${G.wall.length}`;
  document.getElementById('h-txt').textContent = `Хонба: ${G.hon}`;
  document.getElementById('r-txt').textContent = `Риичи: ${G.rPool}`;

  for(let p=0;p<G.pCnt;p++){
    const sw = sWind(p), wEl = document.getElementById(`w-${p}`);
    wEl.textContent = WS[sw]; wEl.className = 'sw' + (sw===0?' east':'');
    document.getElementById(`sc-${p}`).textContent = G.sc[p];
    document.getElementById(`rs-${p}`).innerHTML = G.riichi[p] ? `<span class="r-stick"></span>` : '';
    document.getElementById(`seat-${p}`).className = 'seat' + (p===1||p===3?' v':'') + (G.turn===p?' turn':'');
    document.getElementById(`rv-${p}`).innerHTML = G.rv[p].map(d=>tHTML(d.id,{sz:'rv',side:d.side,dim:d.dim,whl:G.winHl===d.id})).join('');
    const mEl = document.getElementById(`ml-${p}`);
    if(mEl){
      const mH = G.ml[p].map(m => renderMeldHTML(m, p)).join('');
      const kH = G.kita[p].length ? `<div class="m-grp"><span style="font-size:9.5px;color:var(--gold);padding:0 2px;">北×${G.kita[p].length}</span>${tHTML(30,{raw:true,sz:'mn'})}</div>` : '';
      mEl.innerHTML = mH + kH;
    }
  }

  for(let p=1; p<G.pCnt; p++){
    const bHandEl = document.getElementById(`bhand-${p}`);
    if(bHandEl){
      if (xrayOn && G.h[p].length) {
        let copy = G.h[p].slice();
        srt(copy);
        bHandEl.innerHTML = copy.map(id => tHTML(id, {sz: 'mn'})).join('');
      } else {
        const cnt = G.h[p].length, isHoriz = (p === 2), baseCls = isHoriz ? 'bt-h' : 'bt-v';
        const hasDrawn = (G.turn === p && G.drw !== null), tIdx = G.tedashiIdx[p];
        let html = '';
        for(let i=0; i<cnt; i++){
          const isDrawnSlot = hasDrawn && i === cnt - 1;
          const isTedashiGap = !hasDrawn && tIdx >= 0 && i === tIdx;
          html += `<div class="${baseCls}${isDrawnSlot?' tsumo-gap':''}${isTedashiGap?' tedashi-gap':''}"></div>`;
        }
        bHandEl.innerHTML = html;
      }
    }
  }

  let dH=''; for(let i=0;i<5;i++) dH += i<G.dInd.length ? tHTML(G.dInd[i],{sz:'mn'}) : `<div class="tile t-mn back"></div>`;
  document.getElementById('d-tiles').innerHTML = dH;

  const vis = getVis(G, G.h[0]), mCnt = G.ml[0].length, is14 = G.h[0].length%3===2;
  const srtH = G.h[0].slice(); let drw = null;
  if(is14 && G.drw!==null){ const di = srtH.indexOf(G.drw); if(di>=0){ srtH.splice(di,1); drw = G.drw; } }
  srt(srtH); const ord = drw!==null ? [...srtH, drw] : srtH;

  if (mode === 'betaori') {
    document.getElementById('s-badge').textContent = `🛡 Бетаори: Ход ${BT.step + 1} / ${BT.maxSteps}`;
    document.getElementById('s-badge').className = 'badge tenpai';
    document.getElementById('f-badge').classList.add('hide');
    document.getElementById('tenpai-bar').classList.add('hide');
    document.getElementById('act-bar').innerHTML = '';
    let trBar = document.getElementById('trainer-bar');
    trBar.classList.remove('hide');
    trBar.innerHTML = `<span class="tr-tag" style="background:#4338ca">БЕЗ ГЕНБУТСУ</span><span>Найдите самый безопасный тайл по Кабе (Стене), 4-м благородным или Суджи!</span>`;
    document.getElementById('p-hand').innerHTML = ord.map((id, idx) => tHTML(id, {sel:selId===id, gap:drw!==null&&idx===ord.length-1, id})).join('');
    return;
  }

  const { curS, res: discRes } = is14 ? analyze(ord, mCnt, vis, G.forbid, 0) : { curS: shanten(toC(ord), mCnt), res: [] };
  const sb = document.getElementById('s-badge');
  sb.textContent = curS<=0 ? (curS===-1?'ПОБЕДА!':'ТЕНПАЙ!') : `${curS}-шантен`;
  sb.className = 'badge' + (curS<=0?' tenpai':'');
  document.getElementById('f-badge').classList.toggle('hide', !isFur(0));

  const rkMap = new Map();
  if(is14 && G.ph==='play' && trOn && !G.riichi[0]){
    discRes.slice(0, 3).forEach((r, idx) => { if(r.uke > 0 || idx === 0) rkMap.set(r.cardIdx, idx + 1); });
  }

  const h13 = is14&&G.drw!==null ? G.h[0].filter(x=>x!==G.drw) : G.h[0], w13 = getWaits(h13, mCnt), tBar = document.getElementById('tenpai-bar');
  if(w13.length){
    tBar.classList.remove('hide');
    tBar.innerHTML = `<b style="color:var(--gold)">Ожидание:</b>` + w13.map(wt=>`<div class="w-it">${tHTML(wt,{raw:true,sz:'mn'})}<b>${Math.max(0,4-vis[wt])}</b></div>`).join('');
  } else tBar.classList.add('hide');

  const dMap = (trOn && G.ph === 'play' && G.turn === 0) ? calcLiveDangerMap() : null;

  document.getElementById('p-hand').innerHTML = ord.map((id, idx) => {
    const rk = (rkMap.has(idx) && !G.forbid.includes(id>>2)) ? rkMap.get(idx) : undefined;
    let dis = false;
    if(G.ph==='play'){
      if(G.forbid.includes(id>>2)) dis = true;
      if(G.riichi[0] && id!==G.drw) dis = true;
      if(G.pRiichi && getWaits(G.h[0].filter(x=>x!==id), mCnt).length===0) dis = true;
    }
    const riskVal = dMap && dMap.has(id) ? dMap.get(id).pct : undefined;
    return tHTML(id, {sel:selId===id, rk, risk:riskVal, whl:G.winHl===id, dis, gap:drw!==null&&idx===ord.length-1, id});
  }).join('');

  const aBar = document.getElementById('act-bar'), trBar = document.getElementById('trainer-bar');
  aBar.innerHTML = ''; trBar.classList.add('hide');

  if(G.ph==='play' && G.turn===0){
    if(G.drw!==null){
      const isHaitei = G.wall.length===0 && !G.rinshan;
      const w = evalWin(G.h[0], G.ml[0], G.kita[0], G.drw, true, { firstDraw:G.firstTurn && !G.rv[0].length,
        rW:G.rW, sW:sWind(0), riichi:G.riichi[0], dblR:G.dblR[0], ipp:G.ipp[0], rinshan:G.rinshan, chankan:false, haitei:isHaitei, dInd:G.dInd, uInd:G.uInd
      });
      if(w) aBar.innerHTML += `<button class="act win rec" data-act="tsumo">★ Цумо</button>`;
    }
    if(G.pCnt===3 && G.wall.length>=1 && (G.riichi[0] ? (G.drw!==null&&(G.drw>>2)===30) : G.h[0].some(i=>(i>>2)===30))){
      aBar.innerHTML += `<button class="act kan rec" data-act="kita">★ Кита (北)</button>`;
    }
    const c = toC(G.h[0]);
    const canAnkan = Array.from({length:34},(_,t)=>t).some(t=>c[t]===4 && canDeclareAnkan(0, t));
    const canShouminkan = !G.riichi[0] && !noMeld && G.ml[0].some(m=>m.k==='pon' && c[m.t[0]>>2]>=1);
    if(G.wall.length>=1 && G.dInd.length<5 && (canAnkan || canShouminkan)){
      aBar.innerHTML += `<button class="act kan" data-act="selfkan">Кан</button>`;
    }
    const isMenz = G.ml[0].every(m=>m.k==='ankan');
    const canRiichi = G.h[0].some(id => getWaits(G.h[0].filter(x=>x!==id), mCnt).length > 0);
    if(!G.riichi[0] && isMenz && G.sc[0]>=1000 && G.wall.length>=4 && canRiichi){
      const rAdv = trOn ? evaluateRiichiTrainer(0) : null;
      const recCls = rAdv && rAdv.riichi ? 'rec' : '';
      aBar.innerHTML += `<button class="act riichi ${recCls}" data-act="riichi">${recCls?'★ ':''}${G.pRiichi?'Отмена':'Риичи'}</button>`;
      if(rAdv){
        trBar.classList.remove('hide');
        trBar.innerHTML = `<span class="tr-tag">Тренер ${rAdv.pct}%</span><span>${rAdv.reason}</span>`;
      }
    }
    if (hasKyuushuKyuuhai(0)) {
      aBar.innerHTML += `<button class="act skip" data-act="kyuushu">Пересдача (9 терм.)</button>`;
    }
    if (dMap) {
      let dT = G.dInd.map(i => nextD(i >> 2));
      let doraCnt = G.kita[0].length;
      for (let id of G.h[0]) { if (isAka(id)) doraCnt++; if (dT.includes(id >> 2)) doraCnt++; }
      let shouldFold = curS >= 2 || (curS === 1 && doraCnt <= 1);
      trBar.classList.remove('hide');
      let safest = [...G.h[0]].sort((a, b) => dMap.get(a).pct - dMap.get(b).pct)[0];
      let sfInfo = dMap.get(safest);
      trBar.innerHTML = shouldFold
        ? `<span class="tr-tag" style="background:#1d4ed8">🛡 ЗАЩИТА</span><span>Враг в Риичи (${curS}-шантен): сбрасывайте безопасный (${sfInfo.pct}% — ${sfInfo.reason})</span>`
        : `<span class="tr-tag" style="background:#dc2626">⚔️ АТАКА</span><span>У вас сильная рука (${curS<=0?'Тенпай':'1-шантен, Дора '+doraCnt}): можно давить!</span>`;
    }
  } else if(G.ph==='call' && G.calls){
    let topAdv = null;
    for(const o of G.calls.opts) if(o.advice && (!topAdv || o.advice.pct > topAdv.pct)) topAdv = o.advice;
    const recAct = trOn && topAdv ? topAdv.act : '';
    for(const o of G.calls.opts){
      if(o.k==='ron') aBar.innerHTML += `<button class="act win rec" data-act="ron">★ Рон</button>`;
      if(o.k==='pon') aBar.innerHTML += `<button class="act pon ${recAct==='pon'?'rec':''}" data-act="pon">${recAct==='pon'?'★ ':''}Пон</button>`;
      if(o.k==='kan') aBar.innerHTML += `<button class="act kan" data-act="kan">Кан</button>`;
      if(o.k==='chii') aBar.innerHTML += `<button class="act chii ${recAct==='chii'?'rec':''}" data-act="chii">${recAct==='chii'?'★ ':''}Чи</button>`;
    }
    aBar.innerHTML += `<button class="act skip ${recAct==='skip'?'rec':''}" data-act="skip">${recAct==='skip'?'★ ':''}Пропуск</button>`;
    if(trOn && topAdv){
      trBar.classList.remove('hide');
      trBar.innerHTML = `<span class="tr-tag">Тренер ${topAdv.pct}%</span><span>${topAdv.reason}</span>`;
    }
  }
}

document.getElementById('tg-nomeld').onclick = () => {
  noMeld = !noMeld; syncTogglesUI();
  if (noMeld && G.ph === 'call' && G.calls && !G.calls.opts.some(o => o.k === 'ron')) {
    const skipBtn = document.querySelector('[data-act="skip"]');
    if (skipBtn) skipBtn.click();
  } else if (G.ph === 'play' && G.turn === 0) { render(); }
};
document.getElementById('tg-autowin').onclick = () => {
  autoWin = !autoWin; syncTogglesUI();
  if (autoWin) {
    if (G.ph === 'call' && G.calls) {
      const ronOpt = G.calls.opts.find(o => o.k === 'ron');
      if (ronOpt) { triggerWinSequence(0, G.calls.dP, G.calls.id, false, ronOpt.w); return; }
    }
    schedulePlayerAutoActions();
  }
};
document.getElementById('tg-autodisc').onclick = () => {
  autoDisc = !autoDisc; syncTogglesUI();
  if (autoDisc) schedulePlayerAutoActions();
};
document.getElementById('tg-xray').onclick = () => {
  xrayOn = !xrayOn; syncTogglesUI(); render();
};

document.body.addEventListener('click', e => {
  const pop = document.getElementById('theme-pop');
  const thBtn = e.target.closest('[data-th]');
  if(thBtn){
    applyTheme(Number(thBtn.dataset.th));
    persist('trainer.theme',curTheme);
    if(pop) pop.classList.add('hide');
    saveState(); return;
  }
  if(pop && !pop.classList.contains('hide') && !e.target.closest('#theme-pop') && !e.target.closest('#b-theme')){
    pop.classList.add('hide');
  }

  const qBtn = e.target.closest('[data-qmode]');
  if (qBtn) {
    document.getElementById('main-menu').classList.add('hide');
    startExtraTrainer(qBtn.dataset.qmode);
    return;
  }

  if (mode === 'nanikiru' && !ET.answered) {
    let tEl = e.target.closest('#et-hand [data-tid]');
    if (tEl) {
      let pickedId = Number(tEl.dataset.tid);
      ET.answered = true; ET.total++;
      document.getElementById('et-next').classList.remove('hide');
      let exp = document.getElementById('et-exp');
      exp.classList.remove('hide');
      let top = ET.data.an.res[0];

      const pickedR=ET.data.an.res.find(r=>sameTile(r.id,pickedId));
      const ok=equivalent(pickedR,top);
      trackChoice(ET.data.hand,pickedId,ET.data.an.res,ok);
      if (ok) ET.solved++;

      exp.innerHTML = `
        <div class="exp-head" style="color:${ok?'#4ade80':'#fde047'}">${ok ? '✅ Отличный ход по Узаку!' : '⚠ Есть более эффективное продолжение!'}</div>
        <div style="background:rgba(255,255,255,0.06);padding:6px;border-radius:6px;color:#cbd5e1;">💡 <b>Идея задачи:</b> ${explain(top,pickedR)}</div>
        ${ET.data.an.res.slice(0, 4).map((r, idx) => `
          <div class="exp-item ${idx===0?'ok':(sameTile(pickedId,r.id)?'wrong':'')}">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="display:flex;align-items:center;gap:5px;"><b>#${idx+1} Сброс:</b> ${tHTML(r.id, {sz:'mn'})}</span>
              <span><b>${r.sA}-шантен • Аутов: ${r.uke} шт. (${r.outs ? r.outs.length : 0} вид.)</b></span>
            </div>
            <div style="display:flex;gap:2px;flex-wrap:wrap;align-items:center;margin-top:2px;">
              <span style="font-size:10px;color:#94a3b8;">Укеире:</span>
              ${(r.outs || []).slice(0, 10).map(o => `<span class="w-it">${tHTML(o.t, {raw:true, sz:'mn'})}<b>${o.left}</b></span>`).join('')}
            </div>
          </div>
        `).join('')}
      `;
      return;
    }
  }

  if (mode === 'score_quiz' && !ET.answered) {
    let bH = e.target.closest('[data-schan]');
    if (bH) {
      ET.data.selHan = Number(bH.dataset.schan);
      document.querySelectorAll('[data-schan]').forEach(b => b.classList.toggle('sel', b === bH));
      return;
    }
    let bF = e.target.closest('[data-scfu]');
    if (bF) {
      ET.data.selFu = Number(bF.dataset.scfu);
      document.querySelectorAll('[data-scfu]').forEach(b => b.classList.toggle('sel', b === bF));
      return;
    }
    let bP = e.target.closest('[data-scpts]');
    if (bP) {
      ET.data.selPts = Number(bP.dataset.scpts);
      document.querySelectorAll('[data-scpts]').forEach(b => b.classList.toggle('sel', b === bP));
      return;
    }
  }

  const suitBtn = e.target.closest('[data-csuit]');
  if(suitBtn){
    CT.suitPref = Number(suitBtn.dataset.csuit);
    document.querySelectorAll('.ct-suit-btn').forEach(b => b.classList.toggle('active', b === suitBtn));
    generateChinitsuPuzzle(); return;
  }

  const ctOpt = e.target.closest('[data-ctopt]');
  if(ctOpt && !CT.checked){
    const t = Number(ctOpt.dataset.ctopt);
    if(CT.picked.has(t)) CT.picked.delete(t); else CT.picked.add(t);
    renderChinitsuPuzzle(); return;
  }

  const mBtn = e.target.closest('[data-start]');
  if(mBtn){
    const st = mBtn.dataset.start;
    document.getElementById('main-menu').classList.add('hide');
    if(st==='chinitsu'){ startChinitsuTrainer(); return; }
    if(st==='4p'){ G.pCnt=4; mode = roundLen===2?'south':'east'; }
    else if(st==='3p'){ G.pCnt=3; mode = roundLen===2?'south':'east'; }
    resetMatch(); return;
  }

  const tEl = e.target.closest('#p-hand [data-tid]');
  if(tEl && G.ph==='play' && G.turn===0 && !['chinitsu', 'nanikiru', 'score_quiz'].includes(mode)){
    const id = Number(tEl.dataset.tid);
    if(G.forbid.includes(id>>2) || !G.h[0].includes(id)) return;
    if(G.riichi[0] && id!==G.drw) return;
    if(G.pRiichi && !getWaits(G.h[0].filter(x=>x!==id),G.ml[0].length).length) return;
    if(prefs.vibrate) navigator.vibrate?.(14);
    if(!oneTap && selId!==id){ selId=id; render(); return; }
    discard(0, id, G.pRiichi); return;
  }

  const cEl = e.target.closest('[data-cidx]');
  if(cEl && G.calls){
    const o = G.calls.opts.find(x=>x.k==='chii'), pair = o.cb[Number(cEl.dataset.cidx)], tk = [];
    for(const nt of pair){ const taken = takeTileForMeld(G.h[0], nt); if(taken!==null) tk.push(taken); }
    popCalledTileFromRiver(G.calls.dP);
    G.ml[0].push({k:'chii', t:[G.calls.id, ...tk], from:G.calls.dP, called:G.calls.id});
    G.forbid = getKuikae('chii', G.calls.id>>2, pair);
    G.firstTurn = false; for(let i=0;i<4;i++) G.ipp[i]=false;
    document.getElementById('chii-bar').classList.add('hide');
    G.calls=null; G.drw=null; G.turn=0; G.ph='play'; render(); saveState(); return;
  }

  const aEl = e.target.closest('[data-act]');
  if(aEl){
    const act = aEl.dataset.act;
    if(act==='tsumo'){
      const isHaitei = G.wall.length===0 && !G.rinshan;
      const w = evalWin(G.h[0], G.ml[0], G.kita[0], G.drw, true, { firstDraw:G.firstTurn && !G.rv[0].length,
        rW:G.rW, sW:sWind(0), riichi:G.riichi[0], dblR:G.dblR[0], ipp:G.ipp[0], rinshan:G.rinshan, chankan:false, haitei:isHaitei, dInd:G.dInd, uInd:G.uInd
      });
      if(w) triggerWinSequence(0,0,G.drw,true,w);
    }
    else if(act==='kyuushu'){ endAbortiveDraw('Кюсю Кюхай — Вы объявили пересдачу (9 терминалов и благородных)'); }
    else if(act==='kita'){ callKita(0); }
    else if(act==='selfkan'){ callSelfKan(0); }
    else if(act==='riichi'){ G.pRiichi = !G.pRiichi; render(); }
    else if(act==='ron'){ const o = G.calls.opts.find(x=>x.k==='ron'); triggerWinSequence(0, G.calls.dP, G.calls.id, false, o.w); }
    else if(act==='pon'){
      const o = G.calls.opts.find(x=>x.k==='pon'), tk = [];
      for(let k=0;k<2;k++){ const taken = takeTileForMeld(G.h[0], o.t); if(taken!==null) tk.push(taken); }
      popCalledTileFromRiver(G.calls.dP);
      G.ml[0].push({k:'pon', t:[G.calls.id, ...tk], from:G.calls.dP, called:G.calls.id});
      G.forbid = getKuikae('pon', o.t, [o.t, o.t]);
      G.firstTurn = false; for(let i=0;i<4;i++) G.ipp[i]=false;
      G.calls=null; G.drw=null; G.turn=0; G.ph='play'; render(); saveState();
    } else if(act==='kan'){
      const o = G.calls.opts.find(x=>x.k==='kan'), tk = [];
      for(let i=G.h[0].length-1;i>=0;i--) if((G.h[0][i]>>2)===o.t) tk.push(G.h[0].splice(i,1)[0]);
      popCalledTileFromRiver(G.calls.dP);
      G.ml[0].push({k:'kan', t:[G.calls.id, ...tk], from:G.calls.dP, called:G.calls.id});
      if(G.dInd.length<5){ G.dInd.push(G.dead[G.dInd.length]); G.uInd.push(G.dead[5+G.uInd.length]); }
      G.firstTurn = false; for(let i=0;i<4;i++) G.ipp[i]=false;
      G.calls=null; draw(0, true);
    } else if(act==='chii'){
      const o = G.calls.opts.find(x=>x.k==='chii');
      if(o.cb.length===1){
        const tk = []; for(const nt of o.cb[0]){ const taken = takeTileForMeld(G.h[0], nt); if(taken!==null) tk.push(taken); }
        popCalledTileFromRiver(G.calls.dP);
        G.ml[0].push({k:'chii', t:[G.calls.id, ...tk], from:G.calls.dP, called:G.calls.id});
        G.forbid = getKuikae('chii', G.calls.id>>2, o.cb[0]);
        G.firstTurn = false; for(let i=0;i<4;i++) G.ipp[i]=false;
        G.calls=null; G.drw=null; G.turn=0; G.ph='play'; render(); saveState();
      } else {
        const cb = document.getElementById('chii-bar'); cb.classList.remove('hide');
        cb.innerHTML = o.cb.map((p,i)=>`<div class="w-it" data-cidx="${i}">${tHTML(p[0],{raw:true,sz:'mn'})}${tHTML(p[1],{raw:true,sz:'mn'})}</div>`).join('');
      }
    } else if(act==='skip'){
      if(G.calls.hit){ G.tf[0]=true; if(G.riichi[0]) G.rf[0]=true; }
      const dP = G.calls.dP, id = G.calls.id, wasChankan = G.calls.isChankan;
      G.calls=null; document.getElementById('chii-bar').classList.add('hide');
      if(wasChankan) draw(dP, true);
      else checkBotCallsAndProceed(dP, id);
    }
  }
});

document.getElementById('ct-check-btn').onclick = checkChinitsuAnswer;
document.getElementById('ct-next-btn').onclick = generateChinitsuPuzzle;
document.getElementById('len-east').onclick = function(){ roundLen=1; this.classList.add('active'); document.getElementById('len-south').classList.remove('active'); };
document.getElementById('len-south').onclick = function(){ roundLen=2; this.classList.add('active'); document.getElementById('len-east').classList.remove('active'); };
document.getElementById('b-menu').onclick = () => { if(tmr) clearTimeout(tmr); if(autoTmr) clearTimeout(autoTmr); document.getElementById('main-menu').classList.remove('hide'); };
document.getElementById('b-theme').onclick = (e) => {
  e.stopPropagation();
  renderThemeLists();
  document.getElementById('theme-pop').classList.toggle('hide');
};
document.getElementById('b-tr').onclick = function(){ trOn=!trOn; this.textContent=`Тренер: ${trOn?'ВКЛ':'ВЫКЛ'}`; this.classList.toggle('on',trOn); render(); saveState(); };
document.getElementById('b-tap').onclick = function(){ oneTap=!oneTap; selId=null; this.textContent=oneTap?'1 клик':'2 клика'; render(); saveState(); };
document.getElementById('b-new').onclick = () => {
  if (mode === 'chinitsu') generateChinitsuPuzzle();
  else if (['nanikiru', 'betaori', 'score_quiz'].includes(mode)) generateExtraPuzzle();
  else resetMatch();
};
document.getElementById('b-next').onclick = () => {
  document.getElementById('modal').classList.add('hide');
  if (mode === 'betaori') { startInteractiveBetaori(); return; }
  if (G.matchOver) { document.getElementById('main-menu').classList.remove('hide'); return; }
  if (G.sc.slice(0,G.pCnt).some(s => s < 0)) { showFinalStandings(); return; }
  const targetSc = G.pCnt===3 ? 40000 : 30000;
  if (G.ren) {
    const idxs = Array.from({length:G.pCnt},(_,i)=>i);
    const topP = [...idxs].sort((a,b)=>G.sc[b]-G.sc[a])[0];
    if ((mode==='east'||mode==='south') && G.rW===roundLen-1 && G.dlr===G.pCnt-1 && topP===G.pCnt-1 && G.sc[topP]>=targetSc) {
      showFinalStandings(); return;
    }
    G.hon++;
  } else {
    G.hon = G.isDraw ? G.hon + 1 : 0;
    G.dlr++;
    if (G.dlr >= G.pCnt) {
      G.dlr = 0; G.rW++;
      if ((mode==='east'||mode==='south') && G.rW >= roundLen) { showFinalStandings(); return; }
    }
  }
  startHand();
};
