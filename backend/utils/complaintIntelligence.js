// Smart complaint categorization, priority detection, and duplicate similarity helpers

const CATEGORY_KEYWORDS = {
  'Water Supply': [
    'water', 'pipe', 'leak', 'leakage', 'tap', 'supply', 'borewell', 'tanker',
    'drinking water', 'contaminated', 'paani', 'pani', 'nal', 'tanki', 'pipeline'
  ],
  'Road Damage': [
    'road', 'pothole', 'potholes', 'highway', 'street', 'pavement', 'asphalt',
    'bridge', 'footpath', 'crack', 'sadak', 'gaddha', 'gadda', 'bridge'
  ],
  Electricity: [
    'electricity', 'power', 'wire', 'transformer', 'voltage', 'outage', 'blackout',
    'spark', 'pole', 'meter', 'shock', 'electrocution', 'bijli', 'current', 'tar'
  ],
  'Garbage Collection': [
    'garbage', 'trash', 'waste', 'dustbin', 'rubbish', 'dump', 'litter',
    'collection', 'kachra', 'kuda', 'safai'
  ],
  Drainage: [
    'drain', 'drainage', 'sewer', 'sewage', 'gutter', 'clogged', 'overflow',
    'waterlogging', 'flood', 'stagnant', 'naali', 'nali', 'manhole'
  ],
  'Street Light': [
    'street light', 'streetlight', 'lamp', 'bulb', 'led', 'dark', 'lighting',
    'pole light', 'batti', 'light kharab'
  ],
  Sanitation: [
    'sanitation', 'toilet', 'hygiene', 'cleanliness', 'cleaning', 'mosquito',
    'smell', 'foul', 'odor', 'swachh', 'gandagi', 'shauchalay'
  ]
};

const CRITICAL_KEYWORDS = [
  'emergency', 'fire', 'electrocution', 'live wire', 'collapse', 'collapsed',
  'accident', 'gas leak', 'explosion', 'hazard', 'hazardous', 'hospital',
  'school', 'danger', 'dangerous', 'life threatening', 'aag', 'khatarnak',
  'current lag', 'open manhole'
];

const HIGH_KEYWORDS = [
  'urgent', 'severe', 'broken', 'burst', 'no water', 'no electricity',
  'blackout', 'power outage', 'flood', 'flooding', 'waterlogging', 'spark',
  'sparking', 'blocked', 'overflowing', 'deep pothole', 'major', 'days',
  'paani band', 'bijli nahi', 'bahut kharab', 'toot gaya'
];

const LOW_KEYWORDS = [
  'minor', 'small', 'cosmetic', 'paint', 'trim', 'trimming', 'suggestion',
  'request', 'slow', 'gradual', 'halka', 'thoda'
];

function normalizeText(value = '') {
  return String(value).toLowerCase().replace(/\s+/g, ' ').trim();
}

function categorizeComplaint(title = '', description = '') {
  const combined = normalizeText(`${title} ${description}`);
  if (!combined) return 'Other';

  let bestCategory = 'Other';
  let bestScore = 0;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (combined.includes(kw)) {
        // Multi-word matches carry slightly higher confidence
        score += kw.includes(' ') ? 2 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }

  return bestCategory;
}

function detectPriority(title = '', description = '') {
  const combined = normalizeText(`${title} ${description}`);
  if (!combined) return 'Medium';

  if (CRITICAL_KEYWORDS.some((kw) => combined.includes(kw))) {
    return 'Critical';
  }

  if (HIGH_KEYWORDS.some((kw) => combined.includes(kw))) {
    return 'High';
  }

  if (LOW_KEYWORDS.some((kw) => combined.includes(kw))) {
    return 'Low';
  }

  return 'Medium';
}

function tokenize(text = '') {
  const stopWords = new Set([
    'the', 'is', 'at', 'which', 'on', 'in', 'a', 'an', 'and', 'or', 'of',
    'to', 'for', 'with', 'near', 'from', 'by', 'this', 'that', 'not', 'are',
    'hai', 'ke', 'ki', 'ka', 'mein', 'me', 'se', 'aur', 'par', 'ko', 'nahi'
  ]);

  return new Set(
    normalizeText(text)
      .replace(/[^a-z0-9\u0900-\u097f\s]/g, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2 && !stopWords.has(word))
  );
}

function jaccardSimilarity(textA = '', textB = '') {
  const setA = tokenize(textA);
  const setB = tokenize(textB);

  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const token of setA) {
    if (setB.has(token)) intersection += 1;
  }

  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function haversineDistanceMeters(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371000;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

module.exports = {
  categorizeComplaint,
  detectPriority,
  jaccardSimilarity,
  haversineDistanceMeters,
  normalizeText
};
