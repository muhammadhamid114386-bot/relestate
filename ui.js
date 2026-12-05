export const $=selector=>document.querySelector(selector);
export const $$=selector=>[...document.querySelectorAll(selector)];
export const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
const triggers=new WeakMap();
let toastTimer;
export function notify(message) {
  const toast=$('#toast');if(!toast)return;
  toast.textContent=message;toast.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('visible'),3000);
}
export function openDialog(dialog,trigger=document.activeElement) {
  triggers.set(dialog,trigger);$$('.nav-dropdown').forEach(item=>{item.open=false;});
  if(!dialog.open)dialog.showModal();
}
export function setReturnFocus(dialog,trigger){triggers.set(dialog,trigger);}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text);notify('Copied. Your message is ready to review.');return true; }
  catch {
    const field=document.createElement('textarea');field.value=text;field.setAttribute('readonly','');field.style.position='fixed';field.style.opacity='0';
    const parent=$('dialog[open]')||document.body;parent.append(field);field.select();
    let copied=false;try{copied=document.execCommand('copy');}catch{}field.remove();
    notify(copied?'Copied. Your message is ready to review.':'Copy is unavailable here. Select the preview text to copy it.');return copied;
  }
}
export function initDialogs() {
  $$('[data-close-dialog]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
  $$('dialog').forEach(dialog=>{
    dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const b=dialog.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)dialog.close();});
    dialog.addEventListener('close',()=>{
      const trigger=triggers.get(dialog),remaining=$('dialog[open]'),active=document.activeElement;
      // A queued close event must respect focus already moved to the next control.
      const restore=active===document.body||active===dialog||dialog.contains(active)||active===trigger;
      if(restore&&trigger?.isConnected&&(!remaining||remaining.contains(trigger)))trigger.focus({preventScroll:true});
    });
  });
}
export function initMotion() {
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  if(!('IntersectionObserver'in window)||reduced.matches)return;
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.08});
  $$('[data-reveal]').forEach(node=>{node.classList.add('motion-ready');observer.observe(node);});
  reduced.addEventListener('change',event=>{if(event.matches){observer.disconnect();$$('.motion-ready').forEach(node=>node.classList.add('is-visible'));}});
}
