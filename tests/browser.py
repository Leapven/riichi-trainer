from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 p=b.new_page(viewport={'width':390,'height':844})
 errors=[]
 p.on('pageerror',lambda err: (errors.append(str(err)),print(err.stack[:350])))
 p.route('https://**/*',lambda r:r.abort())
 p.set_default_timeout(3500)
 p.goto('http://127.0.0.1:%d/'%server.server_port)
 e=p.evaluate
 click=p.click
 e('navigator.serviceWorker.ready.then(()=>true)')
 p.reload()
 p.context.set_offline(True)
 p.reload()
 assert e('typeof resetMatch')=='function'
 click("#theme-menu-grid [data-th=\"1\"]");p.reload();assert e("curTheme===1")
 for name in ['settings','stats','defense','errors']:
  click('[data-view='+name+']')
  if name=='defense':
   click('[data-answer=true]');click('[data-next]')
  if name=='settings': p.select_option('[data-pref=level]','3')
  click('#sheet form button')
 for a in ['start="3p"','qmode=nanikiru','qmode=score_quiz','qmode=betaori','start=chinitsu','start="4p"']:
  click('[data-'+a+']')
  print(a,e('[mode,G.pCnt,G.wall.length,document.body.scrollWidth]'))
  if 'nanikiru' in a:
   assert e('G.pCnt===4')
   click('#et-hand [data-tid]')
   click('#et-next')
  if "score_quiz" in a:
   for field in ["schan","scfu","scpts"]:click("[data-"+field+"]")
   click("#sc-submit");assert e("ET.answered")
  if "betaori" in a:
   click("#p-hand [data-tid]");assert e("BT.step===1")
  if 'chinitsu' in a:click('#ct-check-btn')
  if '4p' in a:break
  click('#b-menu')
 click('[data-view=analysis]');click('#sheet form button')
 e('discard(0,analyze(G.h[0],0,getVis(G,G.h[0])).res.at(-1).id)')
 p.wait_for_timeout(1400)
 e('clearTimeout(tmr);endDraw()')
 p.reload()
 assert p.is_visible('#modal')
 click('#b-next')
 click('#b-menu')
 click('[data-view=errors]')
 if p.is_visible('[data-retry]'):p.locator('[data-retry]:enabled').first.click()
 click('#sheet form button')
 for w,h in [(844,390),(360,760)]:
  p.set_viewport_size({'width':w,'height':h})
  click('[data-start="4p"]')
  print('hand',e('[$("p-hand").scrollWidth,$("p-hand").clientWidth]'))
  click('#b-menu')
 assert not errors,errors[:5]
 print("No page errors")
 print('OK')
 # Accelerate timers while keeping game callbacks and rendering intact.
 e("""() => {
 window.pending=[];
 window.setTimeout=(fn)=>pending.push(fn);
 window.clearTimeout=()=>{};
 }""")
 for players in [3,4]:
  for level in range(4):
   print('match',players,level,e("""([n,level])=>{
    prefs.level=level;G.pCnt=n;mode='east';roundLen=1;resetMatch();
    let hands=0;
    for(let i=0;i<2500;i++){
      if(G.matchOver) return hands;
      if(G.ph==='modal'){ hands++;$('b-next').click(); continue;}
      if(G.ph==='play'&&G.turn===0){
        const win=document.querySelector('[data-act=tsumo]');
        if(win) win.click();
        else discard(0,analyze(G.h[0],G.ml[0].length,getVis(G,G.h[0]),G.forbid).res[0].id);
      }else if(G.ph==='call'){
        document.querySelector('[data-act=ron],[data-act=skip]').click();
      }else if(pending.length){pending.shift()?.();}
      else throw Error('stuck '+G.ph);
      if(G.sc.slice(0,n).reduce((a,b)=>a+b,0)+G.rPool*1000!==(n===4?100000:105000)) throw Error('points');
    }
    throw Error('too long '+G.ph);
   }""",[players,level]))
 assert not errors,errors[:5]
 print("No page errors")
