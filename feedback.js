function gfStart(config,send,requested,preview=false){
 const form=document.getElementById('feedback');if(!form)return;
 const f=form.elements,by=id=>document.getElementById(id);
 const lang=document.documentElement.lang,idx=config.languages.indexOf(lang),L=(a,b)=>idx===0?a:b;
 const responses={
   offline:L('Formulario pendiente de configuración. Puedes escribirnos por correo.','The form is not configured yet. You can email us instead.'),
   pending:L('Enviando…','Sending…'),
   ok:L('Formspree confirmó la recepción del mensaje. Gracias por escribirnos.','Formspree confirmed receipt of your message. Thank you.'),
   service:L('El servicio no confirmó la recepción. Conservamos tu texto en esta página.','The service did not confirm receipt. Your message is still on this page.'),
   limit:L('Se alcanzó el límite de envíos. Inténtalo más tarde o usa el correo.','Submission limit reached. Try later or use email.'),
   network:L('Se interrumpió la conexión. No pudimos confirmar la recepción. Comprueba tu conexión antes de volver a intentarlo.','Connection interrupted. We could not confirm receipt. Check your connection before retrying.'),
   check:L('Revisa los campos marcados.','Check the highlighted fields.'),
   blocked:L('No se pudo validar el envío. Usa el enlace de correo.','Submission could not be validated. Please use email.'),
   duplicate:L('Este mensaje ya se aceptó. Modifícalo para enviar otro.','This message was already accepted. Edit it to submit another.'),
   wait:L('Espera unos segundos antes de volver a intentarlo.','Please wait a few seconds before retrying.')
 };
 const choose=L('Selecciona una opción','Choose an option'),optional=L('Sin especificar','Not specified');
 function populate(el,choices,placeholder){
   el.replaceChildren(new Option(placeholder,''));
   for(const [key,labels] of choices)el.add(new Option(labels[idx],key));
 }
 populate(f.game,config.games.map(g=>[g.id,g.title]),choose);
 populate(f.kind,Object.entries(config.categories),choose);
 const selected=()=>config.games.find(x=>x.id===f.game.value);
 if(config.games.some(g=>g.id===requested))f.game.value=requested;
 function gameChange(){
   const g=selected();
   by('platformBox').hidden=!g?.platforms.length;by('versionBox').hidden=!g||!!g.general;
   populate(f.platform,(g?.platforms||[]).map(k=>[k,config.platforms[k]]),optional);
   f.version.value='';clear(f.version);
 }
 function hints(){
   by('hint').textContent=f.kind.value==='BUG'?L('¿Qué hiciste justo antes del error? Cuéntanos qué esperabas y qué pasó.','What did you do just before the bug? Tell us what you expected and what happened.'):
    f.kind.value==='PERFORMANCE'?L('¿Dónde notaste lentitud o tirones? Si lo sabes, añade el modelo del dispositivo.','Where did you notice slowdowns or stuttering? Include your device model if you know it.'):
    L('Cuéntanos tu experiencia. Evita datos sensibles o de otras personas.','Tell us about your experience. Leave out sensitive information and other people’s details.');
 }
 function count(){by('count').textContent=f.description.value.length+' / '+f.description.maxLength}
 const status=by('result'),button=by('submitFeedback'),original=button.innerHTML;
 let busy=false,accepted='',retry=0;
 function say(k){
   status.dataset.state=k;
   status.textContent=k?(preview?L('Simulación · ','Simulation · '):'')+(preview&&k==='ok'?L('Prueba completada. No se envió ningún mensaje.','Test complete. No message was sent.'):responses[k]):'';
 }
 function clear(el){el.removeAttribute('aria-invalid');const err=by(el.id+'Error');if(err)err.textContent=''}
 function validate(){
   let first;
   for(const field of ['game','kind','platform','version','alias','email','description','readPolicy']){
     const el=f[field],v=el.value.trim();clear(el);
     let err='';
     if(el.required&&(!v||(el.type==='checkbox'&&!el.checked)))err=L('Este campo es obligatorio.','This field is required.');
     else if((field==='game'&&!selected())||(field==='kind'&&!Object.hasOwn(config.categories,v))||(field==='platform'&&v&&!selected()?.platforms.includes(v)))err=choose;
     else if(el.maxLength>0&&el.value.length>el.maxLength)err=L('Texto demasiado largo.','Text is too long.');
     else if(field==='email'&&v&&(!el.validity.valid||!/^[^\s<>,;:"\\]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(v)))err=L('Revisa el correo o déjalo vacío.','Check your email address or leave it blank.');
     else if(/[\x00-\x08\x0b-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(v)||(/[\r\n]/.test(v)&&field!=='description')||/<\s*\/?[a-z!][^>]*>/i.test(v))err=L('Usa texto sin etiquetas HTML ni caracteres de control.','Use plain text without HTML tags or control characters.');
     if(err){el.setAttribute('aria-invalid','true');by(el.id+'Error').textContent=err;first ||=el}
   }
   if(first){say('check');first.focus();return false}
   return true;
 }
 f.game.onchange=gameChange;f.kind.onchange=hints;f.description.oninput=count;
 form.addEventListener('input',e=>{clear(e.target);if(!busy&&send){button.disabled=false;say('')}});
 gameChange();hints();count();
 by('formFields').disabled=!send;
 if(!send){form.prepend(status);say('offline')}
 form.onsubmit=async e=>{
   e.preventDefault();if(busy)return;
   if(!send){say('offline');return}
   if(f._gotcha.value){say('blocked');return}
   if(!validate())return;
   const game=selected(),kind=f.kind.value,txt=el=>el.value.trim();
   const payload={subject:'[GRIMFORGE]['+game.tag+']['+kind+']',videojuego:game.title[0],categoria:config.categories[kind][0]};
   if(f.platform.value)payload.plataforma=config.platforms[f.platform.value][0];
   if(!game.general&&txt(f.version))payload.version=txt(f.version);
   if(txt(f.alias))payload.jugador=txt(f.alias);
   if(txt(f.email))payload.email=txt(f.email);
   payload.message=txt(f.description);payload.idioma=lang;payload.privacidad='Leída';payload._gotcha='';
   const signature=JSON.stringify(payload);
   if(accepted===signature){say('duplicate');return}
   if(Date.now()<retry){say('wait');return}
   busy=true;by('formFields').disabled=true;form.setAttribute('aria-busy','true');say('pending');button.textContent=responses.pending;
   let outcome;
   try{outcome=await send(payload)}catch{outcome='network'}
   busy=false;by('formFields').disabled=false;form.removeAttribute('aria-busy');button.innerHTML=original;
   if(outcome==='ok'){accepted=signature;button.disabled=true}
   if(!preview)retry=Date.now()+(outcome==='limit'?60000:2500);
   say(outcome);status.focus()
 };
}