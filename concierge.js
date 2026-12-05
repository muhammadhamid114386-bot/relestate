import { properties,propertyTypes,locations,budgets,featureOptions,filterProperties,matchMessage,formatPrice,propertySize } from './properties.js';
import { e,photo } from './property-card.js';
import { $,copyText } from './ui.js';

const stepLabels = ['Home Type','Location','Budget','Size','Lifestyle','Details','Review','Match'];
const drawings = {family:'family-residence',designer:'designer-house',furnished:'furnished-residence',villa:'luxury-villa','not-sure':'not-sure-yet'};
const arrow = '<svg class="concierge-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>';
const steps = [
  ['type','What kind of home are you looking for?',[...Object.entries(propertyTypes),['not-sure','Not sure yet']]],
  ['location','Where would you like to look?',[...locations.map(value=>[value,value]),['','Flexible location']]],
  ['budget','What budget feels right?',[...budgets.map(([key,label])=>[key,label]),['','Prefer to discuss']]],
  ['size','How much room do you need?',[...['5 Marla','6 Marla','7 Marla','10 Marla','1 Kanal'].map(value=>[value,value]),['','Flexible']]],
  ['features','What makes a home feel like you?',featureOptions.map(value=>[value,value])]
];
const initialValues = () => ({type:'',location:'',budget:'',size:'',bedrooms:'',features:[],notes:'',viewing:''});
const disclosure = '<p class="concierge-disclosure">Property matches are based on illustrative listings in this website concept. Current availability requires confirmation.</p>';

function optionArt(name,value) {
  if(name==='type')return `<img class="concierge-option-art" src="./assets/images/concierge/${drawings[value]}.svg" width="104" height="64" alt="">`;
  const paths = name==='location'?'<path d="M40 53S21 36 21 23a19 19 0 1 1 38 0C59 36 40 53 40 53Z"/><circle cx="40" cy="23" r="7"/><path d="m19 44-9 10h60l-9-10"/>':name==='budget'?'<path d="M12 20h56v34H12zM12 20l46-9v9M53 31h15v13H53z"/><circle cx="59" cy="37.5" r="1.5"/><path d="M21 43h18M21 48h11"/>':name==='size'?'<path d="M17 49V24L40 8l23 16v25zM10 56h60M24 56l-4-4m4 4-4 4M56 56l4-4m-4 4 4 4M29 49V31h22v18M29 37h22M40 31v18"/>':'<path d="m14 32 17 17 35-35"/>';
  return `<svg class="concierge-option-art concierge-small-art" viewBox="0 0 80 64" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

function initEntrance() {
  const shell=$('[data-concierge-reveal]');
  if(!shell||!('IntersectionObserver'in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){shell.classList.add('concierge-entered');observer.disconnect();}
  },{threshold:.12});
  observer.observe(shell);
}

export function initConcierge({openEnquiry}) {
  const form=$('#concierge-form');if(!form)return;
  const panel=$('#wizard-step'),rail=$('#wizard-steps'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let index=0,furthest=0,values=initialValues();

  function brief() {
    const additions=[values.viewing?'Preferred viewing: '+values.viewing:'',values.notes?'Additional notes: '+values.notes:''].filter(Boolean);
    return matchMessage(values).replace('Thank you.',(additions.length?additions.join('\n')+'\n\n':'')+'Thank you.');
  }

  function saveStep(validate=false) {
    if(index>=6)return true;
    if(validate&&!form.checkValidity()){
      $('#wizard-error').textContent='Please choose an option to continue.';
      panel.querySelector('input:invalid,select:invalid,textarea:invalid')?.focus({preventScroll:true});
      return false;
    }
    const data=new FormData(form);
    if(index===5){values.bedrooms=data.get('bedrooms')||'';values.notes=(data.get('notes')||'').trim();values.viewing=data.get('viewing')||'';}
    else {
      const name=steps[index][0];
      if(name==='features')values.features=data.getAll(name);
      else if(data.has(name))values[name]=data.get(name);
    }
    return true;
  }

  function render(focus=true,direction=1) {
    panel.querySelector('.concierge-step-exit')?.remove();
    const previous=focus&&!reduced.matches?panel.cloneNode(true):null;
    const count=String(index+1).padStart(2,'0')+' / 08';
    $('#wizard-step-count').textContent=count;
    $('#wizard-progress-fill').style.width=((index+1)/stepLabels.length*100)+'%';
    const progress=$('.wizard-progress');
    progress.setAttribute('aria-valuenow',String(index+1));
    progress.setAttribute('aria-valuetext',`Step ${index+1} of 8: ${stepLabels[index]}`);
    $('#wizard-mobile-step').innerHTML=`${stepLabels[index]} <span>Step ${index+1} of 8</span>`;
    rail.innerHTML=stepLabels.map((label,number)=>`<li><button type="button" class="concierge-step${number===index?' is-active':''}${number<furthest&&number!==index?' is-complete':''}" data-step="${number}" ${number>furthest?'disabled':''} ${number===index?'aria-current="step"':''} aria-label="${number<furthest?'Edit':'Step'} ${number+1}: ${label}"><span class="concierge-step-number" aria-hidden="true">${number<furthest&&number!==index?'✓':String(number+1).padStart(2,'0')}</span><span>${label}</span></button></li>`).join('');
    // Scroll only the rail; scrollIntoView would also move the whole page.
    const active=rail.querySelector('[aria-current]');
    rail.parentElement.scrollTo({left:Math.max(0,active.offsetLeft-rail.offsetLeft-(rail.parentElement.clientWidth-active.offsetWidth)/2),behavior:reduced.matches?'instant':'smooth'});
    $('#wizard-back').disabled=index===0;
    $('#wizard-next').innerHTML=`<span>${index===6?'Find my matches':index===7?'Start again':'Continue'}</span>${arrow}`;
    $('#wizard-error').textContent='';
    panel.dataset.stage=stepLabels[index].toLowerCase().replace(' ','-');

    if(index<5){
      const [name,question,options]=steps[index],multiple=name==='features';
      panel.innerHTML=`<h3 id="wizard-question" tabindex="-1">${question}</h3><p class="wizard-help" id="wizard-help">${multiple?'Choose the details you love, or keep your options open.':'Choose one option. You can change it at any time.'}</p><span class="wizard-question-accent" aria-hidden="true"></span><fieldset class="wizard-options${multiple?' wizard-feature-options':''}" aria-labelledby="wizard-question" aria-describedby="wizard-help">${options.map(([value,label],order)=>`<label class="wizard-option" style="--option-order:${order}"><input type="${multiple?'checkbox':'radio'}" name="${name}" value="${e(value)}" ${multiple?(values.features.includes(value)?'checked':''):(values[name]===value&&(value!==''||index>0)?'checked':'')} ${multiple?'':'required'}><span class="concierge-radio" aria-hidden="true"></span><span class="concierge-option-label">${e(label)}</span>${optionArt(name,value)}</label>`).join('')}</fieldset>`;
    } else if(index===5){
      panel.innerHTML=`<h3 id="wizard-question" tabindex="-1">The finishing touches.</h3><p class="wizard-help">A little more about your next chapter. Everything here is optional.</p><span class="wizard-question-accent" aria-hidden="true"></span><div class="concierge-details"><label><span id="wizard-bedrooms-label">Bedrooms</span><select name="bedrooms" aria-labelledby="wizard-bedrooms-label"><option value="">Flexible</option>${['3+','4+','5+','6+'].map(value=>`<option value="${value}" ${values.bedrooms===value?'selected':''}>${value} bedrooms</option>`).join('')}</select></label><label><span id="wizard-viewing-label">Preferred viewing</span><select name="viewing" aria-labelledby="wizard-viewing-label">${['','In person','Virtual walkthrough'].map(value=>`<option value="${value}" ${values.viewing===value?'selected':''}>${value||'Let’s discuss'}</option>`).join('')}</select></label><label class="concierge-notes"><span id="wizard-notes-label">Anything else?</span> <span>Optional</span><textarea name="notes" aria-labelledby="wizard-notes-label" maxlength="600" rows="3" placeholder="A quiet street, room for a home office…">${e(values.notes)}</textarea></label></div>`;
    } else if(index===6){
      const matches=filterProperties(properties,values);
      const summary=[['Home type',propertyTypes[values.type]||'Not sure yet',0],['Location',values.location||'Flexible location',1],['Budget',budgets.find(([key])=>key===values.budget)?.[1]||'Prefer to discuss',2],['Size',values.size||'Flexible',3],['Lifestyle',values.features.join(', ')||'Open to suggestions',4],['Details',[values.bedrooms?values.bedrooms+' bedrooms':'Flexible bedrooms',values.viewing,values.notes].filter(Boolean).join(' · '),5]];
      panel.innerHTML=`<h3 id="wizard-question" tabindex="-1">A home, on your terms.</h3><p class="wizard-help">Your preferences, together. Make any changes before exploring your matches.</p><span class="wizard-question-accent" aria-hidden="true"></span><dl class="wizard-summary">${summary.map(([label,value,step])=>`<div><dt>${label}</dt><dd>${e(value)}</dd><button type="button" data-edit-step="${step}" aria-label="Edit ${label.toLowerCase()}">Edit</button></div>`).join('')}</dl><p class="concierge-match-count">${matches.length?matches.length+' illustrative '+(matches.length===1?'home matches':'homes match')+' your selections.':'No exact matches in this demonstration collection. Adjust a preference or explore the enquiry preview.'}</p>`;
    } else {
      const matches=filterProperties(properties,values);
      panel.innerHTML=`<h3 id="wizard-question" tabindex="-1">${matches.length?'Meet your possibilities.':'Let’s make room for possibilities.'}</h3><p class="wizard-help">${matches.length?matches.length+' illustrative '+(matches.length===1?'home matches':'homes match')+' your selections.':'No exact matches in this demonstration collection. Edit your preferences or prepare a brief for your specialist.'}</p><span class="wizard-question-accent" aria-hidden="true"></span>${matches.length?`<div class="wizard-result-list">${matches.map(property=>`<a class="wizard-result" href="./properties.html?property=${property.id}" data-property="${property.id}" aria-label="View ${e(property.title)}">${photo(property.imageKey,'concierge-result-image','120px',480)}<div><span class="concierge-demo-label">Demo concept</span><strong>${e(property.title)}</strong><span>${e(property.location)} · ${propertySize(property)}</span><span>Illustrative price · ${formatPrice(property.pricePKR)}</span></div>${arrow}</a>`).join('')}</div>`:'<button type="button" class="concierge-text-button" data-edit-step="0">Adjust my preferences '+arrow+'</button>'}${disclosure}<details class="concierge-brief" open><summary>Preview your property enquiry <span>Nothing has been sent</span></summary><pre class="wizard-message" id="wizard-message" tabindex="0"></pre></details><div class="wizard-final-actions"><button type="button" class="concierge-secondary" id="wizard-copy">Copy my brief</button><button type="button" class="concierge-text-button" id="wizard-enquire">Prepare contact enquiry ${arrow}</button></div>`;
      $('#wizard-message').textContent=brief();
      $('#wizard-copy').addEventListener('click',()=>copyText(brief()));
      $('#wizard-enquire').addEventListener('click',()=>openEnquiry('buy',brief(),{area:values.location,size:values.size,bedrooms:values.bedrooms,budget:budgets.find(([id])=>id===values.budget)?.[1]}));
    }
    const content=document.createElement('div');
    content.className='concierge-step-content';
    while(panel.firstChild)content.append(panel.firstChild);
    panel.append(content);
    if(previous){
      previous.removeAttribute('id');previous.className='concierge-step-exit';
      previous.inert=true;previous.setAttribute('aria-hidden','true');
      previous.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'));
      previous.querySelectorAll('input,select,textarea,button').forEach(node=>{node.disabled=true;node.removeAttribute('name');});
      panel.append(previous);
      previous.animate([{opacity:1,transform:'translateX(0)'},{opacity:0,transform:`translateX(${-direction*16}px)`}],{duration:180,easing:'ease-out'}).finished.then(()=>previous.remove()).catch(()=>previous.remove());
      content.animate([{opacity:0,transform:`translateX(${direction*16}px)`},{opacity:1,transform:'translateX(0)'}],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});
    }
    if(focus)$('#wizard-question').focus({preventScroll:true});
  }

  function goTo(next) {
    saveStep();
    const direction=next<index?-1:1;
    index=next;render(true,direction);
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();if(!saveStep(true))return;
    if(index===7){values=initialValues();index=0;furthest=0;}
    else {index++;furthest=Math.max(furthest,index);}
    render();
  });
  form.addEventListener('change',()=>{$('#wizard-error').textContent='';saveStep();});
  $('#wizard-back').addEventListener('click',()=>goTo(Math.max(0,index-1)));
  rail.addEventListener('click',event=>{
    const button=event.target.closest('[data-step]');
    if(button&&!button.disabled&&Number(button.dataset.step)!==index){
      const next=Number(button.dataset.step);
      if(next>index&&!saveStep(true))return;
      goTo(next);
    }
  });
  panel.addEventListener('click',event=>{const edit=event.target.closest('[data-edit-step]');if(edit)goTo(Number(edit.dataset.editStep));});
  render(false);initEntrance();
}
