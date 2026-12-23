export type PartyCard = { gstin: string; place: string; terms: string };

export const partyBook: Record<string, PartyCard> = {
  "Surat Textile Hub": { gstin: "24AABCS9012G1Z8", place: "Gujarat", terms: "30 days" },
  "Kolkata Wholesale Co.": { gstin: "19AABCK5566M1Z7", place: "West Bengal", terms: "45 days" },
  "Goa Linen Co.": { gstin: "30AABCG5656S1Z1", place: "Goa", terms: "30 days" },
  "Lohar Mills": { gstin: "27AABCL4455P1Z9", place: "Maharashtra", terms: "15 days" },
  "Mehta Garments": { gstin: "27AABCM1234E1Z5", place: "Maharashtra", terms: "30 days" },
  "Delhi Styles": { gstin: "07AABCD3456H1Z1", place: "Delhi", terms: "30 days" },
  "Chennai Silks": { gstin: "33AABCC3344L1Z9", place: "Tamil Nadu", terms: "45 days" },
  "Lifestyle Loom": { gstin: "27AABCL9090U1Z3", place: "Maharashtra", terms: "15 days" },
  "Jaipur Bazaar": { gstin: "08AABCJ1122K1Z3", place: "Rajasthan", terms: "30 days" },
  "Ahmedabad Apparel": { gstin: "24AABCA9900P1Z2", place: "Gujarat", terms: "30 days" },
  "Kalbadevi Kirana": { gstin: "27AABCK5678F1Z2", place: "Maharashtra", terms: "Immediate" },
};
