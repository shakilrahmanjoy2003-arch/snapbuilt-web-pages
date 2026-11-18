import { describe, expect, it } from 'vitest';
import { DRINKS, DRINK_SIZES, DESSERTS, MENU } from '../data/menu';
import { calculateOrderTotal, priceOrderItems, getStatusSteps, filterDrinks } from '../lib/order-rules';

describe('Drink menu rules', () => {
  it.each([['355 mL Can', 2.49], ['500 mL Bottle', 3.49], ['2 L Bottle', 4.49]])('%s costs %s', (name, price) => {
    expect(DRINK_SIZES.find(s => s.name === name)?.price).toBe(price);
  });
  it('includes all 24 requested drinks', () => { expect(DRINKS).toHaveLength(24); });
  it.each(['Coca-Cola', 'Pepsi', 'Other'])('filters %s to eight products', brand => {
    const products = filterDrinks(MENU, brand);
    expect(products).toHaveLength(8);
    expect(products.every(p => p.brand === brand)).toBe(true);
  });
  it('offers water only in a 500 mL bottle', () => {
    expect(DRINKS.find(p => p.name === 'Bottled Water')?.sizes.map(s => s.name)).toEqual(['500 mL Bottle']);
  });
});
describe('Dessert prices', () => {
  it.each([['Chocolate Lava Cake', 6.99], ['New York Cheesecake', 6.49], ['Strawberry Cheesecake', 6.99], ['Chocolate Brownie', 4.99], ['Chocolate Chip Cookies', 3.99], ['Tiramisu', 6.99], ['Cinnamon Sticks', 5.49], ['Ice Cream Cup', 3.99], ['Vanilla Sundae', 4.49], ['Chocolate Mousse', 5.99]])('%s costs %s', (name, price) => {
    expect(DESSERTS.find(p => p.name === name)?.price).toBe(price);
  });
});
describe('Order stages', () => {
  it('uses pickup stages without delivery stages', () => {
    expect(getStatusSteps('Pickup')).toEqual(['Order Received', 'Order Confirmed', 'Preparing Food', 'Baking Pizza', 'Ready for Pickup', 'Picked Up']);
  });
  it('uses delivery stages without pickup stages', () => {
    expect(getStatusSteps('Delivery')).toEqual(['Order Received', 'Order Confirmed', 'Preparing Food', 'Baking Pizza', 'Out for Delivery', 'Delivered']);
  });
});
describe('Trusted totals', () => {
  it('uses employee-edited prices from the supplied catalog', () => {
    const items = priceOrderItems([{ productId: 'custom', key: 'custom', quantity: 2 }], [{ id: 'custom', name: 'Employee Item', category: 'Sides', price: 7.25, available: true }]);
    expect(items[0].price).toBe(7.25);
    expect(calculateOrderTotal(items, 'Pickup').subtotal).toBe(14.5);
  });
  it('rejects unavailable employee items', () => {
    expect(() => priceOrderItems([{ productId: 'custom', key: 'custom', quantity: 1 }], [{ id: 'custom', category: 'Sides', price: 7.25, available: false }])).toThrow('no longer available');
  });
  it('rejects deleted employee items', () => {
    expect(() => priceOrderItems([{ productId: 'custom', key: 'custom', quantity: 1 }], [{ id: 'custom', category: 'Sides', price: 7.25, deleted: true }])).toThrow('no longer available');
  });
  it('recalculates drink price rather than trusting the browser', () => {
    const items = priceOrderItems([{ productId: 'coca-cola-original', key: 'test', size: '2 L Bottle', quantity: 2, price: 0.01 }]);
    expect(items[0].price).toBe(4.49);
    expect(calculateOrderTotal(items, 'Pickup').subtotal).toBe(8.98);
  });
  it('preserves large pizza and extra pepperoni pricing', () => {
    expect(priceOrderItems([{ productId: 'pepperoni', key: 'p', quantity: 1, size: 'Large', crust: 'Regular', toppings: ['Pepperoni'] }])[0].price).toBe(22.99);
  });
  it('rejects an inappropriate drink size', () => {
    expect(() => priceOrderItems([{ productId: 'bottled-water', key: 'w', quantity: 1, size: '2 L Bottle' }])).toThrow();
  });
  it('rejects invalid quantity', () => {
    expect(() => priceOrderItems([{ productId: 'brownie', key: 'b', quantity: 0 }])).toThrow();
  });
  it('agrees with the verified delivery receipt', () => {
    expect(calculateOrderTotal([{ price: 22.99, quantity: 1 }, { price: 4.49, quantity: 1 }, { price: 6.99, quantity: 1 }], 'Delivery')).toEqual({ subtotal: 34.47, deliveryFee: 3.99, tax: 5, total: 43.46 });
  });
});