let ET = { qmode: '', solved: 0, total: 0, answered: false, data: null };

let UZAKU_ARCHETYPES = [
  { h: [3,4,5,6,7, 11,12, 15,16, 19,19, 23,24,25], noMirror: true, note: 'Правило 6 блоков и ценность Саншоку: сброс 3p/4p и 7p/8p даёт одинаковый Укеире (19 аутов), но сохранение 78p оставляет выход на 678 Саншоку (+2 Хана в закрытой руке) с блоками 678m и 678s!' },
  { h: [1,2,3, 3,4, 10,11, 15,16, 19,20,21, 23,23], noMirror: true, note: 'Саншоку на 234 против краевого рянмена: в мастях уже есть 234m и 234s, поэтому сохраняем 23p под 234 Саншоку и сбрасываем блок 78p!' },
  { h: [1,2,3, 4,5, 6,7,8, 10,11, 15,16, 21,21], noMirror: true, note: 'Потенциал Иттсу (Сквозной стрит 1–9) и Таньяо: в первой масти уже есть 234 и 789, а во второй выбор между 23 (даёт чистый Таньяо при сбросе 78) и 78.' },
  { h: [0,1,2, 3,4,5, 6,7, 11,12, 14,15, 22,22], noMirror: true, note: 'Иттсу (123 + 456 + 78) против рянмена в другой масти: хотя 78 ждёт в край на 9 для Иттсу (+2 Хана), это полноценный рянмен на 6-9, поэтому сбрасываем лишний рянмен без Яку.' },
  { h: [1,2,3, 3,4, 10,11,11,12, 19,20, 22,23, 23], note: 'Теория 5 блоков и Иипейко: форма 2334p создаёт Иипейко и расширяет рянмен, поэтому разбираем лишний блок в другой масти.' },
  { h: [1,2, 5,6, 10,11, 13,14, 19,20,21, 22,23, 23], note: 'Теория 6 блоков (5 таатсу + 1 сет): когда в руке перебор блоков (6 вместо 5), сбрасываем изолированный рянмен, обязательно сохраняя пару 556s!' },
  { h: [2,2, 4,5, 11,11, 13,14, 20,20, 21,22,23, 24], note: 'Формула 3 пары в 1-шантене: снос одной из трёх пар даёт максимальный Укеире (20 аутов) за счёт двух двусторонних Рянменов + Шампона.' },
  { h: [1,2,3, 5,6,7, 11,12,12,13, 19,20, 23,23], note: 'Форма Накабукуре (3445p): в 1-шантене с готовыми 4 блоками и парой 66s лишняя 4p внутри 3445p режет максимальное число аутов в Тенпай.' },
  { h: [0,2,4, 5,6,7, 10,11, 14,15, 20,21,22, 24], note: 'Рянкан (1-3-5) против одиночного тайла: форма 1-3-5 даёт 8 прямых аутов в сет, поэтому сбрасываем одиночный тайл 7s.' },
  { h: [1,2,2,3, 10,11,12, 14,15, 19,20,21, 22,24], note: 'Безголовая рука (Кейтен): форма 2334 может легко превратиться в пару + стрит, поэтому избавляемся от слабого Канчана.' }
];

function genNanikiru() {
  document.getElementById('s-badge').textContent = 'Задачник Узаку';
  document.getElementById('s-badge').className = 'badge tenpai';
  document.getElementById('f-badge').classList.add('hide');

  let arch = UZAKU_ARCHETYPES[Math.floor(Math.random() * UZAKU_ARCHETYPES.length)];
  let perm = [0, 1, 2].sort(() => Math.random() - 0.5);
  let mirror = arch.noMirror ? false : (Math.random() < 0.5);
  let used = new Int8Array(34);

  let hand = arch.h.map(t => {
    let s = perm[Math.floor(t / 9)];
    let n = t % 9;
    if (mirror) n = 8 - n;
    let rt = s * 9 + n;
    let cIdx = used[rt]++;
    let copy = n===4 ? cIdx : (cIdx+1)%4;
    return rt * 4 + (copy % 4);
  });
  srt(hand);

  let randomTileInHand = hand[Math.floor(Math.random() * hand.length)] >> 2;
  let doraIndType = (randomTileInHand % 9 === 0) ? (randomTileInHand + 8) : (randomTileInHand - 1);
  let doraInd = [1,2,3,0].map(k=>doraIndType*4+k).find(i=>!hand.includes(i));
  if(doraInd===undefined) doraInd=108;
  G.dInd = [doraInd]; G.rW = 0; G.dlr = 0;

  let vis = new Int8Array(34);
  for (let id of hand) vis[id >> 2]++;
  vis[doraInd >> 2]++;
  let an = analyze(hand, 0, vis, [], 0);

  let c = toC(hand);
  an.res.slice(0, 4).forEach(r => {
    c[r.t]--;
    r.outs = [];
    for (let dt = 0; dt < 34; dt++) {
      if (!validT(dt) || c[dt] >= 4) continue;
      c[dt]++;
      let imp = r.sA === 0 ? isAgariFast(c, 0) : (shanten(c, 0) < r.sA);
      if (imp && (4 - vis[dt]) > 0) r.outs.push({ t: dt, left: 4 - vis[dt] });
      c[dt]--;
    }
    c[r.t]++;
  });

  ET.data = { hand, doraInd, an, vis, note: arch.note };
  let card = document.getElementById('et-card');
  card.innerHTML = `
    <div class="ct-header">
      <span>Верно: ${ET.solved} / ${ET.total}</span>
      <span style="display:flex;align-items:center;gap:4px;">Раунд: Восток • Дора: ${tHTML(nextD(doraInd>>2), {raw:true, sz:'mn'})}</span>
    </div>
    <div class="ct-prompt">Задача Узаку (${an.curS}-шантен): выберите наиболее эффективный сброс</div>
    <div id="et-hand">${hand.map(id => tHTML(id, {id})).join('')}</div>
    <button id="et-next" class="act pon hide" style="width:100%;padding:9px;">Следующая задача ▶</button>
    <div id="et-exp" class="hide" style="width:100%;display:flex;flex-direction:column;gap:6px;font-size:11.5px;"></div>
  `;
  document.getElementById('et-next').onclick = generateExtraPuzzle;
}

function genScoreQuiz() {
  document.getElementById('s-badge').textContent = 'Подсчёт Хан / Фу';
  document.getElementById('s-badge').className = 'badge tenpai';
  document.getElementById('f-badge').classList.add('hide');

  let bestSample = null;
  for (let iter = 0; iter < 50; iter++) {
    let isDlr = Math.random() < 0.4;
    let tsumo = Math.random() < 0.5;
    let isChiitoi = Math.random() < 0.14;
    let used = new Int8Array(34);
    let take = t => {
      let k = used[t]++;
      return t * 4 + (t % 9 === 4 ? ((k % 3) + 1) : (k % 4));
    };

    let closedIds = [], ml = [], winId = 0, riichi = false, fuSteps = [];

    if (isChiitoi) {
      riichi = !tsumo || Math.random() < 0.5;
      let pool = [0,1,2,3,5,6,7,8, 9,10,11,12,14,15,16,17, 18,19,20,21,23,24,25,26, 27,31,32,33];
      pool.sort(() => Math.random() - 0.5);
      let picked = pool.slice(0, 7).sort((a,b) => a - b);
      picked.forEach(t => { closedIds.push(take(t), take(t)); });
      winId = closedIds[closedIds.length - 1];
      fuSteps = ['Чиитойцу (7 разных пар) = фиксированно 25 Фу (без округления)'];
    } else {
      let openMode = Math.random() < 0.45;
      riichi = !openMode && (Math.random() < 0.65);
      for (let s = 0; s < 4; s++) {
        let suit = Math.floor(Math.random() * 3) * 9;
        if (s === 0 && openMode) {
          let isYakuhai = Math.random() < 0.6;
          let pt = isYakuhai ? [27, 31, 32, 33][Math.floor(Math.random() * 4)] : (suit + 1 + Math.floor(Math.random() * 7));
          if (used[pt] <= 1) {
            let t1 = take(pt), t2 = take(pt), t3 = take(pt);
            ml.push({ k: 'pon', t: [t1, t2, t3], called: t1, from: 1 });
            continue;
          }
        }
        if (Math.random() < 0.32) {
          let kt = Math.random() < 0.35 ? [0,8,9,17,18,26,31,32,33][Math.floor(Math.random()*9)] : (suit + 1 + Math.floor(Math.random()*7));
          if (used[kt] === 0 && Math.random() < 0.22) {
            let t1 = take(kt), t2 = take(kt), t3 = take(kt), t4 = take(kt);
            ml.push({ k: 'ankan', t: [t1, t2, t3, t4] });
            continue;
          } else if (used[kt] <= 1) {
            closedIds.push(take(kt), take(kt), take(kt));
            continue;
          }
        }
        let st = suit + Math.floor(Math.random() * 7);
        if (used[st] < 4 && used[st+1] < 4 && used[st+2] < 4) {
          closedIds.push(take(st), take(st+1), take(st+2));
        } else { s--; }
      }
      let pairPool = [1,2,3,5,6,7, 10,11,12,14,15, 19,20,21,23,24, 27, 28, 31, 32, 33];
      let pT = pairPool.find(t => used[t] <= 2) ?? 1;
      closedIds.push(take(pT), take(pT));
      srt(closedIds);
      winId = closedIds[Math.floor(Math.random() * closedIds.length)];
    }

    let dIndId = take(29);
    G.dInd = [dIndId]; G.uInd = []; G.rW = 0; G.dlr = isDlr ? 0 : 1;
    let sW = isDlr ? 0 : 1;

    let w = evalWin(closedIds, ml, [], winId, tsumo, {
      rW: 0, sW, riichi, dblR: false, ipp: false,
      rinshan: false, chankan: false, haitei: false, dInd: [dIndId], uInd: []
    });

    if (w && w.han >= 1 && w.han <= 4) {
      if (!isChiitoi) {
        let isPinfu = w.list.some(y => y.n === 'Пинфу');
        let menz = ml.every(m => m.k === 'ankan');
        if (isPinfu && tsumo) {
          fuSteps = ['База 20 Фу (Пинфу + Мензен Цумо не начисляет +2 Фу за Цумо) = 20 Фу'];
        } else if (!menz && w.fu === 30 && !ml.some(m => m.k !== 'chii')) {
          fuSteps = ['Открытое Пинфу (20 Фу по структуре) округляется по правилам до 30 Фу'];
        } else {
          let parts = ['База: 20 Фу'];
          if (menz && !tsumo) parts.push('Мензен Рон (закрытая рука с чужого сброса): +10 Фу');
          if (tsumo && !isPinfu) parts.push('Цумо (взятие со стены): +2 Фу');
          for (let m of ml) {
            let mt = m.t[0] >> 2;
            if (m.k === 'pon') parts.push(`Открытый Пон (${isYao(mt)?'терминал/благородный':'простой'}): +${isYao(mt)?4:2} Фу`);
            if (m.k === 'ankan') parts.push(`Закрытый Кан (${isYao(mt)?'терминал/благородный':'простой'}): +${isYao(mt)?32:16} Фу`);
          }
          let c = toC(closedIds);
          for (let t = 0; t < 34; t++) {
            if (c[t] >= 3) parts.push(`Закрытый триплет (${isYao(t)?'терминал/благородный':'простой'}): +${isYao(t)?8:4} Фу`);
          }
          parts.push(`Итого с округлением вверх до десятков: <b>${w.fu} Фу</b>`);
          fuSteps = [parts.join(' • ')];
        }
      }
      bestSample = { isDlr, sW, tsumo, riichi, closedIds, ml, winId, dIndId, w, fuNote: fuSteps[0] };
      break;
    }
  }

  if (!bestSample) return;
  let isDlr = bestSample.isDlr, tsumo = bestSample.tsumo, riichi = bestSample.riichi;
  let closedIds = bestSample.closedIds, ml = bestSample.ml, winId = bestSample.winId;
  let dIndId = bestSample.dIndId, w = bestSample.w, fuNote = bestSample.fuNote;

  let fmtPayout = (baseVal) => {
    let b = Math.min(2000, baseVal);
    if (tsumo) return isDlr ? `${Math.ceil(b*2/100)*100} со всех` : `${Math.ceil(b/100)*100} / ${Math.ceil(b*2/100)*100}`;
    return `${isDlr ? Math.ceil(b*6/100)*100 : Math.ceil(b*4/100)*100}`;
  };

  let rightPts = fmtPayout(w.base);
  let candBases = [
    w.base,
    w.fu === 25 ? 25 * Math.pow(2, (w.han === 4 ? 3 : w.han + 1) + 2) : (w.fu === 30 ? 40 : 30) * Math.pow(2, w.han + 2),
    w.fu * Math.pow(2, Math.max(1, w.han - 1) + 2),
    w.fu * Math.pow(2, Math.min(4, w.han + 1) + 2),
    50 * Math.pow(2, w.han + 2),
    20 * Math.pow(2, w.han + 2)
  ];
  let ptsSet = new Set([rightPts]);
  for (let cb of candBases) { if (ptsSet.size < 4) ptsSet.add(fmtPayout(cb)); }
  let fallbackPts = tsumo
    ? (isDlr ? ['500 со всех','1000 со всех','1300 со всех','2000 со всех','2600 со всех','3900 со всех'] : ['300 / 500','500 / 1000','700 / 1300','1000 / 2000','1300 / 2600','2000 / 3900'])
    : (isDlr ? ['1500','2900','3900','5800','7700','11600'] : ['1000','2000','2600','3900','5200','7700']);
  for (let fp of fallbackPts) { if (ptsSet.size < 4) ptsSet.add(fp); }

  let ptsChoices = [...ptsSet].sort(() => Math.random() - 0.5);
  let fuList = [20, 25, 30, 40, 50, 60, 70];
  let targetFuBucket = w.fu >= 70 ? 70 : w.fu;

  ET.data = {
    isDlr, tsumo, riichi, closedIds, ml, winId, dIndId, w, fuNote,
    rightHan: w.han, rightFu: targetFuBucket, rightPts, ptsChoices,
    selHan: null, selFu: null, selPts: null
  };

  let hand13 = closedIds.slice();
  let wIdx = hand13.indexOf(winId);
  if (wIdx >= 0) hand13.splice(wIdx, 1);

  let card = document.getElementById('et-card');
  card.innerHTML = `
    <div class="ct-header">
      <span>Верно полностью: ${ET.solved} / ${ET.total}</span>
      <span style="display:flex;align-items:center;gap:4px;">${isDlr ? 'Дилер (Восток)' : 'Не-дилер (Юг)'} • ${tsumo ? 'ЦУМО' : 'РОН'} • ${riichi ? 'РИИЧИ' : 'Без Риичи'} • Индик.: ${tHTML(dIndId, {sz:'mn'})}</span>
    </div>
    <div class="sc-win-hand">
      ${hand13.map(x => tHTML(x, {sz:'rv'})).join('')}
      ${ml.map(m => renderMeldHTML(m, 0)).join('')}
      <div class="win-box"><span>${tsumo ? 'ЦУМО' : 'РОН'}</span>${tHTML(winId, {sz:'rv', whl:true})}</div>
    </div>

    <div class="sc-row-lbl">1. Выберите количество Хан (1–4):</div>
    <div class="sc-grid-4">
      ${[1,2,3,4].map(h => `<button class="et-cbtn" data-schan="${h}">${h} Хан</button>`).join('')}
    </div>

    <div class="sc-row-lbl">2. Выберите количество Фу:</div>
    <div class="sc-grid-7">
      ${fuList.map(f => `<button class="et-cbtn" data-scfu="${f}">${f===70?'70+':f}</button>`).join('')}
    </div>

    <div class="sc-row-lbl">3. Выберите выплату очков (${tsumo ? (isDlr?'со всех':'не-дилер / дилер') : 'по Рону'}):</div>
    <div class="sc-grid-2">
      ${ptsChoices.map((pt, i) => `<button class="et-cbtn" data-scpts="${i}">${pt}</button>`).join('')}
    </div>

    <button id="sc-submit" class="act chii" style="width:100%;padding:9px;">Проверить ответ</button>
    <button id="et-next" class="act pon hide" style="width:100%;padding:9px;">Следующая рука ▶</button>
    <div id="et-exp" class="hide" style="width:100%;display:flex;flex-direction:column;gap:5px;font-size:11.5px;"></div>
  `;

  document.getElementById('sc-submit').onclick = checkScoreQuizAnswer;
  document.getElementById('et-next').onclick = generateExtraPuzzle;
}

function checkScoreQuizAnswer() {
  if (ET.answered) return;
  let d = ET.data;
  if (d.selHan === null || d.selFu === null || d.selPts === null) {
    showBanner('Выберите Хан, Фу и Очки!', 800);
    return;
  }
  ET.answered = true; ET.total++;
  let okH = d.selHan === d.rightHan;
  let okF = d.selFu === d.rightFu;
  let okP = d.ptsChoices[d.selPts] === d.rightPts;
  if (okH && okF && okP) ET.solved++;

  document.querySelectorAll('[data-schan]').forEach(b => {
    let v = Number(b.dataset.schan);
    if (v === d.rightHan) b.classList.add('ok');
    else if (v === d.selHan) b.classList.add('bad');
  });
  document.querySelectorAll('[data-scfu]').forEach(b => {
    let v = Number(b.dataset.scfu);
    if (v === d.rightFu) b.classList.add('ok');
    else if (v === d.selFu) b.classList.add('bad');
  });
  document.querySelectorAll('[data-scpts]').forEach(b => {
    let v = Number(b.dataset.scpts);
    if (d.ptsChoices[v] === d.rightPts) b.classList.add('ok');
    else if (v === d.selPts) b.classList.add('bad');
  });

  document.getElementById('sc-submit').classList.add('hide');
  document.getElementById('et-next').classList.remove('hide');
  let exp = document.getElementById('et-exp');
  exp.classList.remove('hide');
  exp.innerHTML = `
    <div class="exp-head" style="color:${(okH&&okF&&okP)?'#4ade80':'#fde047'}">
      ${(okH&&okF&&okP) ? '✅ Абсолютно верно!' : `Правильный ответ: ${d.w.han} Хан / ${d.w.fu} Фу — ${d.rightPts}`}
    </div>
    <div class="exp-item ${okH?'ok':'wrong'}">
      <b>Яку (${d.w.han} Хан):</b>
      <div>${d.w.list.map(y => `${y.n} (${y.h} Хан)`).join(' + ')}</div>
    </div>
    <div class="exp-item ${okF?'ok':'wrong'}">
      <b>Расчёт мини-очков (${d.w.fu} Фу):</b>
      <div style="color:#cbd5e1">${d.fuNote}</div>
    </div>
  `;
}

function startExtraTrainer(qm) {
  if (tmr) clearTimeout(tmr);
  if (autoTmr) clearTimeout(autoTmr);
  G.pCnt=4; ET.total=ET.solved=0; mode=qm; ET.qmode=qm;
  if (qm === 'betaori') {
    startInteractiveBetaori();
    return;
  }
  BT.active = false;
  document.getElementById('hud').classList.add('hide');
  document.getElementById('table').classList.add('hide');
  document.getElementById('chinitsu-trainer').classList.add('hide');
  document.getElementById('b-tr').classList.add('hide');
  document.getElementById('b-tap').classList.add('hide');
  document.getElementById('extra-trainer').classList.remove('hide');
  generateExtraPuzzle();
}

function generateExtraPuzzle() {
  ET.answered = false;
  if (ET.qmode === 'betaori') startInteractiveBetaori();
  else if (ET.qmode === 'nanikiru') genNanikiru();
  else if (ET.qmode === 'score_quiz') genScoreQuiz();
}
