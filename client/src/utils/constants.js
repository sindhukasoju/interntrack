// Must match server/src/constants.js
export const STATUSES = ['Wishlist', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

export const WORK_MODES = ['On-site', 'Remote', 'Hybrid'];

export const PRIORITIES = ['Low', 'Medium', 'High'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'deadline', label: 'Deadline' },
  { value: 'company', label: 'Company A–Z' },
];

export const STATUS_HINTS = {
  Wishlist: 'Want to apply',
  Applied: 'Waiting to hear back',
  Assessment: 'Test or assignment',
  Interview: 'In interviews',
  Offer: 'Got an offer',
  Rejected: 'Not selected',
};
