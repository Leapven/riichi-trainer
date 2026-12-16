// A called discard leaves the river, but still counts for furiten.
function discardedTypes(p){
  const result=new Set(G.rv[p].map(d=>d.id>>2));
  for(const melds of G.ml) for(const m of melds)
    if(m.from===p && m.called!=null) result.add(m.called>>2);
  return result;
}
function isFur(p) {
  const h13 = G.drw!==null && G.turn===p ? G.h[p].filter(i=>i!==G.drw) : G.h[p];
  const w = getWaits(h13, G.ml[p].length);
  if(!w.length) return false;
  if(G.tf[p] || G.rf[p]) return true;
  const rSet = discardedTypes(p);
  return w.some(t=>rSet.has(t));
}

function hasKyuushuKyuuhai(p) {
  if (!G.firstTurn || G.rv[p].length > 0) return false;
  if (G.ml.some(m => m.length > 0) || G.kita.some(k => k.length > 0)) return false;
  const c = toC(G.h[p]);
  let u = 0;
  for (const i of YAO) if (c[i] > 0) u++;
  return u >= 9;
}

function endAbortiveDraw(reasonText) {
  if (tmr) clearTimeout(tmr);
  if (autoTmr) clearTimeout(autoTmr);
  G.ph = 'modal'; G.isDraw = true; G.ren = true; G.winHl = null;
  showBanner('ПЕРЕСДАЧА!', 1200);
  saveState();
  const idxs = Array.from({length: G.pCnt}, (_, i) => i);
  showM('Точу Рюкёку (Пересдача)', reasonText, 0, null, false, idxs.map(i => ({ n: i === 0 ? 'Вы' : 'Бот ' + WS[sWind(i)], h: 'ПЕРЕСДАЧА' })), [0, 0, 0, 0]);
}

function popCalledTileFromRiver(dP) {
  const popped = G.rv[dP].pop();
  if (popped && popped.side) {
    if (!G.rSidePend) G.rSidePend = [false, false, false, false];
    G.rSidePend[dP] = true;
  }
}

function schedulePlayerAutoActions() {
  if (autoTmr) { clearTimeout(autoTmr); autoTmr = null; }
  if (['chinitsu', 'nanikiru', 'betaori', 'score_quiz'].includes(mode) || G.turn !== 0 || G.ph !== 'play' || G.drw === null) return;

  const isHaitei = G.wall.length === 0 && !G.rinshan;
  const w = evalWin(G.h[0], G.ml[0], G.kita[0], G.drw, true, { firstDraw:G.firstTurn && !G.rv[0].length,
    rW: G.rW, sW: sWind(0), riichi: G.riichi[0], dblR: G.dblR[0], ipp: G.ipp[0],
    rinshan: G.rinshan, chankan: false, haitei: isHaitei, dInd: G.dInd, uInd: G.uInd
  });

  if (w) {
    if (autoWin) {
      autoTmr = setTimeout(() => {
        if (G.ph === 'play' && G.turn === 0 && G.drw !== null) triggerWinSequence(0, 0, G.drw, true, w);
      }, 160);
    }
    return;
  }

  const c = toC(G.h[0]);
  const hasValidAnkan = G.wall.length >= 1 && G.dInd.length < 5 &&
    Array.from({length: 34}, (_, t) => t).some(t => c[t] === 4 && canDeclareAnkan(0, t));
  if (hasValidAnkan) return;

  if (G.riichi[0] || autoDisc) {
    const tileToThrow = G.drw;
    autoTmr = setTimeout(() => {
      if (G.ph === 'play' && G.turn === 0 && G.drw === tileToThrow && !G.pRiichi) {
        discard(0, tileToThrow, false);
      }
    }, 280);
  }
}

function resetMatch() {
  BT.active = false;
  document.getElementById('chinitsu-trainer').classList.add('hide');
  document.getElementById('extra-trainer').classList.add('hide');
  document.getElementById('hud').classList.remove('hide');
  document.getElementById('table').classList.remove('hide');
  document.getElementById('b-tr').classList.remove('hide');
  document.getElementById('b-tap').classList.remove('hide');
  const startSc = G.pCnt === 3 ? 35000 : 25000;
  G.sc = [startSc, startSc, startSc, startSc];
  G.rW = 0; G.dlr = 0; G.hon = 0; G.rPool = 0; G.matchOver = false;
  document.getElementById('side-3').classList.toggle('hide', G.pCnt===3);
  document.getElementById('seat-3').classList.toggle('hide', G.pCnt===3);
  document.getElementById('rv-3').classList.toggle('hide', G.pCnt===3);
  startHand();
}

function startHand() {
  if(tmr) clearTimeout(tmr);
  if(autoTmr) { clearTimeout(autoTmr); autoTmr = null; }
  G.summary=null; G.moveLog = [];
  if(mode === 'chinitsu'){ startChinitsuTrainer(); return; }
  if(['nanikiru', 'betaori', 'score_quiz'].includes(mode)){ startExtraTrainer(mode); return; }
  BT.active = false;
  noMeld = false; autoWin = false; autoDisc = false;
  syncTogglesUI();
  selId = null; G.pRiichi = false; G.winHl = null; G.isDraw = false; G.forbid = []; G.firstTurn = true;
  G.rinshanCnt = 0; G.rSidePend = [false, false, false, false]; G.tedashiIdx = [-1,-1,-1,-1];
  document.getElementById('chii-bar').classList.add('hide');
  document.getElementById('trainer-bar').classList.add('hide');
  document.getElementById('callout').classList.add('hide');
  let dk = Array.from({length:136},(_,i)=>i).filter(i => validT(i>>2));
  for(let i=dk.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [dk[i],dk[j]]=[dk[j],dk[i]]; }
  G.dead = dk.splice(0,14); G.dInd = [G.dead[0]]; G.uInd = [G.dead[5]]; G.wall = dk;
  for(let p=0;p<4;p++){
    G.h[p]=p<G.pCnt?G.wall.splice(0,13):[]; srt(G.h[p]);
    G.ml[p]=[]; G.kita[p]=[]; G.rv[p]=[];
    G.riichi[p]=false; G.dblR[p]=false; G.ipp[p]=false; G.tf[p]=false; G.rf[p]=false;
  }
  draw(G.dlr, false);
}

function draw(p, isRinshan=false) {
  if(!G.wall.length){ endDraw(); return; }
  let id;
  if (isRinshan) {
    const rSlot = 10 + (G.rinshanCnt % 4);
    id = G.dead[rSlot];
    G.dead[rSlot] = G.wall.pop();
    G.rinshanCnt++;
  } else {
    id = G.wall.shift();
  }
  G.turn = p; G.drw = id; G.rinshan = isRinshan; G.forbid = [];
  G.h[p].push(id); G.tf[p] = false;
  if(p===0){
    G.ph = 'play'; render(); saveState();
    schedulePlayerAutoActions();
  } else {
    G.ph = 'bot'; render(); saveState();
    tmr = setTimeout(()=>botTurn(p), prefs.speed);
  }
}

function checkChankan(actor, tileId) {
  const t = tileId >> 2;
  for(let off=1; off<G.pCnt; off++){
    const p = (actor + off) % G.pCnt;
    if(getWaits(G.h[p], G.ml[p].length).includes(t) && !isFur(p)){
      const w = evalWin([...G.h[p], tileId], G.ml[p], G.kita[p], tileId, false, {
        rW:G.rW, sW:sWind(p), riichi:G.riichi[p], dblR:G.dblR[p], ipp:G.ipp[p], rinshan:false, chankan:true, haitei:false, dInd:G.dInd, uInd:G.uInd
      });
      if(w){
        if(p === 0){
          if(autoWin){ triggerWinSequence(0, actor, tileId, false, w); return true; }
          G.ph = 'call';
          G.calls = { dP: actor, id: tileId, hit: true, isChankan: true, opts: [{k:'ron', w, advice:{call:true, pct:100, act:'ron', reason:'Чанкан (Ограбление кана)!'}}] };
          render();
          return true;
        } else {
          triggerWinSequence(p, actor, tileId, false, w);
          return true;
        }
      }
    }
  }
  return false;
}

function callKita(p) {
  const idx = G.riichi[p] ? G.h[p].indexOf(G.drw) : G.h[p].findIndex(i => (i>>2)===30);
  if(idx < 0 || (G.h[p][idx]>>2)!==30 || G.wall.length < 1) return false;
  const [nt] = G.h[p].splice(idx, 1);
  G.kita[p].push(nt);
  G.firstTurn = false;
  for(let i=0;i<4;i++) G.ipp[i] = false;
  showBanner(`КИТА (北) — ${p===0?'Вы':'Бот '+WS[sWind(p)]}`, 650);
  if(checkChankan(p, nt)) return true;
  draw(p, true);
  return true;
}

function canDeclareAnkan(p, t) {
  if (!G.riichi[p]) return true;
  if (G.drw === null || (G.drw >> 2) !== t) return false;
  const wBefore = getWaits(G.h[p].filter(x => x !== G.drw), G.ml[p].length);
  const wAfter = getWaits(G.h[p].filter(x => (x >> 2) !== t), G.ml[p].length + 1);
  return wBefore.length > 0 && wBefore.join(',') === wAfter.join(',');
}

function callSelfKan(p) {
  if(G.wall.length < 1 || G.dInd.length >= 5) return;
  const c = toC(G.h[p]);
  for(let t=0;t<34;t++){
    if(c[t]===4 && canDeclareAnkan(p, t)){
      const tk = [];
      for(let i=G.h[p].length-1;i>=0;i--) if((G.h[p][i]>>2)===t) tk.push(G.h[p].splice(i,1)[0]);
      G.ml[p].push({k:'ankan', t:tk});
      G.dInd.push(G.dead[G.dInd.length]); G.uInd.push(G.dead[5+G.uInd.length]);
      G.firstTurn = false; for(let i=0;i<4;i++) G.ipp[i]=false;
      showBanner(`КАН! — ${p===0?'Вы':'Бот '+WS[sWind(p)]}`, 700);
      draw(p, true); return;
    }
  }
  if (p === 0 && noMeld) return;
  for(const m of G.ml[p]){
    if(m.k==='pon' && c[m.t[0]>>2]>=1){
      const t = m.t[0]>>2, idx = G.h[p].findIndex(i=>(i>>2)===t);
      const added = G.h[p].splice(idx,1)[0];
      m.k = 'kakan'; m.added = added; m.t.push(added);
      G.dInd.push(G.dead[G.dInd.length]); G.uInd.push(G.dead[5+G.uInd.length]);
      G.firstTurn = false; for(let i=0;i<4;i++) G.ipp[i]=false;
      showBanner(`КАН! — ${p===0?'Вы':'Бот '+WS[sWind(p)]}`, 700);
      if(checkChankan(p, added)) return;
      draw(p, true); return;
    }
  }
}

function discard(p, id, rFlag=false) {
  if (mode === 'betaori' && p === 0) {
    handleBetaoriPlayerDiscard(id);
    return;
  }
  if (p === 0 && !['chinitsu', 'nanikiru', 'betaori', 'score_quiz'].includes(mode) && !G.riichi[0] && G.h[0].length % 3 === 2) {
    let vis = getVis(G, G.h[0]);
    let handSnap = G.h[0].slice();
    srt(handSnap);
    let an = analyze(handSnap, G.ml[0].length, vis, G.forbid, 0);
    if (an.res.length > 1) {
      let best = an.res[0];

      const chosen=an.res.find(r=>sameTile(r.id,id)) || best;
      const isOpt=equivalent(chosen,best);
      trackChoice(handSnap,id,an.res,isOpt);
      G.moveLog.push({
        turn: G.moveLog.length + 1, hand: handSnap, chosenId: id, bestId: best.id,
        chosenUke: chosen.uke, bestUke: best.uke, isOpt
      });
    }
  }
  if (autoTmr) { clearTimeout(autoTmr); autoTmr = null; }
  selId = null; G.forbid = [];
  const wasTsumogiri = (id === G.drw);
  const idx = G.h[p].indexOf(id);
  if(idx >= 0) G.h[p].splice(idx, 1);
  G.tedashiIdx[p] = wasTsumogiri ? -1 : Math.min(idx, Math.max(0, G.h[p].length - 1));
  srt(G.h[p]);

  let rT = false;
  if(rFlag && !G.riichi[p]){
    G.riichi[p]=true;
    if(G.firstTurn && G.rv[p].length===0) G.dblR[p]=true;
    G.ipp[p]=true; G.sc[p]-=1000; G.rPool++; rT=true; G.pRiichi=false;
    showBanner(`${G.dblR[p]?'ДАБЛ РИИЧИ!':'РИИЧИ!'} — ${p===0?'Вы':'Бот '+WS[sWind(p)]}`, 1000);
  } else {
    G.ipp[p]=false;
    if (G.rSidePend && G.rSidePend[p]) { rT = true; G.rSidePend[p] = false; }
  }

  G.ph='discard'; G.drw = null; G.rinshan = false;
  G.rv[p].push({id, side:rT, dim:false});
  render();
  animateTileToRiver(p, id);
  tmr = setTimeout(() => afterDiscard(p, id), 245);
}

function executeBotMeld(bot, dP, id, kind, pairTypes) {
  const tk = [];
  for(const nt of pairTypes){
    const taken = takeTileForMeld(G.h[bot], nt);
    if(taken !== null) tk.push(taken);
  }
  popCalledTileFromRiver(dP);
  G.ml[bot].push({ k: kind, t: [id, ...tk], from: dP, called: id });
  G.firstTurn = false; for(let i=0;i<4;i++) G.ipp[i] = false;
  G.turn = bot; G.drw = null; G.rinshan = false; G.ph = 'bot';
  G.forbid = getKuikae(kind, id>>2, pairTypes);
  showBanner(`${kind==='pon'?'ПОН!':'ЧИ!'} — Бот ${WS[sWind(bot)]}`, 750);
  render();
  tmr = setTimeout(() => {
    const an = analyze(G.h[bot], G.ml[bot].length, getVis(G, G.h[bot]), G.forbid, bot);
    const dId = an.res[0]?.id ?? G.h[bot][0];
    discard(bot, dId, false);
  }, prefs.speed);
}

function checkBotCallsAndProceed(dP, id) {
  const t = id >> 2;
  if (G.wall.length > 0 && !['chinitsu', 'nanikiru', 'betaori', 'score_quiz'].includes(mode)) {
    for (let off = 1; off < G.pCnt; off++) {
      const p = (dP + off) % G.pCnt;
      if (p === 0 || G.riichi[p]) continue;
      const c = toC(G.h[p]);
      if (c[t] >= 2) {
        const dec = evaluateCallTrainer(p, 'pon', id, [t, t]);
        if (dec.call) { executeBotMeld(p, dP, id, 'pon', [t, t]); return; }
      }
    }
    const nextP = (dP + 1) % G.pCnt;
    if (G.pCnt === 4 && nextP !== 0 && !G.riichi[nextP] && t < 27) {
      const c = toC(G.h[nextP]), n = t % 9, cb = [];
      if (n>=2 && c[t-2]>0 && c[t-1]>0) cb.push([t-2, t-1]);
      if (n>=1 && n<=7 && c[t-1]>0 && c[t+1]>0) cb.push([t-1, t+1]);
      if (n<=6 && c[t+1]>0 && c[t+2]>0) cb.push([t+1, t+2]);
      let bestCombo = null, bestPct = 0;
      for (const pair of cb) {
        const dec = evaluateCallTrainer(nextP, 'chii', id, pair);
        if (dec.call && dec.pct > bestPct) { bestPct = dec.pct; bestCombo = pair; }
      }
      if (bestCombo) { executeBotMeld(nextP, dP, id, 'chii', bestCombo); return; }
    }
  }
  draw((dP + 1) % G.pCnt, false);
}

function afterDiscard(dP, id) {
  const t = id>>2, isHoutei = G.wall.length===0;
  for(let off=1;off<G.pCnt;off++){
    const p = (dP+off)%G.pCnt;
    const hit = getWaits(G.h[p], G.ml[p].length).includes(t);
    if(p !== 0 && hit && !isFur(p)){
      const w = evalWin([...G.h[p],id], G.ml[p], G.kita[p], id, false, {
        rW:G.rW, sW:sWind(p), riichi:G.riichi[p], dblR:G.dblR[p], ipp:G.ipp[p], rinshan:false, chankan:false, haitei:isHoutei, dInd:G.dInd, uInd:G.uInd
      });
      if(w){ triggerWinSequence(p, dP, id, false, w); return; }
      else { G.tf[p]=true; if(G.riichi[p]) G.rf[p]=true; }
    }
  }

  if(dP!==0){
    const w0 = getWaits(G.h[0], G.ml[0].length), hit = w0.includes(t);
    if(hit && !isFur(0)){
      const w = evalWin([...G.h[0],id], G.ml[0], G.kita[0], id, false, {
        rW:G.rW, sW:sWind(0), riichi:G.riichi[0], dblR:G.dblR[0], ipp:G.ipp[0], rinshan:false, chankan:false, haitei:isHoutei, dInd:G.dInd, uInd:G.uInd
      });
      if(w){
        if (autoWin) { triggerWinSequence(0, dP, id, false, w); return; }
        G.ph='call'; G.calls={dP, id, hit, opts:[{k:'ron', w, advice:{call:true, pct:100, act:'ron', reason:'Победа по Рону!'}}]};
        render(); saveState(); return;
      }
    }
  }

  if (G.pCnt === 4 && G.riichi[0] && G.riichi[1] && G.riichi[2] && G.riichi[3]) {
    endAbortiveDraw('Суча Риичи (Все 4 игрока объявили Риичи)'); return;
  }
  if (G.pCnt === 4 && G.firstTurn && G.rv.slice(0, 4).every(r => r.length === 1)) {
    const wType = G.rv[0][0].id >> 2;
    if (wType >= 27 && wType <= 30 && G.rv.slice(0, 4).every(r => (r[0].id >> 2) === wType)) {
      endAbortiveDraw(`Суфон Ренда (Все 4 игрока сбросили ветер ${WS[wType - 27]} на 1-м круге)`); return;
    }
    G.firstTurn = false;
  } else if (G.rv.slice(0, G.pCnt).every(r => r.length >= 1)) {
    G.firstTurn = false;
  }
  const kanPlayers = new Set(); let totalKans = 0;
  for (let p = 0; p < G.pCnt; p++) {
    for (const m of G.ml[p]) if (m.k === 'ankan' || m.k === 'kan' || m.k === 'kakan') { totalKans++; kanPlayers.add(p); }
  }
  if (totalKans >= 4 && kanPlayers.size >= 2) {
    endAbortiveDraw('Сукайкан (Объявлено 4 кана разными игроками)'); return;
  }

  if(dP!==0){
    const w0 = getWaits(G.h[0], G.ml[0].length), hit = w0.includes(t), opts = [];
    if(!G.riichi[0] && !noMeld && G.wall.length>0){
      const c = toC(G.h[0]);
      if(c[t]>=2){
        const adv = evaluateCallTrainer(0, 'pon', id, [t, t]);
        opts.push({k:'pon', t, advice:{...adv, act:adv.call?'pon':'skip'}});
      }
      if(c[t]===3 && G.dInd.length<5) opts.push({k:'kan', t});
      let botWantsPon = false;
      if(!opts.length){
        for(let p=1;p<G.pCnt;p++) if(p!==dP && !G.riichi[p] && toC(G.h[p])[t]>=2 && evaluateCallTrainer(p,'pon',id,[t,t]).call) botWantsPon = true;
      }
      if(!botWantsPon && G.pCnt===4 && dP===3 && t<27){
        const n = t%9, cb = [];
        if(n>=2&&c[t-2]>0&&c[t-1]>0) cb.push([t-2,t-1]);
        if(n>=1&&n<=7&&c[t-1]>0&&c[t+1]>0) cb.push([t-1,t+1]);
        if(n<=6&&c[t+1]>0&&c[t+2]>0) cb.push([t+1,t+2]);
        if(cb.length){
          let bestAdv = {call:false, pct:0, reason:''};
          for(const pair of cb){
            const a = evaluateCallTrainer(0, 'chii', id, pair);
            if(a.pct >= bestAdv.pct) bestAdv = a;
          }
          opts.push({k:'chii', cb, advice:{...bestAdv, act:bestAdv.call?'chii':'skip'}});
        }
      }
    }
    if(opts.length){ G.ph='call'; G.calls={dP, id, hit, opts}; render(); saveState(); return; }
    else if(hit){ G.tf[0]=true; if(G.riichi[0]) G.rf[0]=true; }
  }
  checkBotCallsAndProceed(dP, id);
}

function triggerWinSequence(win, los, wId, tsumo, w) {
  if (autoTmr) { clearTimeout(autoTmr); autoTmr = null; }
  G.ph = 'win_anim'; G.calls = null; G.winHl = wId;
  const who = win===0 ? 'Вы' : `Бот ${WS[sWind(win)]}`;
  showBanner(`${tsumo?'ЦУМО!':'РОН!'} — ${who}`, 1400);
  render();
  tmr = setTimeout(() => endWin(win, los, wId, tsumo, w), 1400);
}

function endWin(win, los, wId, tsumo, w) {
  G.ph='modal'; G.winHl=null; G.isDraw=false;
  const dl=[0,0,0,0], isD = win===G.dlr, ronHon = G.pCnt===3 ? G.hon*200 : G.hon*300;
  if(tsumo){
    for(let p=0;p<G.pCnt;p++) if(p!==win){
      const sh = (isD || p===G.dlr) ? Math.ceil(w.base*2/100)*100 : Math.ceil(w.base/100)*100;
      dl[p] -= sh + G.hon*100; dl[win] += sh + G.hon*100;
    }
  } else {
    const pay = (isD ? Math.ceil(w.base*6/100)*100 : Math.ceil(w.base*4/100)*100) + ronHon;
    dl[los] -= pay; dl[win] += pay;
  }
  dl[win] += G.rPool*1000; G.rPool=0;
  for(let p=0;p<G.pCnt;p++) G.sc[p]+=dl[p];
  trackRound(win,los,dl[0]); G.ren = isD;
  saveState();
  showM(`${win===0?'Вы':'Бот '+WS[sWind(win)]} — ${tsumo?'ЦУМО!':'РОН!'}`, w.title, win, wId, tsumo, w.list, dl);
}

function endDraw() {
  G.ph='modal'; G.isDraw=true;
  const idxs = Array.from({length:G.pCnt},(_,i)=>i);
  const tf = idxs.map(p=>getWaits(G.h[p],G.ml[p].length).length>0), cnt=tf.filter(Boolean).length, dl=[0,0,0,0];
  const pool = G.pCnt===3 ? 2000 : 3000;
  if(cnt>0 && cnt<G.pCnt) for(const p of idxs){ dl[p]=tf[p]?(pool/cnt):-(pool/(G.pCnt-cnt)); G.sc[p]+=dl[p]; }
  trackRound(-1,-1,0); G.ren = tf[G.dlr];
  saveState();
  showM('Рюкёку (Ничья)', `В тенпае: ${cnt} из ${G.pCnt}`, 0, null, false, tf.map((ok,i)=>({n:i===0?'Вы':'Бот '+WS[sWind(i)], h:ok?'ТЕНПАЙ':'НОТЕН'})), dl);
}
