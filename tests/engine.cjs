const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const env=vm.createContext({document:{body:{addEventListener(){}}},Image:class{},assert,console});
for(const f of ["state","tiles","shanten","coach","scoring","practice","game"])
  vm.runInContext(fs.readFileSync('js/'+f+'.js','utf8'),env);
vm.runInContext('('+test.toString()+')()',env);
function test(){
  function hand(s){
    const used=new Int8Array(34),ids=[];
    for(const [,digits,suit] of s.matchAll(/(\d+)([mpsz])/g)) for(const d of digits){
      const t='mpsz'.indexOf(suit)*9+Number(d)-1;
      ids.push(4*t+(++used[t]%4));
      assert(used[t]<=4);
    }
    return ids;
  }
  function score(s,tsumo=false,ctx={},melds=[]){
    const h=hand(s);
    assert.equal(shanten(toC(h),melds.length),-1,s);
    return evalWin(h,melds,[],h.at(-1),tsumo,{dInd:[],uInd:[],rW:0,sW:1,...ctx});
  }
  for(const [s,y] of [
    ['11122233344554z','Дайсууши'],['11122233344554z','Цуисо'],['11122233344z123p','Шосууши'],
    ['111999m111999p11s','Чинрото'],['234234666888s66z','Рюисо'],['11123456789995m','Чуурен'],
    ['19m19p19s12345671z','Кокуши'],['111m111p111s456m33z','Саншоку доко'],
    ['555666777z123p33s','Дайсанген'],['222333m444p666s55z','Суанко']
  ])assert(score(s).list.some(x=>x.n.startsWith(y)),y);
  const kans=[0,9,18,27].map(t=>({k:'kan',t:[0,1,2,3].map(i=>4*t+i)}));
  assert(score('55z',false,{},kans).list.some(x=>x.n==='Сууканцу'));
  assert(score('234s55z',false,{},kans.slice(0,3)).list.some(x=>x.n==='Санканцу'));
  const basic='123456m22p678s456p';
  assert.equal(score(basic,true).fu,20);
  assert.equal(score(basic,false).fu,30);
  assert.equal(score('1133m2244p5566s11z').fu,25);
  for(const sW of [0,1]) assert.equal(score(basic,true,{firstDraw:true,sW}).list[0].n,sW?'Чихо':'Тенхо');
  assert.equal(score('11122233344554z').base,16000);
  prefs.double=true;
  assert.equal(score('11122233344554z').base,24000);
  prefs.multiple=false;
  assert.equal(score('11122233344554z').base,16000);
  assert(!sameTile(16,17));assert(sameTile(17,18));
  const ten=hand('123456m22p678s45p');
  assert.equal(shanten(toC(ten)),0);
  assert.deepEqual(getWaits(ten,0),[11,14]);
  G.h[0]=ten;G.ml[1]=[{from:0,called:44}];assert(isFur(0));G.ml[1]=[];assert(!isFur(0));
  const h=ten.concat(108),choice=analyze(h,0,getVis(G,h)).res.find(x=>x.id===108);
  assert.equal(choice.uke,8);
  // Independent whole-hand recursion for standard, seven pairs and orphans.
  function reference(c){
    const pairs=c.filter(n=>n>=2).length;
    let best=Math.min(6-pairs+Math.max(0,7-c.filter(Boolean).length),
      13-YAO.filter(i=>c[i]).length-Number(YAO.some(i=>c[i]>1)));
    function walk(m,t,h){
      const i=c.findIndex(x=>x>0);
      if(i<0){best=Math.min(best,8-2*m-Math.min(t,4-m)-h);return;}
      c[i]--;
      walk(m,t,h);
      if(c[i]){
        c[i]--;
        if(!h) walk(m,t,1);
        walk(m,t+1,h);
        if(c[i]){c[i]--;walk(m+1,t,h);c[i]++;}
        c[i]++;
      }
      if(i<27){
        if(i%9<7&&c[i+1]&&c[i+2]){
          c[i+1]--;c[i+2]--;walk(m+1,t,h);c[i+1]++;c[i+2]++;
        }
        for(let j=1;j<=2&&i%9+j<9;j++) if(c[i+j]){
          c[i+j]--;walk(m,t+1,h);c[i+j]++;
        }
      }
      c[i]++;
    }
    walk(0,0,0);
    return best;
  }
  let seed=328;
  for(let k=0;k<3000;k++){
    const tiles=new Set();
    while(tiles.size<13+k%2){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      tiles.add(Math.floor(seed/4294967296*(k%5?136:72)));
    }
    const c=toC(tiles);
    assert.equal(shanten(c),reference([...c]),String(c));
    if(k%2)assert.equal(isAgariFast(c),shanten(c)===-1);
  }
  console.log('Scoring, waits, ukeire, red fives and 3000 shanten comparisons passed');
}
