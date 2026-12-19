// Shared by the worker (worker/directory.js) and the Astro pages (src/pages/directory*).
// To add a trade, add a line here. The key is stored in the database, so don't change existing keys.

export const TRADES = [
  ['deck', 'Deck Builders'],
  ['railing', 'Railing Installers'],
  ['fence', 'Fence Contractors'],
  ['concrete', 'Concrete & Patio Contractors'],
  ['pavers', 'Paver & Hardscape Contractors'],
  ['kitchen', 'Outdoor Kitchen Builders'],
  ['pergola', 'Pergola & Patio Cover Builders'],
  ['landscaping', 'Landscapers'],
  ['pool', 'Pool Builders'],
];

// Common services per trade, offered as checkboxes on the sign-up form.
export const SERVICES = [
  'New construction', 'Replacement', 'Repairs', 'Resurfacing / refinishing', 'Design services',
  '3D renderings', 'Permit handling', 'Composite', 'Pressure-treated wood', 'Cedar / hardwood',
  'Aluminum', 'Vinyl', 'Cable or glass railing', 'Stamped concrete', 'Retaining walls', 'Fire pits & fireplaces',
  'Outdoor lighting', 'Drainage', 'Sod & planting', 'Commercial work',
];

export const STATES = [
  ['AL', 'Alabama'], ['AK', 'Alaska'], ['AZ', 'Arizona'], ['AR', 'Arkansas'], ['CA', 'California'],
  ['CO', 'Colorado'], ['CT', 'Connecticut'], ['DE', 'Delaware'], ['DC', 'District of Columbia'], ['FL', 'Florida'],
  ['GA', 'Georgia'], ['HI', 'Hawaii'], ['ID', 'Idaho'], ['IL', 'Illinois'], ['IN', 'Indiana'],
  ['IA', 'Iowa'], ['KS', 'Kansas'], ['KY', 'Kentucky'], ['LA', 'Louisiana'], ['ME', 'Maine'],
  ['MD', 'Maryland'], ['MA', 'Massachusetts'], ['MI', 'Michigan'], ['MN', 'Minnesota'], ['MS', 'Mississippi'],
  ['MO', 'Missouri'], ['MT', 'Montana'], ['NE', 'Nebraska'], ['NV', 'Nevada'], ['NH', 'New Hampshire'],
  ['NJ', 'New Jersey'], ['NM', 'New Mexico'], ['NY', 'New York'], ['NC', 'North Carolina'], ['ND', 'North Dakota'],
  ['OH', 'Ohio'], ['OK', 'Oklahoma'], ['OR', 'Oregon'], ['PA', 'Pennsylvania'], ['RI', 'Rhode Island'],
  ['SC', 'South Carolina'], ['SD', 'South Dakota'], ['TN', 'Tennessee'], ['TX', 'Texas'], ['UT', 'Utah'],
  ['VT', 'Vermont'], ['VA', 'Virginia'], ['WA', 'Washington'], ['WV', 'West Virginia'], ['WI', 'Wisconsin'],
  ['WY', 'Wyoming'],
];

export const MAX_PHOTOS = 6;
export const MAX_VIDEO_SECONDS = 60;
