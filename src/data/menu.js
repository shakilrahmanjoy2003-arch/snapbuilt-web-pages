// Sample menu data for Pizza Mont Royal (no database needed).
import pepperoni from "../assets/pepperoni.jpg";
import cheese from "../assets/cheese.jpg";
import veggie from "../assets/veggie.jpg";
import bbq from "../assets/bbq.jpg";
import lava from '../assets/dessert-lava.jpg';
import newYork from '../assets/dessert-new-york.jpg';
import strawberry from '../assets/dessert-strawberry.jpg';
import brownie from '../assets/dessert-brownie.jpg';
import cookies from '../assets/dessert-cookies.jpg';
import tiramisu from '../assets/dessert-tiramisu.jpg';
import cinnamon from '../assets/dessert-cinnamon.jpg';
import iceCream from '../assets/dessert-ice-cream.jpg';
import sundae from '../assets/dessert-sundae.jpg';
import mousse from '../assets/dessert-mousse.jpg';
import { drinkPhotos } from './drink-photos';

export const CATEGORIES = ["Pizzas", "Sides", "Drinks", "Desserts", "Combos"];

// Demo sales tax rate (13% like Ontario HST). Change this number to adjust tax.
export const TAX_RATE = 0.13;
export const DELIVERY_FEE = 3.99;

// Extra price added for each pizza size
export const SIZES = [
  { name: "Small", extra: 0 },
  { name: "Medium", extra: 3 },
  { name: "Large", extra: 6 },
];

export const CRUSTS = ["Regular", "Thin Crust", "Thick Crust"];

export const DRINK_SIZES = [
  { name: '355 mL Can', price: 2.49 },
  { name: '500 mL Bottle', price: 3.49 },
  { name: '2 L Bottle', price: 4.49 },
];
// Image URLs live here; unavailable licensed product photos use a clear fallback.
export const DRINK_IMAGES = Object.fromEntries(Object.entries(drinkPhotos).map(([id, photo]) => [id, photo.url]));
const drinkGroups = {
  'Coca-Cola': ['Coca-Cola Original', 'Coca-Cola Zero Sugar', 'Diet Coke', 'Sprite', 'Sprite Zero', 'Fanta Orange', 'Fanta Grape', 'Barq’s Root Beer'],
  Pepsi: ['Pepsi', 'Diet Pepsi', 'Pepsi Zero Sugar', '7UP', 'Mountain Dew', 'Crush Orange', 'Crush Grape', 'Mug Root Beer'],
  Other: ['Canada Dry Ginger Ale', 'Dr Pepper', 'Nestea Iced Tea', 'Brisk Iced Tea', 'Minute Maid Orange Juice', 'Bottled Water', 'Sparkling Water', 'Lemonade'],
};
export const DRINKS = Object.entries(drinkGroups).flatMap(([brand, names]) => names.map(name => {
  const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const bottleOnly = ['Minute Maid Orange Juice', 'Bottled Water', 'Lemonade'].includes(name);
  const sizes = bottleOnly ? [DRINK_SIZES[1]] : ['Nestea Iced Tea', 'Brisk Iced Tea', 'Sparkling Water'].includes(name) ? DRINK_SIZES.slice(0, 2) : DRINK_SIZES;
  return { id, name, category: 'Drinks', brand, sizes, price: sizes[0].price, image: DRINK_IMAGES[id], description: name.includes('Water') ? 'Chilled and refreshing.' : 'Served ice cold.' };
}));
export const DESSERTS = [
  ['lava-cake', 'Chocolate Lava Cake', 6.99, lava, 'Rich chocolate cake with a warm molten centre.'],
  ['new-york-cheesecake', 'New York Cheesecake', 6.49, newYork, 'Creamy cheesecake on a buttery crumb base.'],
  ['strawberry-cheesecake', 'Strawberry Cheesecake', 6.99, strawberry, 'Classic cheesecake with sweet strawberry topping.'],
  ['brownie', 'Chocolate Brownie', 4.99, brownie, 'A fudgy chocolate brownie.'],
  ['cookie', 'Chocolate Chip Cookies', 3.99, cookies, 'Two soft cookies filled with chocolate chips.'],
  ['tiramisu', 'Tiramisu', 6.99, tiramisu, 'Coffee-soaked layers with cream and cocoa.'],
  ['cinnamon-sticks', 'Cinnamon Sticks', 5.49, cinnamon, 'Golden bread sticks dusted with cinnamon sugar.'],
  ['ice-cream', 'Ice Cream Cup', 3.99, iceCream, 'A cup of smooth vanilla ice cream.'],
  ['sundae', 'Vanilla Sundae', 4.49, sundae, 'Vanilla ice cream with caramel drizzle.'],
  ['mousse', 'Chocolate Mousse', 5.99, mousse, 'Light, velvety chocolate mousse.'],
].map(([id, name, price, image, description]) => ({ id, name, price, image, description, category: 'Desserts' }));

export const EXTRA_TOPPINGS = [
  { name: "Extra Cheese", price: 1.5 },
  { name: "Mushroom", price: 1.5 },
  { name: "Pepperoni", price: 2 },
  { name: "Chicken", price: 2 },
  { name: "Olives", price: 1 },
];

// Every product. Pizzas have "ingredients" the customer can remove.
export const MENU = [
  { id: "pepperoni", category: "Pizzas", name: "Pepperoni Pizza", price: 14.99, image: pepperoni,
    description: "Classic pepperoni with mozzarella and tomato sauce.", ingredients: ["Tomato Sauce", "Mozzarella", "Pepperoni"] },
  { id: "cheese", category: "Pizzas", name: "Cheese Pizza", price: 12.99, image: cheese,
    description: "Simple and cheesy with fresh basil.", ingredients: ["Tomato Sauce", "Mozzarella", "Basil"] },
  { id: "veggie", category: "Pizzas", name: "Veggie Pizza", price: 13.99, image: veggie,
    description: "Peppers, mushrooms, onions and olives.", ingredients: ["Tomato Sauce", "Mozzarella", "Peppers", "Mushrooms", "Onions", "Olives"] },
  { id: "bbq", category: "Pizzas", name: "BBQ Chicken Pizza", price: 16.99, image: bbq,
    description: "Grilled chicken, BBQ sauce and red onions.", ingredients: ["BBQ Sauce", "Mozzarella", "Chicken", "Red Onions"] },
  { id: "hawaiian", category: "Pizzas", name: "Hawaiian Pizza", price: 15.99, image: cheese,
    description: "Ham and sweet pineapple.", ingredients: ["Tomato Sauce", "Mozzarella", "Ham", "Pineapple"] },

  { id: "garlic-bread", category: "Sides", name: "Garlic Bread", price: 5.99, emoji: "🥖", description: "Toasted with garlic butter." },
  { id: "wings", category: "Sides", name: "Chicken Wings (8)", price: 10.99, emoji: "🍗", description: "Crispy wings with dip." },
  { id: "fries", category: "Sides", name: "Fries", price: 4.49, emoji: "🍟", description: "Golden and salted." },

  ...DRINKS,
  ...DESSERTS,

  { id: "family", category: "Combos", name: "Family Combo", price: 34.99, emoji: "👨‍👩‍👧", description: "2 large pizzas, garlic bread, 2 drinks." },
  { id: "solo", category: "Combos", name: "Solo Combo", price: 13.99, emoji: "🍕", description: "Small pizza, fries and a drink." },
];
