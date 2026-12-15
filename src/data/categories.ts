import type { Category } from '@/types/category';

// A9 TEMPORARY: Home now loads categories from Supabase. This local copy is only used by
// the category screen until A10. Its ids match the real database ids (4–9) so that tapping
// a live category on Home opens the right local products. Deleted in A10.

const photo = (id: string) => `https://images.unsplash.com/${id}?w=400&h=300&fit=crop&q=70`;

export const categories: Category[] = [
  { id: '4', name: 'Lecture Stationery', image: photo('photo-1456735190827-d1262f71b8a3') },
  { id: '5', name: 'Late-Night Snacks', image: photo('photo-1599490659213-e2b9527bd087') },
  { id: '6', name: 'Study Gear', image: photo('photo-1586281380349-632531db7ed4') },
  { id: '7', name: 'Bottles & Sippers', image: photo('photo-1602143407151-7111542de6e8') },
  { id: '8', name: 'Hostel Room Essentials', image: photo('photo-1503602642458-232111445657') },
  // A real category whose stock hasn't arrived yet: used to show the FlatList empty state.
  {
    id: '9',
    name: 'Lab Coats & Safety',
    image: 'https://placehold.co/400x300/2C3E66/FFD23F/png?text=Lab+Safety',
  },
];
