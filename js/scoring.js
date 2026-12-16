function evalWin(closed, ml, kitaArr, winId, tsumo, ctx) {
  if (winId === null || winId === undefined || closed.length % 3 !== 2) return null;
  const c = toC(closed);
  if (!isAgariFast(c, ml.length)) return null;
  const all = [...closed]; for(const m of ml) all.push(...m.t);
  const menz = ml.every(m=>m.k==='ankan'), wT = winId>>2;
  let dora=0, aka=0, ura=0, kitaH = kitaArr.length;
  const dT = ctx.dInd.map(i=>nextD(i>>2)), uT = ctx.riichi ? ctx.uInd.map(i=>nextD(i>>2)) : [];
  for(const i of [...all, ...kitaArr]){ const t=i>>2; if(isAka(i)) aka++; for(const d of dT) if(t===d) dora++; for(const u of uT) if(t===u) ura++; }
  let best = null;

  const limits=[];
  const add=(arr,n,double=false)=>arr.push({n,h:double && prefs.double ? 26 : 13});
  if(ctx.firstDraw && tsumo && menz) add(limits,ctx.sW===0?'Тенхо':'Чихо');
  if(all.every(id=>(id>>2)>=27)) add(limits,'Цуисо');
  if(all.every(id=>isTerm(id>>2))) add(limits,'Чинрото');
  if(all.every(id=>[19,20,21,23,25,32].includes(id>>2))) add(limits,'Рюисо');
  if(!ml.length) for(const b of [0,9,18]){
    const need=[3,1,1,1,1,1,1,1,3];
    if(all.every(id=>Math.floor((id>>2)/9)===b/9) && need.every((n,i)=>c[b+i]>=n))
      add(limits,'Чуурен поото',need.every((n,i)=>c[b+i]-Number(b+i===wT)===n));
  }
  function yakuman(extra=[]){
    const items=[...limits,...extra].sort((a,b)=>b.h-a.h);
    if(!items.length) return false;
    save(prefs.multiple?items:items.slice(0,1),0,true);
    return true;
  }
  function save(y, fu, isYakuman=false) {
    if(!y.length) return;
    const list = [...y];
    if(!isYakuman){
      if(kitaH) list.push({n:'Кита (Север)',h:kitaH});
      if(dora) list.push({n:'Дора',h:dora}); if(aka) list.push({n:'Ака-дора',h:aka}); if(ura) list.push({n:'Ура-дора',h:ura});
    }
    const han = list.reduce((s,x)=>s+x.h, 0);
    let base = fu * Math.pow(2, han+2), title = `${han} Хан / ${fu} Фу`;
    if(isYakuman || han>=13){const count=isYakuman?han/13:1;base=8000*count;title=count>1?'ЯКУМАН ×'+count:'ЯКУМАН';} else if(han>=11){base=6000;title='Санбайман';}
    else if(han>=8){base=4000;title='Байман';} else if(han>=6){base=3000;title='Ханеман';}
    else if(han>=5||base>=2000){base=2000;title='Манган';}
    if(!best || base > best.base) best = {list, han, fu, base, title};
  }
  if(!ml.length) {
    let u=0,p=0,pr=0; for(const i of YAO) if(c[i]>0){u++;if(c[i]>=2)p=1;}

    if(u===13&&p) {
      const special=[];
      add(special,'Кокуши мусо',c[wT]===2);
      yakuman(special);
      return best;
    }
    for(let i=0;i<34;i++) if(c[i]===2) pr++;
    if(pr===7 && !yakuman()){
      const y=[{n:'Чиитойцу (7 пар)',h:2}];
      if(ctx.dblR) y.push({n:'Дабл-Риичи',h:2}); else if(ctx.riichi) y.push({n:'Риичи',h:1});
      if(ctx.ipp) y.push({n:'Иппацу',h:1});
      if(tsumo) y.push({n:'Мензен Цумо',h:1});
      if(ctx.rinshan) y.push({n:'Риншан Кайхо',h:1});
      if(ctx.chankan) y.push({n:'Чанкан',h:1});
      if(ctx.haitei) y.push({n:tsumo?'Хайтей':'Хотей',h:1});
      if(all.every(i=>!isYao(i>>2))) y.push({n:'Таняо',h:1});
      if(all.every(i=>isYao(i>>2))) y.push({n:'Хонрото',h:2});
      const tp = all.map(x=>x>>2), suits = new Set(tp.filter(t=>t<27).map(t=>Math.floor(t/9))), hasH = tp.some(t=>t>=27);
      if(suits.size===1) y.push({n:hasH?'Хонитсу':'Чинитсу', h:hasH?3:6});
      save(y, 25);
    }
  }
  function solve(cnt, i, sets, pT) {
    while(i<34 && cnt[i]===0) i++;
    if(i>=34){
      const oS = ml.map(m=>({k:m.k==='chii'?'s':(m.k==='pon'?'k':'kan'), t:Math.min(...m.t.map(x=>x>>2)), open:m.k!=='ankan'}));
      const aS = [...sets.map(s=>({...s, open:false})), ...oS];
      const waits = [];
      if(pT === wT) waits.push('tanki');
      sets.forEach(s => {
        if(s.k==='k' && s.t===wT) waits.push('shanpon');
        else if(s.k==='s' && wT>=s.t && wT<=s.t+2){
          const ryan = (wT===s.t && (s.t%9)!==6) || (wT===s.t+2 && (s.t%9)!==0);
          waits.push(ryan ? 'ryanmen' : 'kanchan');
        }
      });
      const isRyanmen = waits.includes('ryanmen');
      const ronOnShanpon = !tsumo && waits.includes('shanpon') && !isRyanmen && !waits.includes('kanchan') && !waits.includes('tanki');
      const ankou = sets.filter(s=>s.k==='k').length - (ronOnShanpon ? 1 : 0) + ml.filter(m=>m.k==='ankan').length;
      const drg = aS.filter(s=>s.k!=='s'&&s.t>=31).length;

      const extra=[];
      const trip=t=>aS.some(s=>s.k!=='s'&&s.t===t);
      const winds=[27,28,29,30].filter(trip).length;
      const kans=aS.filter(s=>s.k==='kan').length;
      if(winds===4) add(extra,'Дайсууши',true);
      if(winds===3 && pT>=27 && pT<31) add(extra,'Шосууши');
      if(kans===4) add(extra,'Сууканцу');
      if(drg===3) add(extra,'Дайсанген');
      if(ankou===4) add(extra,'Суанко',pT===wT);
      if(yakuman(extra)) return;
      const y=[];
      if(kans===3) y.push({n:'Санканцу',h:2});
      for(let n=0;n<9;n++) if(trip(n)&&trip(n+9)&&trip(n+18)) y.push({n:'Саншоку доко',h:2});
      if(ctx.dblR) y.push({n:'Дабл-Риичи',h:2}); else if(ctx.riichi) y.push({n:'Риичи',h:1});
      if(ctx.ipp) y.push({n:'Иппацу',h:1});
      if(menz && tsumo) y.push({n:'Мензен Цумо',h:1});
      if(ctx.rinshan) y.push({n:'Риншан Кайхо',h:1});
      if(ctx.chankan) y.push({n:'Чанкан',h:1});
      if(ctx.haitei) y.push({n:tsumo?'Хайтей':'Хотей',h:1});
      if(all.every(x=>!isYao(x>>2))) y.push({n:'Таняо (2–8)',h:1});
      const allS = aS.every(s=>s.k==='s'), valP = pT>=31 || pT===27+ctx.rW || pT===27+ctx.sW;
      const pinfu = menz && allS && !valP && isRyanmen;
      if(pinfu) y.push({n:'Пинфу',h:1});
      for(const s of aS) if(s.k!=='s'){
        if(s.t===31) y.push({n:'Якухай: Хаку',h:1}); if(s.t===32) y.push({n:'Якухай: Хацу',h:1});
        if(s.t===33) y.push({n:'Якухай: Чун',h:1}); if(s.t===27+ctx.rW) y.push({n:'Ветер раунда',h:1});
        if(s.t===27+ctx.sW) y.push({n:'Свой ветер',h:1});
      }
      if(aS.every(s=>s.k!=='s')) y.push({n:'Тойтой',h:2});
      if(ankou===3) y.push({n:'Сананко (3 закрытых триплета)',h:2});
      if(drg===2 && pT>=31) y.push({n:'Шосанген',h:2});
      const sh = aS.filter(s=>s.k==='s').map(s=>s.t);
      if(menz){
        const ss=[...sh].sort((a,b)=>a-b); let mp=0;
        for(let k=0;k<ss.length-1;k++) if(ss[k]===ss[k+1]){ mp++; k++; }
        if(mp===2) y.push({n:'Рянпейко',h:3});
        else if(mp===1) y.push({n:'Иипейко',h:1});
      }
      for(let n=0;n<=6;n++) if(sh.includes(n)&&sh.includes(n+9)&&sh.includes(n+18)){y.push({n:'Саншоку',h:menz?2:1});break;}
      for(let u=0;u<3;u++){const b=u*9; if(sh.includes(b)&&sh.includes(b+3)&&sh.includes(b+6)){y.push({n:'Иттсу (1–9)',h:menz?2:1});break;}}
      if(sh.length>0 && isYao(pT) && aS.every(s=>s.k==='s'?(isTerm(s.t)||isTerm(s.t+2)):isYao(s.t))){
        const jun = isTerm(pT) && aS.every(s=>s.k==='s'?(isTerm(s.t)||isTerm(s.t+2)):isTerm(s.t));
        y.push({n:jun?'Джунчан':'Чанта', h:jun?(menz?3:2):(menz?2:1)});
      } else if(all.every(x=>isYao(x>>2))) y.push({n:'Хонрото',h:2});
      const tp = all.map(x=>x>>2), suits = new Set(tp.filter(t=>t<27).map(t=>Math.floor(t/9))), hasH = tp.some(t=>t>=27);
      if(suits.size===1) y.push({n:hasH?'Хонитсу':'Чинитсу', h:hasH?(menz?3:2):(menz?6:5)});
      let fu = 20;
      if(pinfu && tsumo) fu = 20;
      else if(!menz && allS && !valP && isRyanmen) fu = 30;
      else {
        if(menz && !tsumo) fu += 10;
        if(tsumo && !pinfu) fu += 2;
        if(!isRyanmen && !waits.includes('shanpon')) fu += 2;
        if(pT>=31) fu += 2;
        if(pT===27+ctx.rW) fu += 2;
        if(pT===27+ctx.sW) fu += 2;
        let shanponMarked = false;
        for(const s of aS){
          if(s.k==='k'){
            let openSet = s.open;
            if(!openSet && ronOnShanpon && s.t===wT && !shanponMarked){ openSet=true; shanponMarked=true; }
            fu += (isYao(s.t)?4:2) * (openSet?1:2);
          } else if(s.k==='kan'){
            fu += (isYao(s.t)?16:8) * (s.open?1:2);
          }
        }
        fu = Math.max(30, Math.ceil(fu/10)*10);
      }
      save(y, fu);
      return;
    }
    if(cnt[i]>=3){ cnt[i]-=3; sets.push({k:'k',t:i}); solve(cnt,i,sets,pT); sets.pop(); cnt[i]+=3; }
    if(i<27&&(i%9)<=6&&cnt[i+1]>0&&cnt[i+2]>0){ cnt[i]--;cnt[i+1]--;cnt[i+2]--; sets.push({k:'s',t:i}); solve(cnt,i,sets,pT); sets.pop(); cnt[i]++;cnt[i+1]++;cnt[i+2]++; }
  }
  for(let p=0;p<34;p++) if(c[p]>=2){ c[p]-=2; solve(c,0,[],p); c[p]+=2; }
  return best;
}
