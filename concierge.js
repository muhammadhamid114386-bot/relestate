import { properties,propertyTypes,locations,budgets,featureOptions,filterProperties,matchMessage,formatPrice } from './properties.js';
import { e,arrow } from './property-card.js';
import { $,copyText } from './ui.js';
const steps=[
  ['type','What kind of home are you looking for?',[...Object.entries(propertyTypes),['not-sure','Not sure yet']]],
  ['location','Where would you like to look?',[...locations.map(value=>[value,value]),['','Flexible location']]],
  ['budget','What budget feels right?',[...budgets.map(([key,label])=>[key,label]),['','Prefer to discuss']]],
  ['size','How much room do you need?',[...['5 Marla','6 Marla','7 Marla','10 Marla','1 Kanal'].map(value=>[value,value]),['','Flexible']]],
  ['bedrooms','How many bedrooms?',[...['3+','4+','5+','6+'].map(value=>[value,value+' bedrooms']),['','Flexible']]],
  ['features','The details that matter to you.',featureOptions.map(value=>[value,value])]
];
export function initConcierge({openEnquiry}) {
  const form=$('#concierge-form');if(!form)return;
  let index=0,values={type:'',location:'',budget:'',size:'',bedrooms:'',features:[]};
  const panel=$('#wizard-step');
  function render(focus=true) {
    $('#wizard-step-count').textContent=String(index+1).padStart(2,'0')+' / 08';
    $('#wizard-progress-fill').style.width=((index+1)/8*100)+'%';$('.wizard-progress').setAttribute('aria-valuenow',String(index+1));
    $('#wizard-back').disabled=index===0;$('#wizard-next').textContent=index===6?'Prepare enquiry':index===7?'Start again':'Continue';
    $('#wizard-error').textContent='';
    if(index<6){
      const [name,question,options]=steps[index],multiple=name==='features';
      panel.innerHTML=`<h3 id="wizard-question" tabindex="-1">${question}</h3><p class="wizard-help">${multiple?'Choose any that matter to you, or continue without selecting.':'Choose one option. You can change it at any time.'}</p><fieldset class="wizard-options" aria-labelledby="wizard-question">${options.map(([value,label])=>`<label class="wizard-option"><input type="${multiple?'checkbox':'radio'}" name="${name}" value="${e(value)}" ${multiple?values.features.includes(value)?'checked':'':values[name]===value&&(value!==''||index>0)?'checked':''} ${multiple?'':'required'}><span>${e(label)}</span></label>`).join('')}</fieldset>`;
    }else if(index===6){
      const matches=filterProperties(properties,values);
      panel.innerHTML=`<h3 id="wizard-question" tabindex="-1">${matches.length?'A few possibilities.':'A little room to refine.'}</h3><p class="wizard-help">${matches.length+' illustrative '+(matches.length===1?'home matches':'homes match')+' your selections. These are fictional concepts, not current inventory.'}</p><dl class="wizard-summary">${[['Type',propertyTypes[values.type]||'Not sure yet'],['Location',values.location||'Flexible'],['Budget',budgets.find(([key])=>key===values.budget)?.[1]||'Prefer to discuss'],['Size',values.size||'Flexible'],['Bedrooms',values.bedrooms||'Flexible'],['Preferences',values.features.join(', ')||'Flexible']].map(([label,value])=>`<div><dt>${label}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>${matches.length?`<div class="wizard-result-list">${matches.slice(0,3).map(property=>`<a class="wizard-result" href="./properties.html?property=${property.id}" data-property="${property.id}"><div><strong>${property.title}</strong><span>Demo concept · ${formatPrice(property.pricePKR)}</span></div>${arrow}</a>`).join('')}</div>`:'<p class="wizard-help">No exact matches in this demonstration collection. Go back to revise a preference, or prepare a brief for the specialist.</p>'}`;
    }else{
      panel.innerHTML='<h3 id="wizard-question" tabindex="-1">Your preferences, in your words.</h3><p class="wizard-help">Review your message. Nothing has been sent.</p><pre class="wizard-message" id="wizard-message" tabindex="0"></pre><div class="wizard-final-actions"><button type="button" class="hero-button hero-button-emerald" id="wizard-copy">Copy my brief</button><button type="button" class="editorial-link" id="wizard-enquire">Prepare contact enquiry '+arrow+'</button></div>';
      $('#wizard-message').textContent=matchMessage(values);
      $('#wizard-copy').addEventListener('click',()=>copyText(matchMessage(values)));
      $('#wizard-enquire').addEventListener('click',()=>openEnquiry('buy',matchMessage(values),{area:values.location,size:values.size,bedrooms:values.bedrooms,budget:budgets.find(([id])=>id===values.budget)?.[1]}));
    }
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)panel.animate([{opacity:.4,transform:'translateX(9px)'},{opacity:1,transform:'translateX(0)'}],{duration:240,easing:'cubic-bezier(.22,1,.36,1)'});
    if(focus)$('#wizard-question').focus({preventScroll:true});
  }
  function readStep() {
    if(index>=6)return true;
    if(!form.reportValidity())return false;
    const name=steps[index][0],data=new FormData(form);
    values[name]=name==='features'?data.getAll(name):data.get(name)||'';
    return true;
  }
  form.addEventListener('submit',event=>{event.preventDefault();if(!readStep())return;if(index===7){index=0;values={type:'',location:'',budget:'',size:'',bedrooms:'',features:[]};}else index++;render();});
  $('#wizard-back').addEventListener('click',()=>{if(index<6){const name=steps[index][0],data=new FormData(form);values[name]=name==='features'?data.getAll(name):(data.has(name)?data.get(name):values[name]);}index=Math.max(0,index-1);render();});
  render(false);
}
