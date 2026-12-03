import { imageUrl, media } from './media.js';

export const locations=['Bahria Town Phase 8','Overseas Block','Safari Valley'];
export const budgets=[['under-2','Under PKR 2 crore',0,20000000],['2-3','PKR 2–3 crore',20000000,30000000],['3-5','PKR 3–5 crore',30000000,50000000],['5-8','PKR 5–8 crore',50000000,80000000],['8-plus','PKR 8 crore and above',80000000,Infinity]];
export const featureOptions=['Furnished','Garden','Corner property','Terrace','Double-height living','Modern kitchen','Parking'];
const records=[
  ['courtyard-residence','The Courtyard Residence','Bahria Town Phase 8',5,'Marla',3,4,23500000,'family','courtyard',['Garden','Modern kitchen','Parking'],false,'Open living spaces, a planted courtyard and room for everyday family life.'],
  ['urban-retreat','The Urban Retreat','Safari Valley',7,'Marla',4,5,32500000,'designer','urban',['Furnished','Terrace','Modern kitchen','Parking'],true,'A contemporary residential concept with clean lines and a considered interior palette.'],
  ['amber-house','The Amber House','Overseas Block',10,'Marla',5,6,48500000,'designer','amber',['Garden','Terrace','Double-height living','Modern kitchen','Parking'],false,'A contemporary architectural concept combining open living spaces, warm materials and distinctive residential design.'],
  ['oak-residence','The Oak Residence','Bahria Town Phase 8',10,'Marla',5,6,56500000,'family','oak',['Furnished','Garden','Terrace','Modern kitchen','Parking'],true,'A warm, material-led concept with generous family spaces and a connection to the garden.'],
  ['horizon-villa','The Horizon Villa','Bahria Town Phase 8',1,'Kanal',6,7,87500000,'villa','horizon',['Garden','Terrace','Double-height living','Modern kitchen','Parking'],false,'An expansive villa concept imagined around light, open space and unhurried outdoor living.'],
  ['corner-house','The Corner House','Bahria Town Phase 8',6,'Marla',4,5,29500000,'family','terrace',['Corner property','Terrace','Modern kitchen','Parking'],false,'A compact family-home concept with practical living spaces and a thoughtful interior.']
];
export const properties=records.map(([id,title,location,areaValue,areaUnit,bedrooms,bathrooms,pricePKR,propertyType,imageKey,features,furnished,description])=>({
  id,slug:id,title,description,location,locationSlug:location.toLowerCase().replaceAll(' ','-'),propertyType,areaValue,areaUnit,bedrooms,bathrooms,pricePKR,features,furnished,
  imageKey,images:[imageKey,'living','kitchen'],image:imageUrl(imageKey),alt:media[imageKey].alt,featured:id==='amber-house',isDemo:true,isVerified:false,availability:'illustrative',
  sourceUrl:media[imageKey].id?'https://images.unsplash.com/'+media[imageKey].id:null,assetPermissionStatus:media[imageKey].kind==='Unsplash stock'?'Unsplash free stock licence':'User-supplied concept asset',lastVerifiedAt:null
}));
export const propertyTypes={family:'Family residence',designer:'Designer house',furnished:'Furnished residence',villa:'Luxury villa'};
export const getProperty=id=>properties.find(property=>property.id===id || property.slug===id);
export const propertySize=property=>property.areaValue+' '+property.areaUnit;
export const formatPrice=value=>Number(value)>=10000000?'PKR '+(Number(value)/10000000).toLocaleString('en-PK',{maximumFractionDigits:2})+' Crore':'PKR '+(Number(value)/100000).toLocaleString('en-PK',{maximumFractionDigits:2})+' Lakh';
export function budgetKey(value='') {
  if(budgets.some(([id])=>id===value))return value;
  const text=value.toLowerCase().replaceAll('–','-');
  if(text.includes('under')&&text.includes('2'))return 'under-2';
  for(const id of ['2-3','3-5','5-8'])if(text.includes(id))return id;
  return text.includes('8')&&text.includes('above')?'8-plus':'';
}
export function filterProperties(items,criteria={},saved=[]) {
  const budget=budgets.find(([id])=>id===budgetKey(criteria.budget));
  const location=locations.includes(criteria.location)?criteria.location:'';
  const size=/^\d+ (Marla|Kanal)$/.test(criteria.size||'')?criteria.size:'';
  const bedrooms=parseInt(criteria.bedrooms,10)||0;
  const features=Array.isArray(criteria.features)?criteria.features:[];
  const filtered=items.filter(property=>(!location||property.location===location)&&(!size||propertySize(property)===size)&&(!bedrooms||property.bedrooms>=bedrooms)&&
    (!budget||(property.pricePKR>=budget[2]&&property.pricePKR<budget[3]))&&(!criteria.type||criteria.type==='all'||criteria.type==='not-sure'||(criteria.type==='furnished'?property.furnished:criteria.type==='modern'?['designer','villa'].includes(property.propertyType):property.propertyType===criteria.type))&&
    (!criteria.saved||saved.includes(property.id))&&features.every(feature=>property.features.includes(feature)));
  return filtered.sort(criteria.sort==='price-low'?(a,b)=>a.pricePKR-b.pricePKR:criteria.sort==='price-high'?(a,b)=>b.pricePKR-a.pricePKR:(a,b)=>Number(b.featured)-Number(a.featured));
}
export function readCriteria(search) {
  const params=new URLSearchParams(search);
  return normalizeCriteria({location:params.get('location')||'',type:params.get('type')||'',budget:params.get('budget')||'',size:params.get('size')||'',bedrooms:params.get('bedrooms')||'',features:(params.get('features')||'').split(','),saved:params.get('saved')==='1',sort:params.get('sort')||'featured'});
}
function normalizeCriteria(criteria) {
  return {location:locations.includes(criteria.location)?criteria.location:'',type:Object.hasOwn(propertyTypes,criteria.type)||criteria.type==='modern'?criteria.type:'',budget:budgetKey(criteria.budget||''),size:/^\d+ (Marla|Kanal)$/.test(criteria.size||'')?criteria.size:'',bedrooms:/^[3-6]\+?$/.test(String(criteria.bedrooms||''))?String(criteria.bedrooms):'',features:[...new Set((criteria.features||[]).filter(value=>featureOptions.includes(value)))],saved:Boolean(criteria.saved),sort:['featured','price-low','price-high'].includes(criteria.sort)?criteria.sort:'featured'};
}
export function collectionUrl(criteria={}) {
  criteria=normalizeCriteria(criteria);
  const params=new URLSearchParams();
  for(const key of ['location','type','budget','size','bedrooms','sort'])if(criteria[key]&&!(key==='sort'&&criteria[key]==='featured'))params.set(key,criteria[key]);
  if(criteria.features?.length)params.set('features',criteria.features.join(','));
  if(criteria.saved)params.set('saved','1');
  return './properties.html'+(params.size?'?'+params:'');
}
export function matchMessage(values) {
  const budget=budgets.find(([id])=>id===values.budget)?.[1]||'Prefer to discuss';
  return ["Hello Real Net Properties,",'',"I'm exploring a property with the following preferences:",'',
    'Property type: '+(propertyTypes[values.type]||'Not sure yet'),'Location: '+(values.location||'Flexible location'),'Budget: '+budget,'Size: '+(values.size||'Flexible'),
    'Bedrooms: '+(values.bedrooms||'Flexible'),'Additional preferences: '+(values.features?.join(', ')||'Open to suggestions'),'',
    'I have explored the illustrative website collection. Please share suitable current property options and confirm actual details.','Thank you.'].join('\n');
}
