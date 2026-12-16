function botTurn(p) {
  if (hasKyuushuKyuuhai(p)) {
    const c = toC(G.h[p]);
    let u = 0; for (const i of YAO) if (c[i] > 0) u++;
    if (u <= 9 && shanten(c, 0) >= 4) {
      endAbortiveDraw(`Кюсю Кюхай — Бот ${WS[sWind(p)]} объявил пересдачу (9 терминалов)`); return;
    }
  }
  if(G.pCnt===3 && G.wall.length>=1 && (G.riichi[p] ? (G.drw>>2)===30 : G.h[p].some(i=>(i>>2)===30))){
    if(callKita(p)) return;
  }
  const isHaitei = G.wall.length===0 && !G.rinshan;
  const w = evalWin(G.h[p], G.ml[p], G.kita[p], G.drw, true, { firstDraw:G.firstTurn && !G.rv[p].length,
    rW:G.rW, sW:sWind(p), riichi:G.riichi[p], dblR:G.dblR[p], ipp:G.ipp[p], rinshan:G.rinshan, chankan:false, haitei:isHaitei, dInd:G.dInd, uInd:G.uInd
  });
  if(w){ triggerWinSequence(p, p, G.drw, true, w); return; }
  if(G.riichi[p]){ discard(p, G.drw, false); return; }

  const vis = getVis(G, G.h[p]);
  const an = analyze(G.h[p], G.ml[p].length, vis, [], p);


  const enemies=Array.from({length:G.pCnt},(_,i)=>i).filter(i=>i!==p && G.riichi[i]);
  const options=an.res;
  if(prefs.level>=2 && enemies.length){
    const table=getTableOnlyVis(), doras=G.dInd.map(i=>nextD(i>>2));
    const lead=G.sc[p]-Math.max(...G.sc.slice(0,G.pCnt).filter((_,i)=>i!==p));
    const final=G.rW===roundLen-1 && G.dlr===G.pCnt-1;
    const factor=prefs.level===3 ? (final?(lead>0?3:0.45):1)*(G.wall.length<20?1.6:1) : 1;
    for(const r of options){
      const risk=Math.max(...enemies.map(i=>calcTileDangerForEnemy(r.t,discardedTypes(i),vis,table,doras).pct));
      r.strategy=r.uzakuScore-r.sA*240-risk*factor*(an.curS>0?36:6);
    }
    options.sort((a,b)=>b.strategy-a.strategy);
  }
  const random=prefs.level===0 && Math.random()<0.32;
  const dId = (random?options[Math.floor(Math.random()*options.length)]:options[0])?.id ?? G.drw;
  const rem=G.h[p].filter(x=>x!==dId);
  const isMenz = G.ml[p].every(m=>m.k==='ankan');
  const waits = getWaits(rem, G.ml[p].length);
  const waitLeft = waits.reduce((s, wt) => s + Math.max(0, 4 - vis[wt]), 0);
  let shouldR = false;
  if(isMenz && G.sc[p]>=1000 && G.wall.length>=4 && waits.length>0 && waitLeft>0){
    const rAdv = evaluateRiichiTrainer(p);
    shouldR = rAdv ? rAdv.riichi : true;
  }
  discard(p, dId, shouldR);
}
