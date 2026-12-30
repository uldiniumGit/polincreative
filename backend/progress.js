// Served only by the Python app. A static export retains the original local game.
window.arcadeAPI=(()=>{
  let queue=Promise.resolve();
  function request(path,method){
    const perform=async()=>{
      const response=await fetch('/api/'+path,{
        method,
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({cards:[...collected],best:runner.best}),
        signal:AbortSignal.timeout(1600),
        keepalive:true
      });
      if(!response.ok)throw Error('HTTP '+response.status);
      return response.json()
    };
    // Establish the cookie on the first request before issuing a draw or score update.
    queue=queue.then(perform).catch(error=>{
      console.warn('Прогресс сохранён в браузере. Сервер недоступен.',error);
      return null
    });
    return queue
  }
  function apply(progress){
    if(!progress)return;
    for(const card of progress.cards)collected.add(card);
    try{localStorage.setItem(albumKey,JSON.stringify([...collected]))}catch{}
    updateAlbum();
    runner.mergeBest(progress.best)
  }
  function sync(){
    return request('progress','PUT').then(apply)
  }
  sync();
  addEventListener('online',sync);
  return {sync,apply,draw:()=>request('draw','POST')}
})();
