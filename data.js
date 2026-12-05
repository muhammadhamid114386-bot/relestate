export const demoProfile = Object.freeze({
  brand: 'Demo Net',
  company: 'Demo Net Properties & Builders',
  specialist: 'Ayaan Noor',
  role: 'Demo Property Specialist',
  phone: '+1 (202) 555-0147',
  email: 'hello@example.com',
  office: 'Suite 00, Example House, Sample Avenue, Demo City.',
  designer: 'Demo Studio'
});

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
    'Demo enquiry preview — ' + demoProfile.company,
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
  lines.push('', 'Demo only. This message stays in your browser; no enquiry is sent.');
  return lines.join('\n');
}
