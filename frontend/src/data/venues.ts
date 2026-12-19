export interface VenueInfo {
  nameEn: string;
  addressEn: string;
  nameHi: string;
  addressHi: string;
  mapLink: string;
  embedUrl: string;
}

export const VENUES: Record<'weddingBlr' | 'haldiBride' | 'haldiGroom' | 'receptionRewa', VenueInfo> = {
  // 9th Feb (Sangeet & Bengaluru Reception) & 10th Feb (Shubh Vivah)
  weddingBlr: {
    nameEn: 'Brindavan Bliss (Wedding Venue)',
    addressEn: 'Bengaluru, Karnataka',
    nameHi: 'वृंदावन ब्लिस (वेडिंग वेन्यू)',
    addressHi: 'बेंगलुरु, कर्नाटक',
    mapLink: 'https://maps.app.goo.gl/czVc5EZXKER7Crsb9',
    embedUrl:
      'https://maps.google.com/maps?q=12.7831367,77.5230871+(Brindavan+Bliss+Wedding+Venue)&z=16&output=embed'
  },

  // Girl Side Haldi (6th Feb · 11:00 AM Onwards)
  haldiBride: {
    nameEn: 'VR Classics',
    addressEn: '7th Main Rd, Sarvabhouma Nagar, Padmanabhanagar, Bengaluru 560061',
    nameHi: 'वीआर क्लासिक्स',
    addressHi: 'पद्मनाभनगर, बेंगलुरु, कर्नाटक 560061',
    mapLink: 'https://maps.app.goo.gl/AfMwhFLUSMbH4DSdA',
    embedUrl:
      'https://maps.google.com/maps?q=12.9143331,77.5475469+(VR+Classics,+Padmanabhanagar,+Bengaluru)&z=16&output=embed'
  },

  // Boy Side Haldi (6th Feb · 11:00 AM Onwards)
  haldiGroom: {
    nameEn: 'ShreeJi Vrindavan',
    addressEn: 'Rewa, Madhya Pradesh',
    nameHi: 'श्रीजी वृंदावन',
    addressHi: 'रीवा, मध्य प्रदेश',
    mapLink: 'https://maps.app.goo.gl/xSQUihatZDdTLtkq6',
    embedUrl:
      'https://maps.google.com/maps?q=24.558814,81.3305259+(ShreeJi+Vrindavan,+Rewa)&z=16&output=embed'
  },

  // Boy Side Reception (Rewa Reception-Only Invite)
  receptionRewa: {
    nameEn: 'Hotel Samdariya Gold',
    addressEn: 'Rewa, Madhya Pradesh',
    nameHi: 'होटल समदड़िया गोल्ड',
    addressHi: 'रीवा, मध्य प्रदेश',
    mapLink: 'https://maps.app.goo.gl/WojhqzANihoLpGvh6',
    embedUrl:
      'https://maps.google.com/maps?q=24.5419638,81.3000168+(Hotel+Samdariya+Gold,+Rewa)&z=16&output=embed'
  }
};
