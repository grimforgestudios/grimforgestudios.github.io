function gfProvider(config) {
  const svc=config.service;
  if(svc.provider!=='web3forms'||!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(svc.accessKey))return null;
  return async data=>{
    if(data.botcheck)return 'blocked';
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),svc.timeout);
    try{
      const response=await fetch('https://api.web3forms.com/submit',{
        method:'POST',credentials:'omit',redirect:'error',referrerPolicy:'strict-origin',
        headers:{Accept:'application/json','Content-Type':'application/json'},
        body:JSON.stringify({...data,access_key:svc.accessKey,botcheck:false}),signal:stop.signal
      });
      if(response.status===429)return 'limit';
      if(!response.headers.get('content-type')?.includes('application/json'))return 'service';
      const result=await response.json().catch(()=>null);
      if([401,403].includes(response.status)||(!result?.success&&/access[_ -]?key/i.test(String(result?.message||result?.body?.message))))return 'configuration';
      return response.status===200&&result?.success===true&&!result.error&&!result.errors?.length?'ok':'service';
    }catch{return 'network'}finally{clearTimeout(timer)}
  };
}