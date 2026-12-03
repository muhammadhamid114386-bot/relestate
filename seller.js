import { $,$$,openDialog,copyText } from './ui.js';
export function initSeller() {
  const dialog=$('#seller-dialog'),form=$('#seller-form');
  $$('[data-seller]').forEach(button=>button.addEventListener('click',()=>{form.hidden=false;$('#seller-preview').hidden=true;openDialog(dialog);}));
  form.addEventListener('submit',event=>{
    event.preventDefault();if(!form.reportValidity())return;const values=Object.fromEntries(new FormData(form));
    $('#seller-message').textContent=['Hello Real Net Properties,','','I would like to discuss presenting my property.','','Location: '+values.location,'Property type: '+values.type,'Size: '+values.size,'Expected asking price: '+values.price.trim(),values.notes.trim()?'Additional information: '+values.notes.trim():'','','Please let me know a suitable next step. This is an enquiry, not a submitted listing.'].filter((value,i,array)=>value||array[i-1]).join('\n');
    form.hidden=true;$('#seller-preview').hidden=false;$('#seller-copy').focus();
  });
  $('#seller-copy').addEventListener('click',()=>copyText($('#seller-message').textContent));
  $('#seller-edit').addEventListener('click',()=>{$('#seller-preview').hidden=true;form.hidden=false;form.elements.location.focus();});
}
