// What a product row looks like in the database (public.products), for the columns we select.
export type ProductRow = {
  id: number;
  name: string;
  image: string;
  category_id: number;
  quantity: string; // pack size, e.g. "750 ml"
  price: number | string; // numeric column: arrives as a number, but be safe if it is a string
};

// What the app uses: ids as strings (they come from / go into routes), price as a real number.
export type Product = {
  id: string;
  name: string;
  image: string;
  category_id: string;
  quantity: string;
  price: number; // rupees; the UI adds the ₹ sign
};

// Convert one database row into the app's Product.
export function toProduct(row: ProductRow): Product {
  return {
    id: String(row.id),
    name: row.name,
    image: row.image,
    category_id: String(row.category_id),
    quantity: row.quantity,
    price: Number(row.price),
  };
}
