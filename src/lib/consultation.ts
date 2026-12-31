export const contactPhone = '+91 90365 44997';
export const contactEmail = 'celestialcode1111@gmail.com';

const whatsappNumber = contactPhone.replace(/\D/g, '');
export const contactPhoneLink = `tel:+${whatsappNumber}`;

export function whatsappLink(message: string) {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const privateSessionLink = whatsappLink('Hi, I’d like to ask about a private astrology session.');
export const privateLifeReadingLink = whatsappLink('Hi, I’d like to ask about a private Life Reading session.');
