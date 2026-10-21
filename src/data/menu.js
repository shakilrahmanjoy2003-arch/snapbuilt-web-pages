// Sample menu data for Pizza Direct (no database needed).
import pepperoni from "../assets/pepperoni.jpg";
import cheese from "../assets/cheese.jpg";
import veggie from "../assets/veggie.jpg";
import bbq from "../assets/bbq.jpg";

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

  { id: "cola", category: "Drinks", name: "Cola (355 ml)", price: 1.99, emoji: "🥤", description: "Ice cold can." },
  { id: "water", category: "Drinks", name: "Bottled Water", price: 1.49, emoji: "💧", description: "500 ml spring water." },
  { id: "juice", category: "Drinks", name: "Orange Juice", price: 2.99, emoji: "🧃", description: "100% orange juice." },

  { id: "brownie", category: "Desserts", name: "Chocolate Brownie", price: 3.99, emoji: "🍫", description: "Warm and fudgy." },
  { id: "cookie", category: "Desserts", name: "Cookie (2)", price: 2.99, emoji: "🍪", description: "Chocolate chip cookies." },

  { id: "family", category: "Combos", name: "Family Combo", price: 34.99, emoji: "👨‍👩‍👧", description: "2 large pizzas, garlic bread, 2 drinks." },
  { id: "solo", category: "Combos", name: "Solo Combo", price: 13.99, emoji: "🍕", description: "Small pizza, fries and a drink." },
];
