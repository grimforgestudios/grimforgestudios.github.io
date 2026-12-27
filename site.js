'use strict';
const $=q=>document.querySelector(q),menu=$('#menu'),nav=$('#nav'),rail=$('.rail'),dialog=$('dialog');
function toggle(open){menu.setAttribute("aria-expanded",String(open));nav.classList.toggle('shown',open)}
menu.onclick=()=>{toggle(!nav.classList.contains('shown'));if(nav.classList.contains('shown'))nav.querySelector('a').focus()};
document.addEventListener('keydown',e=>{if(e.key==='Escape' && nav.classList.contains('shown')){toggle(false);menu.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)});
const lang=$('.lang');lang.onclick=()=>{if(!lang.getAttribute('href').startsWith('#'))lang.hash=location.hash};
if(rail){
 const max=()=>rail.scrollWidth-rail.clientWidth;
 function slide(d){
 const x=rail.scrollLeft,step=rail.children[1].offsetLeft-rail.children[0].offsetLeft;
 rail.scrollTo({left:d>0&&x>=max()-2?0:d<0&&x<=2?max():x+d*step,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 }
 $('.bar .prev').onclick=()=>slide(-1);$('.bar .next').onclick=()=>slide(1);
 function position(){
 if(!rail.isConnected)return; const bar=$('.track b'),ratio=rail.clientWidth/rail.scrollWidth;
 bar.style.width=(ratio*100)+'%';bar.style.transform='translateX('+(rail.scrollLeft/rail.clientWidth*100)+'%)';
 }
 rail.onscroll=position;new ResizeObserver(position).observe(rail);position();
}
let photos=[],at;
function show(i){
 at=(i+photos.length)%photos.length;let a=photos[at],img=$('dialog img');
 img.src=a.href;img.alt=a.dataset.desc;$('#caption').textContent=a.dataset.title;$('dialog p').textContent=a.dataset.desc;
 $('dialog .arrows span').textContent=(at+1)+' / '+photos.length;
}
document.querySelectorAll(".photo").forEach(a=>a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||!dialog.showModal)return;e.preventDefault();photos=[...a.closest("section").querySelectorAll(".photo")];show(photos.indexOf(a));dialog.showModal()});
$('dialog .prev').onclick=()=>show(at-1);$('dialog .next').onclick=()=>show(at+1);$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onkeydown=e=>{if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1)};
if($('#copy'))$('#copy').onclick=async()=>{
 const es=document.documentElement.lang==='es',pre=$('#template');
 try{await navigator.clipboard.writeText(pre.innerText);$('#copied').textContent=es?'Plantilla copiada.':'Template copied.'}
 catch{const range=document.createRange();range.selectNodeContents(pre);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);$('#copied').textContent=es?'Usa la opción Copiar con el texto seleccionado.':'Use Copy on the selected text.'}
};