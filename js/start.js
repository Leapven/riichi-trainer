applyTheme(readLocal('trainer.theme',0));
setupPractice();
if (loadState() && !G.matchOver) {
  render();
  if(G.ph==='modal'){
    if(G.summary) showM(...G.summary);
    else showM('Раздача завершена','Счёт восстановлен',0,null,false,[],[0,0,0,0]);
  }
  if (G.ph === 'bot' && G.turn !== 0) {
    tmr = setTimeout(() => botTurn(G.turn), 500);
  } else if (G.ph === 'play' && G.turn === 0) {
    schedulePlayerAutoActions();
  }
} else {
  document.getElementById('main-menu').classList.remove('hide');
}
