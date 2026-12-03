import { $,$$,openDialog } from './ui.js';
import { getProperty } from './properties.js';
export function initViewing({openEnquiry,closeMenu}) {
  let trigger,details;
  const form=$('#viewing-form'),dialog=$('#viewing-dialog'),date=$('#viewing-date'),now=new Date();
  date.min=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
  function openViewing(origin=document.activeElement,defaults={}) {
    trigger=origin?.closest?.('#mobile-nav')?$('#menu-toggle'):origin;closeMenu();
    form.reset();const property=getProperty(defaults.property);
    form.elements.location.value=property?.location||$('#hero-location')?.value||'Bahria Town Phase 8';
    form.elements.property.value=property?.id||'';
    if(defaults.mode==='virtual')form.elements.mode.value='Ask about a virtual viewing';
    form.hidden=false;$('#viewing-preview').hidden=true;openDialog(dialog,trigger);
  }
  $$('[data-viewing]').forEach(button=>button.addEventListener('click',()=>openViewing(button,{property:button.dataset.viewing,mode:button.dataset.viewingMode})));
  form.addEventListener('submit',event=>{
    event.preventDefault();if(!form.reportValidity())return;
    details=Object.fromEntries(new FormData(form));const property=getProperty(details.property);
    const message=['I would like to request a property viewing.',property?'Reference concept: '+property.title+' (fictional demonstration)':'','Preferred area: '+details.location,'Viewing type: '+details.mode,'Preferred date: '+(details.date||'Flexible'),'Preferred time: '+details.time,details.message.trim()?'Additional details: '+details.message.trim():'','','Please confirm current availability and suitable arrangements.'].filter((line,i,array)=>line||array[i-1]).join('\n');
    $('#viewing-message').textContent=message;form.hidden=true;$('#viewing-preview').hidden=false;$('#viewing-enquire').focus();
  });
  $('#viewing-edit').addEventListener('click',()=>{$('#viewing-preview').hidden=true;form.hidden=false;form.elements.property.focus();});
  $('#viewing-enquire').addEventListener('click',()=>{const message=$('#viewing-message').textContent;dialog.close();openEnquiry('buy',message,{area:details.location,returnFocus:trigger});});
  return openViewing;
}
