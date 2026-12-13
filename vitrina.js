// Simulación local para el portafolio. No hay API, envío ni almacenamiento.
(()=>{
 const popup=document.querySelector('.yd-dialog'), guest=popup.querySelector('select'),msg=popup.querySelector('output');
 popup.querySelector('button').addEventListener('click',()=>popup.close());
 popup.addEventListener('click',e=>{if(e.target===popup){const b=popup.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)popup.close()}});
 const preview=()=>{msg.textContent=`Hola, Sabor & Brasa. ¿Tienen una mesa para ${guest.value} ${guest.value==='1'?'persona':'personas'} mañana a las 7:00 p. m.?`};guest.onchange=preview;
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-wa]');if(!b)return;e.preventDefault();
  const nav=document.querySelector('.nav-toggle[aria-expanded=true]');if(nav)nav.click();
  const kind=b.dataset.wa;guest.parentElement.hidden=kind!=='reserva';
  if(kind==='reserva')preview();else if(kind==='plato')msg.textContent=`Hola, Sabor & Brasa. ¿Está disponible este plato: ${b.dataset.waDish}?`;
  else if(kind==='evento')msg.textContent='Hola, Sabor & Brasa. Quiero información sobre una reserva de grupo. ¿Qué opciones ofrecen?';
  else if(kind==='general')msg.textContent='Hola, Sabor & Brasa. Quisiera consultar los horarios de esta semana.';
  else msg.textContent=b.dataset.message||`Hola, ${popup.dataset.business}. Quiero reservar una cita. ¿Qué horarios tienen disponibles?`;
  popup.showModal();
 });
 const top=document.querySelector('.yd-top');const update=()=>{let hidden=scrollY<innerHeight*.85;if(top.hidden!==hidden)top.hidden=hidden};update();addEventListener('scroll',update,{passive:true});
})();
