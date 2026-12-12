const CATEGORY_KEYWORDS = {
  'Water Supply': [
    'water', 'pipe', 'leak', 'leakage', 'tap', 'supply', 'borewell', 'tanker',
    'drinking water', 'contaminated', 'paani', 'pani', 'nal', 'tanki', 'pipeline'
  ],
  'Road Damage': [
    'road', 'pothole', 'potholes', 'highway', 'street', 'pavement', 'asphalt',
    'bridge', 'footpath', 'crack', 'sadak', 'gaddha', 'gadda'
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

function normalize(value = '') {
  return String(value).toLowerCase().replace(/\s+/g, ' ').trim();
}

export function suggestCategory(title = '', description = '') {
  const combined = normalize(`${title} ${description}`);
  if (!combined) return null;

  let bestCategory = null;
  let bestScore = 0;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const kw of keywords) {
      if (combined.includes(kw)) {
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

export function detectPriorityLevel(title = '', description = '') {
  const combined = normalize(`${title} ${description}`);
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

export function getPriorityBadgeStyle(priority) {
  switch (priority) {
    case 'Critical':
      return 'bg-red-100 text-red-700 border border-red-200';
    case 'High':
      return 'bg-orange-100 text-orange-700 border border-orange-200';
    case 'Low':
      return 'bg-slate-100 text-slate-700 border border-slate-200';
    case 'Medium':
    default:
      return 'bg-amber-100 text-amber-800 border border-amber-200';
  }
}
