(() => {
  'use strict';
  const menu = document.querySelector('#menu');
  const toggle = document.querySelector('.menu-toggle');
  function closeMenu(){menu.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Abrir menú');}
  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
  });
  menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){closeMenu();toggle.focus();}});
  const form=document.querySelector('#quote-form');
  // The quotation section already has a WhatsApp action: avoid covering its fields.
  const floatButton=document.querySelector('#whatsapp-float');
  if(floatButton&&'IntersectionObserver' in window){
    const quoteSection=document.querySelector('#cotizacion');
    const observer=new IntersectionObserver(entries=>{
      floatButton.hidden=entries[0].isIntersecting;
    },{threshold:0});
    observer.observe(quoteSection);
  }
  const status=document.querySelector('#form-status');
  const submit=document.querySelector('#submit');
  const wa=document.querySelector('#wa-form');
  const production=location.protocol==='https:'&&['www.transporteshca.cl','transporteshca.cl'].includes(location.hostname);
  document.querySelector('#preview-note').hidden=production;
  submit.disabled=false;wa.disabled=false;
  document.querySelectorAll('.service-quote').forEach(a=>a.addEventListener('click',()=>{form.elements['tipo-carga'].value=a.dataset.service;}));
  function fields(){
    const f=new FormData(form);
    const detail=[['Cantidad',f.get('cantidad')],['Peso aproximado (kg)',f.get('peso')],['Fecha estimada de retiro',f.get('fecha')],['Detalles',f.get('detalle')]].filter(([,v])=>String(v||'').trim()).map(([k,v])=>k+': '+v).join('\n');
    return {f,detail};
  }
  function message(){
    const {f,detail}=fields();
    return ['Hola, quiero cotizar un transporte.', 'Origen: '+f.get('origen'),'Destino: '+f.get('destino'),'Tipo de carga: '+f.get('tipo-carga'),detail,'Nombre: '+f.get('nombre'),f.get('empresa')?'Empresa: '+f.get('empresa'):'','Correo: '+f.get('email'),'Teléfono: '+f.get('telefono')].filter(Boolean).join('\n');
  }
  wa.addEventListener('click',()=>{
    if(!form.reportValidity())return;
    window.open('https://wa.me/56944523708?text='+encodeURIComponent(message()),'_blank','noopener,noreferrer');
    status.textContent='Se preparó tu solicitud. Confirma el envío directamente en WhatsApp.';
  });
  let sdk;
  function loadEmail(){
    if(sdk)return sdk;
    sdk=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      const timeout=setTimeout(()=>{script.remove();reject(new Error('timeout'));},12000);
      script.src='https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
      script.onload=()=>{clearTimeout(timeout);if(!window.emailjs){reject(new Error('sdk'));return;}window.emailjs.init({publicKey:'lhhe7M3s0TMjAqOJW'});resolve(window.emailjs);};
      script.onerror=()=>{clearTimeout(timeout);reject(new Error('sdk'));};
      document.head.appendChild(script);
    }).catch(e=>{sdk=null;throw e;});
    return sdk;
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(!form.reportValidity())return;
    if(!production){status.textContent='Prueba correcta: los datos están completos. No se envió ningún correo.';return;}
    if(submit.disabled)return;
    submit.disabled=true;wa.disabled=true;status.textContent='Enviando solicitud…';
    form.elements.mensaje.value=fields().detail||'Sin detalles adicionales.';
    try{
      const email=await loadEmail();
      await email.sendForm('service_3clgtmr','template_2gjzd7x',form);
      form.reset();status.textContent='Solicitud enviada correctamente. Nos pondremos en contacto contigo.';
    }catch(error){
      status.textContent='No pudimos enviar la solicitud. Tus datos siguen aquí; intenta nuevamente o usa WhatsApp.';
    }finally{submit.disabled=false;wa.disabled=false;}
  });
})();
