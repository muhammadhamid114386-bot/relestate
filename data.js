export const WHATSAPP_NUMBER = '923314115172';

export const homes = [
  {
    id: 'modern-retreat',
    title: 'The modern retreat.',
    category: 'modern',
    tag: 'CONTEMPORARY LIVING',
    summary: 'Clean lines. Open skies. A little room to exhale.',
    description: 'A quieter kind of statement: generous glazing, considered proportions, and a seamless connection to the outdoors. If this is your kind of home, share the details you love and ask us about current options.',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80',
    alt: 'Contemporary two-storey home framed by a landscaped garden; stock design inspiration.'
  },
  {
    id: 'room-to-grow',
    title: 'Room to grow.',
    category: 'family',
    tag: 'ROOM FOR EVERYDAY LIFE',
    summary: 'A garden outside. A life unfolding inside.',
    description: 'Open spaces, natural light, and room for the moments that make a home. This architectural reference is a starting point for a conversation about the space your family needs.',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80',
    alt: 'A contemporary family residence with generous outdoor space; stock design inspiration.'
  },
  {
    id: 'quieter-pace',
    title: 'A quieter pace.',
    category: 'modern',
    tag: 'NATURALLY CONSIDERED',
    summary: 'Natural light. Warm textures. Your own kind of calm.',
    description: 'A light-filled interior with understated materials and a feeling of ease. Tell us which details catch your eye, and we can discuss current properties with a similar character.',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=400&q=80',
    alt: 'An airy living room with natural textures and warm light; stock interior inspiration.'
  }
];

export const plans = {
  buy: {
    label: 'A HOME THAT FITS YOUR LIFE',
    title: 'Start with what matters to you.',
    description: "A preferred neighbourhood. Room for the family. A budget that feels right. Let's turn those priorities into a useful brief.",
    steps: ['Share your requirements', 'Discuss current options', 'Request a private viewing']
  },
  sell: {
    label: 'A CONSIDERED NEXT CHAPTER',
    title: 'Tell us about your property.',
    description: 'Every home has its own story. Share the location, size, and the details that make yours distinctive. We can discuss the next step together.',
    steps: ['Introduce your property', 'Discuss your expectations', 'Agree a way forward']
  },
  overseas: {
    label: 'A CONNECTION, WHEREVER YOU ARE',
    title: 'Begin the conversation from abroad.',
    description: "Being overseas doesn't have to delay the first conversation. Share your time zone and priorities, then ask which remote viewing arrangements are available.",
    steps: ['Tell us where you are', 'Share your property brief', 'Discuss viewing arrangements']
  }
};

export function filterHomes(items, filter, savedIds = []) {
  if (filter === 'saved') return items.filter(home => savedIds.includes(home.id));
  if (filter === 'modern' || filter === 'family') return items.filter(home => home.category === filter);
  return [...items];
}

const intentLabels = {
  buy: 'Buy a home',
  sell: 'Sell my property',
  overseas: 'Enquire from overseas',
  explore: 'Explore my options'
};

export function createEnquiryMessage(details) {
  const clean = (value, fallback = '', maxLength = 1200) => String(value || '').trim().slice(0, maxLength) || fallback;
  const name = clean(details.name, '', 80);
  if (!name) throw new Error('Please enter your name.');
  const intent = Object.hasOwn(intentLabels, details.intent) ? details.intent : 'explore';
  const lines = [
    'Hello Real Net Properties!',
    '',
    "I'm " + name + ". I'd like to discuss my next move.",
    '',
    'Looking to: ' + intentLabels[intent],
    'Preferred area: ' + clean(details.area, 'Open to suggestions', 120),
    (intent === 'sell' ? 'Expected price: ' : 'Budget: ') + clean(details.budget, "Let's discuss", 120),
    'Property size: ' + clean(details.size, 'Flexible', 60),
    'Bedrooms: ' + clean(details.bedrooms, 'Flexible', 30)
  ];
  if (clean(details.phone)) lines.push('Contact phone: ' + clean(details.phone, '', 40));
  if (clean(details.notes)) lines.push('', 'Additional details: ' + clean(details.notes));
  lines.push('', intent === 'sell' ? 'Please let me know a suitable next step. Thank you!' : 'Please share suitable current options and the next steps. Thank you!');
  return lines.join('\n');
}

export function createWhatsAppUrl(message) {
  return 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(message);
}
