// Demo-only data. Photos are remote Unsplash URLs so the prototype looks real
// without bundling assets; swap for the production CDN before shipping.
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=70`

export const destinationPhotos: Record<string, string> = {
  singapura: photo('1525625293386-3f8f99389edd'),
  bintan: photo('1507525428034-b723cf961d3e'),
  karimun: photo('1505228395891-9a51e7e86bf6'),
  batam: photo('1559827260-dc66d52bef19'),
}

export const galleryPhotos = [
  photo('1544551763-46a013bb70d5'),
  photo('1540541338287-41700207dee6'),
  photo('1582719508461-905c673771fd'),
  photo('1571896349842-33c89424de2d'),
  photo('1611892440504-42a792e24d32'),
]
