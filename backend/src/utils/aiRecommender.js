/**
 * AI Generic Medicine Recommender
 * Returns generic alternatives for brand-name medicines.
 */

const medicineDatabase = {
  paracetamol: [
    { name: "Paracetamol IP 500mg", price: 12, manufacturer: "Cipla", savings: 65 },
    { name: "Calpol Generic 500mg", price: 15, manufacturer: "Sun Pharma", savings: 55 },
    { name: "Febrex Generic 500mg", price: 10, manufacturer: "Alkem Labs", savings: 70 },
  ],
  amoxicillin: [
    { name: "Amoxicillin IP 500mg", price: 45, manufacturer: "Dr. Reddy's", savings: 60 },
    { name: "Amoxycillin Generic 500mg", price: 50, manufacturer: "Lupin", savings: 55 },
    { name: "Mox Generic 500mg", price: 42, manufacturer: "Ranbaxy", savings: 62 },
  ],
  omeprazole: [
    { name: "Omeprazole IP 20mg", price: 25, manufacturer: "Cipla", savings: 70 },
    { name: "Omez Generic 20mg", price: 28, manufacturer: "Dr. Reddy's", savings: 65 },
    { name: "Omepraz 20mg", price: 22, manufacturer: "Sun Pharma", savings: 73 },
  ],
  metformin: [
    { name: "Metformin HCl 500mg", price: 18, manufacturer: "USV", savings: 68 },
    { name: "Glycomet Generic 500mg", price: 20, manufacturer: "Cipla", savings: 65 },
    { name: "Metfor 500mg", price: 15, manufacturer: "Alkem Labs", savings: 72 },
  ],
  atorvastatin: [
    { name: "Atorvastatin IP 10mg", price: 30, manufacturer: "Cipla", savings: 75 },
    { name: "Atorva Generic 10mg", price: 32, manufacturer: "Sun Pharma", savings: 73 },
    { name: "Lipvas Generic 10mg", price: 28, manufacturer: "Cadila", savings: 77 },
  ],
  azithromycin: [
    { name: "Azithromycin IP 500mg", price: 55, manufacturer: "Cipla", savings: 58 },
    { name: "Zithromax Generic 500mg", price: 60, manufacturer: "Lupin", savings: 54 },
    { name: "Azee Generic 500mg", price: 50, manufacturer: "Ranbaxy", savings: 62 },
  ],
  cetirizine: [
    { name: "Cetirizine HCl 10mg", price: 8, manufacturer: "Sun Pharma", savings: 72 },
    { name: "Alerid Generic 10mg", price: 10, manufacturer: "Cipla", savings: 65 },
    { name: "Cetriz 10mg", price: 7, manufacturer: "Alkem", savings: 76 },
  ],
  ibuprofen: [
    { name: "Ibuprofen IP 400mg", price: 14, manufacturer: "Dr. Reddy's", savings: 68 },
    { name: "Brufen Generic 400mg", price: 16, manufacturer: "Abbott", savings: 63 },
    { name: "Ibuvid Generic 400mg", price: 12, manufacturer: "Cipla", savings: 72 },
  ],
  pantoprazole: [
    { name: "Pantoprazole IP 40mg", price: 22, manufacturer: "Sun Pharma", savings: 70 },
    { name: "Pantocid Generic 40mg", price: 25, manufacturer: "Sun Pharma", savings: 66 },
    { name: "Panto 40mg", price: 20, manufacturer: "Lupin", savings: 73 },
  ],
  amlodipine: [
    { name: "Amlodipine Besylate 5mg", price: 20, manufacturer: "Cipla", savings: 72 },
    { name: "Amlong Generic 5mg", price: 22, manufacturer: "Micro Labs", savings: 69 },
    { name: "Stamlo Generic 5mg", price: 18, manufacturer: "Dr. Reddy's", savings: 75 },
  ],
  losartan: [
    { name: "Losartan Potassium 50mg", price: 28, manufacturer: "Cipla", savings: 68 },
    { name: "Losacar Generic 50mg", price: 30, manufacturer: "Cadila", savings: 65 },
    { name: "Repace Generic 50mg", price: 26, manufacturer: "Sun Pharma", savings: 70 },
  ],
  metoprolol: [
    { name: "Metoprolol Tartrate 50mg", price: 18, manufacturer: "Sun Pharma", savings: 71 },
    { name: "Betaloc Generic 50mg", price: 20, manufacturer: "AstraZeneca", savings: 68 },
    { name: "Metocard Generic 50mg", price: 16, manufacturer: "Cipla", savings: 74 },
  ],
  glimepiride: [
    { name: "Glimepiride IP 2mg", price: 25, manufacturer: "Sanofi", savings: 67 },
    { name: "Amaryl Generic 2mg", price: 28, manufacturer: "USV", savings: 63 },
    { name: "Glimy Generic 2mg", price: 22, manufacturer: "Lupin", savings: 71 },
  ],
  clopidogrel: [
    { name: "Clopidogrel Bisulphate 75mg", price: 35, manufacturer: "Cipla", savings: 70 },
    { name: "Clopilet Generic 75mg", price: 38, manufacturer: "Sun Pharma", savings: 67 },
    { name: "Plavix Generic 75mg", price: 32, manufacturer: "Dr. Reddy's", savings: 73 },
  ],
  rosuvastatin: [
    { name: "Rosuvastatin IP 10mg", price: 32, manufacturer: "Sun Pharma", savings: 74 },
    { name: "Rosuvas Generic 10mg", price: 35, manufacturer: "Sun Pharma", savings: 71 },
    { name: "Crestor Generic 10mg", price: 30, manufacturer: "Cipla", savings: 76 },
  ],
  telmisartan: [
    { name: "Telmisartan IP 40mg", price: 22, manufacturer: "Cipla", savings: 72 },
    { name: "Telma Generic 40mg", price: 24, manufacturer: "Glenmark", savings: 69 },
    { name: "Telsartan Generic 40mg", price: 20, manufacturer: "Sun Pharma", savings: 74 },
  ],
  doxycycline: [
    { name: "Doxycycline Hyclate 100mg", price: 40, manufacturer: "Cipla", savings: 65 },
    { name: "Doxy Generic 100mg", price: 44, manufacturer: "Lupin", savings: 61 },
    { name: "Vibramycin Generic 100mg", price: 38, manufacturer: "Alkem", savings: 67 },
  ],
  fluconazole: [
    { name: "Fluconazole IP 150mg", price: 30, manufacturer: "Cipla", savings: 68 },
    { name: "Flucaz Generic 150mg", price: 32, manufacturer: "Sun Pharma", savings: 65 },
    { name: "Zocon Generic 150mg", price: 28, manufacturer: "FDC", savings: 70 },
  ],
  tramadol: [
    { name: "Tramadol HCl 50mg", price: 28, manufacturer: "Sun Pharma", savings: 65 },
    { name: "Ultram Generic 50mg", price: 30, manufacturer: "Cipla", savings: 62 },
    { name: "Contramal Generic 50mg", price: 26, manufacturer: "Lupin", savings: 68 },
  ],
  sertraline: [
    { name: "Sertraline HCl 50mg", price: 35, manufacturer: "Cipla", savings: 72 },
    { name: "Daxid Generic 50mg", price: 38, manufacturer: "Sun Pharma", savings: 69 },
    { name: "Sertima Generic 50mg", price: 32, manufacturer: "Lupin", savings: 74 },
  ],
};

/**
 * Recommend generic alternatives for a given medicine name.
 * @param {string} medicineName - The brand or generic medicine name.
 * @returns {Promise<Array>} Array of generic alternative objects.
 */
const recommendGenerics = async (medicineName) => {
  if (!medicineName) return [];

  const normalized = medicineName.toLowerCase().trim();

  // Try exact match first
  if (medicineDatabase[normalized]) {
    return medicineDatabase[normalized];
  }

  // Try partial match
  const partialMatches = Object.keys(medicineDatabase).filter(
    (key) =>
      key.includes(normalized) ||
      normalized.includes(key) ||
      normalized.split(" ").some((word) => word.length > 3 && key.includes(word))
  );

  if (partialMatches.length > 0) {
    // Return generics of the best match
    return medicineDatabase[partialMatches[0]];
  }

  // No match found
  return [];
};

module.exports = { recommendGenerics };
