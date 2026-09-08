// Process lifecycle only. Durable intent, leases and reconciliation live in
// ContentPublishing; this timer never chooses or authorizes content to publish.
export function createContentWorker({publishing,enabled=false,intervalMs=5000,setTimer=setInterval,clearTimer=clearInterval,onError=()=>{}}={}){
  if(enabled&&typeof publishing?.tick!=='function')throw Error('Content publishing worker is not configured');
  if(!Number.isSafeInteger(intervalMs)||intervalMs<1000)throw Error('Invalid content worker interval');
  let timer=null,running=null,stopped=true;
  function cycle(){
    if(stopped||running)return running;
    running=Promise.resolve().then(()=>publishing.tick()).catch(()=>onError('Content worker cycle failed; durable attempts were preserved.')).finally(()=>{running=null;});
    return running;
  }
  return {
    start(){if(!enabled||!stopped)return;stopped=false;timer=setTimer(cycle,intervalMs);timer?.unref?.();},
    async stop(){stopped=true;if(timer!==null){clearTimer(timer);timer=null;}if(running)await running;}
  };
}
