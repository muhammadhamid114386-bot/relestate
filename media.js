export const media = {
  courtyard: { id:'photo-1600585154340-be6161a56a0c', alt:'Contemporary white residence opening onto a planted garden.', caption:'A connection to the outdoors', kind:'Unsplash stock' },
  urban: { id:'photo-1600596542815-ffad4c1539a9', alt:'Modern residence with generous glazing and landscaped outdoor space.', caption:'Architecture with a quieter confidence', kind:'Unsplash stock' },
  living: { id:'photo-1600210492486-724fe5c67fb0', alt:'Light-filled living space with natural textures and contemporary furniture.', caption:'01 / Room to live', kind:'Unsplash stock' },
  kitchen: { id:'photo-1600607687920-4e2a09cf159d', alt:'Contemporary interior with a restrained palette and crafted surfaces.', caption:'02 / Everyday rituals', kind:'Unsplash stock' },
  detail: { id:'photo-1600566753086-00f18fb6b3ea', alt:'Residential interior with warm materials and considered architectural detailing.', caption:'03 / Material matters', kind:'Unsplash stock' },
  oak: { id:'photo-1600047509807-ba8f99d2cdde', alt:'Modern residential architecture framed by greenery.', caption:'A natural sense of arrival', kind:'Unsplash stock' },
  horizon: { id:'photo-1613977257363-707ba9348227', alt:'Contemporary villa with an open outdoor setting.', caption:'Space for a different pace', kind:'Unsplash stock' },
  terrace: { id:'photo-1600607687939-ce8a6c25118c', alt:'Welcoming contemporary interior with natural daylight.', caption:'A feeling worth coming home to', kind:'Unsplash stock' },
  amber: { local:'./assets/images/featured-amber-house.jpg', alt:'Supplied architectural illustration of the fictional Amber House concept.', caption:'The Amber House / Architectural illustration', kind:'Supplied concept illustration' }
};

export function imageUrl(key, width=960) {
  const asset=media[key];
  return asset.local || 'https://images.unsplash.com/' + asset.id + '?auto=format&fit=crop&w=' + width + '&q=80';
}

export const galleryKeys=['living','kitchen','detail','courtyard','terrace'];
