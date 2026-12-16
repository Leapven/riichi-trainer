const WS = ['東','南','西','北'], YAO = [0,8,9,17,18,26,27,28,29,30,31,32,33];
const isAka = id => id===16||id===52||id===88, isYao = t => YAO.includes(t), isTerm = t => t===0||t===8||t===9||t===17||t===18||t===26;
const CDN = 'https://cdn.jsdelivr.net/gh/FluffyStuff/riichi-mahjong-tiles@master/Regular/';
const T_FILES = ['Man1','Man2','Man3','Man4','Man5','Man6','Man7','Man8','Man9','Pin1','Pin2','Pin3','Pin4','Pin5','Pin6','Pin7','Pin8','Pin9','Sou1','Sou2','Sou3','Sou4','Sou5','Sou6','Sou7','Sou8','Sou9','Ton','Nan','Shaa','Pei','Haku','Hatsu','Chun'];
for (const f of [...T_FILES, 'Man5-Dora', 'Pin5-Dora', 'Sou5-Dora']) { const img = new Image(); img.src = CDN + f + '.svg'; }

let trOn = true, oneTap = true, mode = 'east', roundLen = 1, selId = null, tmr = null, callTmr = null;
let noMeld = false, autoWin = false, autoDisc = false, autoTmr = null;
let xrayOn = false, hlType = -1;

const G = {
  pCnt:4, sc:[25000,25000,25000,25000], rW:0, dlr:0, hon:0, rPool:0,
  wall:[], dead:[], dInd:[], uInd:[], h:[[],[],[],[]], ml:[[],[],[],[]], kita:[[],[],[],[]], rv:[[],[],[],[]],
  riichi:[false,false,false,false], dblR:[false,false,false,false], ipp:[false,false,false,false],
  tf:[false,false,false,false], rf:[false,false,false,false], tedashiIdx:[-1,-1,-1,-1],
  rinshanCnt:0, rSidePend:[false,false,false,false], firstTurn:true,
  forbid:[], pRiichi:false, turn:0, drw:null, rinshan:false, ph:'idle', calls:null, ren:false, isDraw:false, matchOver:false, winHl:null,
  moveLog:[]
};

const validT = t => !(G.pCnt===3 && t>=1 && t<=7);
const sWind = p => (p - G.dlr + G.pCnt) % G.pCnt;
const srt = a => a.sort((x,y) => (x>>2)!==(y>>2) ? (x>>2)-(y>>2) : (isAka(x)?1:0)-(isAka(y)?1:0));

const SAVE_KEY = 'riichi_trainer_save_v7';
function saveState() {
  try {
    if (!['play','bot','call','modal'].includes(G.ph) || (G.ph==='bot' && G.drw===null) || ['chinitsu','nanikiru','betaori','score_quiz'].includes(mode)) return;
    localStorage.setItem(SAVE_KEY, JSON.stringify({ G, trOn, oneTap, mode, roundLen, curTheme }));
  } catch(e) {}
}
function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || !data.G || !['play','bot','call','modal'].includes(data.G.ph) || !data.G.h || !data.G.h[0] || ['chinitsu','nanikiru','betaori','score_quiz'].includes(data.mode)) return false;
    G.summary=null; Object.assign(G, data.G);
    trOn = data.trOn ?? true;
    oneTap = data.oneTap ?? true;
    mode = data.mode || 'east';
    roundLen = data.roundLen || 1;
    applyTheme(readLocal('trainer.theme',data.curTheme ?? 0));
    document.getElementById('b-tr').textContent = `Тренер: ${trOn?'ВКЛ':'ВЫКЛ'}`;
    document.getElementById('b-tr').classList.toggle('on', trOn);
    document.getElementById('b-tap').textContent = oneTap ? '1 клик' : '2 клика';
    document.getElementById('side-3').classList.toggle('hide', G.pCnt===3);
    document.getElementById('seat-3').classList.toggle('hide', G.pCnt===3);
    document.getElementById('rv-3').classList.toggle('hide', G.pCnt===3);
    return true;
  } catch(e) { return false; }
}

function syncTogglesUI() {
  const b1 = document.getElementById('tg-nomeld'), b2 = document.getElementById('tg-autowin'), b3 = document.getElementById('tg-autodisc'), b4 = document.getElementById('tg-xray');
  if (b1) b1.classList.toggle('on', noMeld);
  if (b2) b2.classList.toggle('on', autoWin);
  if (b3) b3.classList.toggle('on', autoDisc);
  if (b4) b4.classList.toggle('on', xrayOn);
}
