// Every dropdown list in one place. Values must match the database checks in supabase/add-admissions.sql.

export const GENDERS = ['Male', 'Female', 'Other'];
export const CLASSES = ['5', '6', '7', '8', '9', '10', '11', '12', 'Dropper', '11+NEET', '12+NEET'];
export const SEMESTERS = [
  { value: '1', label: '1st semester' },
  { value: '2', label: '2nd semester' },
  { value: '3', label: '3rd semester' },
  { value: '4', label: '4th semester' },
];
export const BOARDS = ['ICSE', 'CBSE', 'WBBSE', 'WBCHSE', 'Other'];
export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
export const LOCATIONS = [
  { value: 'Habra', label: 'Habra (main centre)' },
  { value: 'Jaguli', label: 'Jaguli' },
  { value: 'Haringhata', label: 'Haringhata' },
  { value: 'Gobardanga', label: 'Gobardanga' },
  { value: 'Nahata', label: 'Nahata' },
];
export const REFERRED = ['Teacher', 'Student', 'Friend', 'Senior', 'Social media', 'Other'];

export const NOT_DECIDED = 'Not decided yet';
export const OTHER_CAREER = 'Other';
export const CAREERS = [
  { value: 'NEET', sub: 'MBBS, BDS, AYUSH, Veterinary' },
  { value: 'JEE', sub: 'Engineering' },
  { value: 'IISER / NEST', sub: 'Science research' },
  { value: 'CUET', sub: 'BSc and other central universities' },
  { value: 'Biotech & Research', sub: 'Biotech, Microbiology, Zoology, Botany, Genetics' },
  { value: 'Pharmacy, Nursing & Allied health', sub: 'Pharmacy, Nursing, Physio, Lab tech' },
  { value: OTHER_CAREER, sub: 'Type your own below' },
  { value: NOT_DECIDED, sub: 'That is okay too' },
];

export const STEP_NAMES = ['Student', 'Parents', 'Main contact', 'Academics', 'Preferences'];
