export type Product = {
  id: string;
  categoryId: string; // A9 temporary: matches the real database category id (4–8)
  name: string;
  price: number; // plain number in rupees; the UI adds the ₹ sign
  quantity: string; // pack size shown to students, e.g. "Pack of 2"
  image: string;
};

const photo = (id: string) => `https://images.unsplash.com/${id}?w=400&h=400&fit=crop&q=70`;

export const products: Product[] = [
  // Lecture Stationery
  {
    id: 'p-101',
    categoryId: '4',
    name: 'Ruled Notebook for Lecture Notes',
    price: 85,
    quantity: '180 pages',
    image: photo('photo-1517842645767-c639042777db'),
  },
  {
    id: 'p-102',
    categoryId: '4',
    name: 'Colour Pencil Set for Engineering Drawing',
    price: 120,
    quantity: 'Set of 12',
    image: photo('photo-1513542789411-b6a5d4f31634'),
  },
  {
    id: 'p-103',
    categoryId: '4',
    name: 'Spiral Sketch Pad',
    price: 150,
    quantity: 'A4, 60 sheets',
    image: photo('photo-1531346878377-a5be20888e57'),
  },

  // Late-Night Snacks
  {
    id: 'p-201',
    categoryId: '5',
    name: 'Masala Potato Chips',
    price: 30,
    quantity: '90 g pack',
    image: photo('photo-1599490659213-e2b9527bd087'),
  },
  {
    id: 'p-202',
    categoryId: '5',
    name: 'Choco-Chip Cookies from the Canteen Bakery',
    price: 60,
    quantity: 'Box of 6',
    image: photo('photo-1558961363-fa8fdf82db35'),
  },

  // Study Gear
  {
    id: 'p-301',
    categoryId: '6',
    name: 'Exam Clipboard with Pad',
    price: 95,
    quantity: '1 unit',
    image: photo('photo-1586281380349-632531db7ed4'),
  },
  {
    id: 'p-302',
    categoryId: '6',
    name: 'Wireless Mouse for Library Laptops',
    price: 449,
    quantity: '1 unit',
    image: photo('photo-1527864550417-7fd91fc51a46'),
  },
  {
    id: 'p-303',
    categoryId: '6',
    name: 'Over-Ear Headphones',
    price: 899,
    quantity: '1 unit',
    image: photo('photo-1505740420928-5e560c06d30e'),
  },

  // Bottles & Sippers
  {
    id: 'p-401',
    categoryId: '7',
    name: 'Insulated Steel Bottle',
    price: 349,
    quantity: '750 ml',
    image: photo('photo-1602143407151-7111542de6e8'),
  },
  {
    id: 'p-402',
    categoryId: '7',
    name: 'Packaged Drinking Water',
    price: 20,
    quantity: '1 litre',
    image: photo('photo-1523362628745-0c100150b504'),
  },

  // Hostel Room Essentials
  {
    id: 'p-501',
    categoryId: '8',
    name: 'Wooden Study Stool',
    price: 799,
    quantity: '1 unit',
    image: photo('photo-1503602642458-232111445657'),
  },
  {
    id: 'p-502',
    categoryId: '8',
    name: 'Canvas Laundry Tote',
    price: 199,
    quantity: '1 bag',
    image: photo('photo-1544816155-12df9643f363'),
  },
];
