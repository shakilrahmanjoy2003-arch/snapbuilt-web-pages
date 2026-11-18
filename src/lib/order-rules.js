import { MENU, SIZES, EXTRA_TOPPINGS, TAX_RATE, DELIVERY_FEE } from '../data/menu';

export function getStatusSteps(orderType) {
  return ['Order Received', 'Order Confirmed', 'Preparing Food', 'Baking Pizza',
    orderType === 'Delivery' ? 'Out for Delivery' : 'Ready for Pickup',
    orderType === 'Delivery' ? 'Delivered' : 'Picked Up'];
}

// Round each charge to cents so the receipt and checkout agree.
export function calculateOrderTotal(items, orderType) {
  const subtotal = Math.round(items.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
  const deliveryFee = orderType === 'Delivery' ? DELIVERY_FEE : 0;
  const tax = Math.round((subtotal + deliveryFee) * TAX_RATE * 100) / 100;
  return { subtotal, deliveryFee, tax, total: Math.round((subtotal + deliveryFee + tax) * 100) / 100 };
}

// Rebuild items from the menu instead of trusting prices sent by a browser.
/** @param {any[]} items @param {any[]} menu */
export function priceOrderItems(items, menu = MENU) {
  return items.map(item => {
    const product = menu.find(p => p.id === item.productId);
    if (product?.available === false || product?.deleted) throw new Error('This item is no longer available');
    if (!product || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) throw new Error('Invalid order item');
    let price = product.price;
    let size = item.size || '';
    const toppings = item.toppings || [];
    const removed = item.removed || [];
    if (product.category === 'Pizzas') {
      const choice = SIZES.find(s => s.name === size);
      if (!choice || !['Regular', 'Thin Crust', 'Thick Crust'].includes(item.crust)) throw new Error('Invalid pizza choice');
      if (new Set(toppings).size !== toppings.length || removed.some(name => !product.ingredients.includes(name))) throw new Error('Invalid ingredients');
      price += choice.extra;
      for (const name of toppings) {
        const topping = EXTRA_TOPPINGS.find(t => t.name === name);
        if (!topping) throw new Error('Invalid topping');
        price += topping.price;
      }
    } else if (product.sizes) {
      const choice = product.sizes.find(s => s.name === size);
      if (!choice) throw new Error('Invalid drink size');
      price = choice.price;
    }
    return { productId: product.id, key: item.key, name: product.name, size, crust: product.category === 'Pizzas' ? item.crust : '', toppings: product.category === 'Pizzas' ? toppings : [], removed: product.category === 'Pizzas' ? removed : [], price: Math.round(price * 100) / 100, quantity: item.quantity };
  });
}

export function filterDrinks(products, brand) {
  return products.filter(p => p.category === 'Drinks' && (brand === 'All' || p.brand === brand));
}