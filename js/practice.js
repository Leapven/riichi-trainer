const $ = id => document.getElementById(id);
function readLocal(key,fallback){
  try{return JSON.parse(localStorage.getItem(key)) ?? fallback;}catch{return fallback;}
}
function persist(key,value){
  try{localStorage.setItem(key,JSON.stringify(value));}
  catch{showBanner('Не удалось сохранить прогресс');}
}
const prefs={level:2,speed:800,scale:100,double:false,multiple:true,vibrate:false,...readLocal('trainer.options',{})};
const historyLog=readLocal('trainer.progress',[]);
const errors=readLocal('trainer.review',[]);
const sameTile=(a,b)=>(a>>2)===(b>>2) && isAka(a)===isAka(b);
const equivalent=(a,b)=>a.sA===b.sA && Math.abs(a.uzakuScore-b.uzakuScore)<2.5;
function tileName(x,raw=false){
  const t=raw?x:x>>2;
  return t<27?(!raw&&isAka(x)?'0':String(t%9+1))+'mps'[Math.floor(t/9)]:'東南西北白發中'[t-27];
}
function eventLog(event){
  historyLog.push({...event,time:Date.now()});
  if(historyLog.length>10000) historyLog.shift();
  persist('trainer.progress',historyLog);
}
function trackRound(win,los,gain){
  eventLog({round:true,win:win===0,loss:los===0&&win>0,gain:win===0?gain:0,
    riichi:G.riichi[0],open:G.ml[0].some(m=>m.k!=='ankan')});
}
function trackChoice(hand,id,rows,ok){
  const puzzle=mode==='nanikiru';
  const choice=rows.find(r=>sameTile(r.id,id));
  eventLog({move:true,ok,turn:puzzle?0:G.moveLog.length+1,sh:choice.sA});
  if(ok) return;
  errors.unshift({hand,id,rows:rows.map(({id,sA,uke,uzakuScore})=>({id,sA,uke,uzakuScore})),
    dora:G.dInd.map(i=>nextD(i>>2)),melds:puzzle?[]:G.ml[0].map(m=>m.t.slice())});
  errors.splice(80);
  persist('trainer.review',errors);
}
function stats(days=7){
  const data=historyLog.filter(x=>Date.now()-x.time<days*86400000);
  const moves=data.filter(x=>x.move), rounds=data.filter(x=>x.round), wins=rounds.filter(x=>x.win);
  const pct=(a,k)=>a.length?Math.round(100*a.filter(x=>x[k]).length/a.length)+'%':'—';
  const mean=(a,k)=>a.length?a.reduce((n,x)=>n+x[k],0)/a.length:0;
  const turns=[...new Set(moves.map(x=>x.turn).filter(Boolean))].sort((a,b)=>a-b);
  return '<h2>Прогресс</h2><div class="tools">'+[7,30].map(n=>`<button data-days="${n}" aria-pressed="${days===n}">${n} дней</button>`).join('')+'</div>'+
    `<p>${moves.length} решений · ${rounds.length} раздач</p>`+
    [['Совпадение с тренером',pct(moves,'ok')],['Победы',pct(rounds,'win')],['Набросы',pct(rounds,'loss')],['Риичи',pct(rounds,'riichi')],['Открытые руки',pct(rounds,'open')],['Средний выигрыш',wins.length?Math.round(mean(wins,'gain')):'—']].map(([k,v])=>`<p class="pair">${k}<b>${v}</b></p>`).join('')+
    '<h3>Средний шантен после сброса</h3>'+turns.map(t=>`<p class="pair">Ход ${t}<b>${mean(moves.filter(x=>x.turn===t),'sh').toFixed(2)}</b></p>`).join('')+
    '<h3>Точность по дням</h3>'+Array.from({length:days},(_,i)=>{
      const d=new Date();d.setDate(d.getDate()-i);
      const m=moves.filter(x=>new Date(x.time).toDateString()===d.toDateString());
      return m.length?`<p class="pair">${d.toLocaleDateString('ru')} · ${m.length} ходов<b>${pct(m,'ok')}</b></p>`:'';
    }).join('')+'<small>На этом устройстве · до 10 000 событий. Учитываются сбросы в партии без риичи и ответы Наникиру. Оценка по эффективности руки.</small>';
}
function compareRows(rows,risk){
  return '<table><thead><tr><th>Сброс</th><th>Шантен</th><th>Укеире</th><th>Риск*</th></tr></thead><tbody>'+
    rows.map(r=>`<tr><td>${tileName(r.id)}</td><td>${r.sA}</td><td>${r.uke}</td><td>${risk?.get(r.id)?.pct??'—'}</td></tr>`).join('')+'</tbody></table>';
}
function explain(a,b){
  if(equivalent(a,b)) return 'Сопоставимые варианты по оценке тренера.';
  const why=a.sA<b.sA?'снижает шантен до '+a.sA:a.uke>b.uke?'даёт на '+(a.uke-b.uke)+' больше улучшающих тайлов':isAka(b.id)&&!isAka(a.id)?'сохраняет красную пятёрку':'выше по сумме оценок формы, дор и потенциала яку';
  return 'Сброс '+tileName(a.id)+' '+why+'.';
}
function analysis(){
  const last=G.moveLog?.at(-1);
  if(!['east','south'].includes(mode)||G.ph!=='play'||G.turn!==0||G.riichi[0])
    return '<h2>Разбор</h2>Открой на своём ходу до объявления риичи.';
  const risk=calcLiveDangerMap();
  const rows=analyze(G.h[0],G.ml[0].length,getVis(G,G.h[0]),G.forbid).res;
  const best=rows[0];
  if(!best) return 'Нет доступных сбросов';
  let tip='';
  if(risk){
    const safe=rows.reduce((a,b)=>risk.get(a.id).pct<=risk.get(b.id).pct?a:b);
    const fold=best.sA>0 && risk.get(best.id).pct>risk.get(safe.id).pct+5;
    tip=`<p>${fold?'Лучше защищаться':'Можно продолжить атаку'}. Минимальный риск у ${tileName(safe.id)}. ${risk.get(safe.id).reason}</p>`;
  }
  return '<h2>Разбор хода</h2><p>Атака · '+(rows[1]?explain(best,rows[1]):tileName(best.id))+'</p>'+tip+compareRows(rows,risk)+
    '<small>* Оценка опасности против самого опасного риичи. Это условная шкала. 0m, 0p, 0s — красные пятёрки.</small>'+
    (last?`<p>Прошлый ход · ${tileName(last.chosenId)} → ${last.chosenUke} аутов. Тренер · ${tileName(last.bestId)} → ${last.bestUke}.</p>`:'');
}
function review(){
  const x=errors[0];
  if(!x) return '<h2>Мои ошибки</h2>Нет задач. Здесь появятся сбросы из партий и Наникиру, которые можно улучшить по оценке тренера.';
  return `<h2>Мои ошибки · ${errors.length}</h2><p>Выбери сброс по эффективности руки. Дора · ${x.dora.map(t=>tileName(t,true)).join(', ')}</p>
  ${x.melds.map(m=>m.map(i=>tileName(i)).join(' ')).join(' / ')}
  <div class="choices">${x.hand.map(i=>`<button data-retry="${i}" ${x.rows.some(r=>sameTile(r.id,i))?'':'disabled'}>${tHTML(i)}${tileName(i)}</button>`).join('')}</div>
  <div id="feedback"></div><button data-skip>Следующая</button>`;
}
const drills=[
 ['Генбуцу','В реке игрока в риичи есть 4p и 8s. Что безопасно против него?','4p','1p','Свой сброс исключает рон. Судзи 1p защищает только от рянмена.'],
 ['Судзи','Соперник сбросил 6s. Какой тайл защищён от рянмена по судзи?','9s','8s','Ожидание 6–9 на 78 невозможно для рона. Танки и шампон остаются.'],
 ['Кабе','Видны четыре 2m. Какой тайл исключён из ожидания на последовательность?','1m','4m','Для 1m обязательно нужны 23m. На 4m остаётся форма 56m.'],
 ['Ванчанс','Видны три 8p. Что верно о 9p?','Риск остаётся','Полностью безопасна','Последняя 8p может быть в руке противника. Возможны и другие формы.'],
 ['Два риичи','Первый сбросил 2s и 7m, второй 7m и 5p. Общая генбуцу?','7m','2s','Проверяй обе реки. Безопасность против одного игрока не гарантирует защиту от второго.'],
 ['Пуш или фолд','Ты лидируешь в последней раздаче. Дешёвая рука в 3 шантен, два риичи, есть общая генбуцу.','Защищаться','Атаковать','Шанс успеть мал. Сохрани преимущество безопасным сбросом.'],
 ['Чтение реки','После риичи соперник пропустил чужой 3s. Можно ли сбросить 3s против него?','Да','Нет','Ожидание фиксировано, а пропуск рона после риичи даёт фуритен до конца раздачи.'],
 ['Пуш или фолд','Последняя раздача, ты четвёртый. Для третьего места достаточно мангана. Тенпай на манган с живым рянменом против одного риичи.','Атаковать','Сломать руку','Если цель — выйти с четвёртого места, готовая дорогая рука оправдывает риск.']
];
let drill=0;
function defenseLesson(){
  const [title,q,a,b]=drills[drill];
  return `<h2>${title}</h2><p>${drill+1} / ${drills.length} · ${q}</p>`+(Math.random()<.5?[a,b]:[b,a]).map(v=>`<button data-answer="${v===a}">${v}</button>`).join('')+'<div id="feedback"></div>';
}
function settings(){
  return '<h2>Настройки</h2>'+[
    ['level','Боты',['Новичок','Средний','Продвинутый','Эксперт']],
    ['speed','Пауза бота',[250,500,800,1200,1800]],
    ['scale','Тайлы, %',[85,95,100,110,120]]
  ].map(([key,name,list])=>`<label>${name}<select data-pref="${key}">${list.map((v,i)=>{
    const val=key==='level'?i:v;
    return `<option value="${val}" ${val===prefs[key]?'selected':''}>${v}${key==='speed'?' мс':''}</option>`;
  }).join('')}</select></label>`).join('')+
    [['vibrate','Вибрация при выборе'],['multiple','Суммировать якуманы'],['double','Двойные якуманы']].map(([key,name])=>`<label>${name}<input type="checkbox" data-pref="${key}" ${prefs[key]?'checked':''}></label>`).join('')+
    '<small>Двойные формы · дайсууши, суанко танки, кокуши на 13 ожиданий и чистый чуурен. Для игры офлайн открой сайт один раз с интернетом и добавь на главный экран.</small>';
}
function setupPractice(){
  const sheet=$('sheet'),content=$('contents');
  const resize=()=>document.documentElement.style.setProperty('--scale',prefs.scale/100);
  resize();
  const refresh=()=>$('resume').classList.toggle('hide',!['play','bot','modal','call'].includes(readLocal(SAVE_KEY,null)?.G?.ph) || readLocal(SAVE_KEY,null)?.G?.matchOver);
  refresh();
  $('b-menu').addEventListener('click',refresh);
  $('b-next').addEventListener('click',refresh);
  $('resume').onclick=()=>location.reload();
  sheet.onchange=e=>{
    const el=e.target;
    if(!el.dataset.pref) return;
    prefs[el.dataset.pref]=el.type==='checkbox'?el.checked:Number(el.value);
    persist('trainer.options',prefs);
    resize();
  };
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if(!button) return;
    const d=button.dataset;
    if(d.view){
      content.innerHTML=({stats,settings,analysis,errors:review,defense:defenseLesson})[d.view]();
      sheet.showModal();
      sheet.scrollTop=0;
    }
    if(d.days) content.innerHTML=stats(Number(d.days));
    if(d.retry){
      const x=errors[0],best=x.rows[0],pick=x.rows.find(r=>sameTile(r.id,Number(d.retry)));
      const ok=equivalent(pick,best);
      content.querySelectorAll('[data-retry]').forEach(b=>b.disabled=true);
      $('feedback').innerHTML=`<p>${ok?'Верно!':'Попробуй ещё раз.'} Раньше · ${tileName(x.id)}. Сейчас · ${tileName(pick.id)}.</p>`+explain(best,pick)+compareRows(x.rows);
      if(ok){ errors.shift();persist('trainer.review',errors); button.closest('section').querySelector('[data-skip]').dataset.solved='1'; }
    }
    if('skip' in d){
      if(!d.solved && errors.length) errors.push(errors.shift());
      content.innerHTML=review();
    }
    if(d.answer){
      content.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true);
      $('feedback').innerHTML='<p>'+(d.answer==='true'?'Верно. ':'Ответ · '+drills[drill][2]+'. ')+drills[drill][4]+'</p><button data-next>Дальше</button>';
    }
    if('next' in d){drill=(drill+1)%drills.length;content.innerHTML=defenseLesson();}
  });
  if('serviceWorker' in navigator && location.protocol!=='file:') navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('Офлайн-режим недоступен'));
}
