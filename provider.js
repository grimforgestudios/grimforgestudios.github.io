function gfProvider(config) {
  const svc=config.service;
  if(svc.provider!=='formspree'||!/^[a-zA-Z0-9]{6,32}$/.test(svc.formId))return null;
  const url='https://formspree.io/f/'+svc.formId;
  return async data=>{
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),svc.timeout);
    try{
      const response=await fetch(url,{method:'POST',credentials:'omit',redirect:'error',
        headers:{Accept:'application/json','Content-Type':'application/json'},
        body:JSON.stringify(data),signal:stop.signal,referrerPolicy:'strict-origin'});
      if(response.status===429)return 'limit';
      if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))return 'service';
      const result=await response.json().catch(()=>null);
      return result?.ok===true&&!result.error&&!result.errors?.length?'ok':'service';
    }catch{return 'network'}finally{clearTimeout(timer)}
  };
}