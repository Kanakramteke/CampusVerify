export const BRAND = { name: 'CampusVerify', full: 'Know Your Student', tagline: 'Verify, validate, empower students.', college: 'KYS Institute of Technology' };
export const DOC_TYPES = [
  { type: 'Passport-size photograph', required: true },
  { type: 'College admission letter / ID', required: true },
  { type: 'Previous marksheet', required: true },
  { type: 'Address proof', required: true },
];
export const REVIEWABLE = ['PENDING_TEACHER_REVIEW', 'UNDER_TEACHER_REVIEW', 'RESUBMITTED'];
export const MAX_FILE = 5 * 1024 * 1024;
export const human = (s?: string | null) => (s ? s.replaceAll('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : '—');
export const ordinal = (n: number) => (n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`);
