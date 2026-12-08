export const phone = '+91 8122421365';
export const tel = 'tel:+918122421365';
export const email = 'booking@tamiltourplanner.in';

export const waLink = (text: string) => `https://wa.me/918122421365?text=${encodeURIComponent(text)}`;

export const whatsapp = (tour?: string) =>
  waLink(
    (tour ? `Hi, I would like to enquire about: ${tour}.` : 'Hi, I would like to plan a private tour.') +
      '\nTravel dates: \nPeople Count: \nDeparture city: ',
  );

// One list for the departure-city filter and the pickup-city field.
export const cities = ['Chennai', 'Delhi'];
