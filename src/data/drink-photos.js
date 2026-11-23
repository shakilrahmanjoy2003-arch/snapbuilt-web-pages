import pepsiCan from '../assets/pepsi-355ml-product.webp.asset.json';

// Only approved exact-size product photos. Never substitute another package.
export const drinkPhotos = {
  pepsi: {
    url: pepsiCan.url,
    size: '355 mL Can',
    source: 'https://commons.wikimedia.org/wiki/File:Pepsi_355_ml,_Canada_(obverse),_2026-03-05.jpg',
    credit: 'Photo: Chris Woodrich / Wikimedia Commons, CC BY-SA 4.0; resized and converted to WebP',
    license: 'https://creativecommons.org/licenses/by-sa/4.0/',
  },
};

export function getDrinkPhoto(id, size) {
  const photo = drinkPhotos[id];
  return photo?.size === size ? photo : null;
}
