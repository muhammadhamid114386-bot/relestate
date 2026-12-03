import { galleryKeys,media,imageUrl } from './media.js';
import { $,$$,openDialog } from './ui.js';
export function initGallery() {
  let keys=galleryKeys,index=0;
  const dialog=$('#gallery-dialog');
  function render(){const key=keys[index];$('#gallery-kind').textContent=media[key].kind+' / Reference';$('#gallery-image').src=imageUrl(key,1600);$('#gallery-image').alt=media[key].alt;$('#gallery-title').textContent=media[key].caption;$('#gallery-count').textContent=String(index+1).padStart(2,'0')+' / '+String(keys.length).padStart(2,'0')+' · '+media[key].kind;}
  function openGallery(key='living',items=galleryKeys){keys=[...new Set(items.includes(key)?items:[key,...items])];index=keys.indexOf(key);if(index<0)index=0;render();openDialog(dialog);}
  const move=direction=>{index=(index+direction+keys.length)%keys.length;render();};
  $('#gallery-previous').addEventListener('click',()=>move(-1));$('#gallery-next').addEventListener('click',()=>move(1));
  dialog.addEventListener('keydown',event=>{if(event.key==='ArrowLeft'||event.key==='ArrowRight'){event.preventDefault();move(event.key==='ArrowRight'?1:-1);}});
  $$('[data-gallery]').forEach(button=>button.addEventListener('click',()=>openGallery(button.dataset.gallery)));
  return openGallery;
}
