import { money } from '../CartContext';

export function getReceiptLines(order) {
  const lines = ['Pizza Mont Royal', `Order ${order.orderNumber || order.id}`, new Date(order.date).toLocaleString(), order.name, order.phone, order.orderType];
  if (order.orderType === 'Delivery') lines.push(order.street, `${order.city} ${order.postal}`);
  lines.push('');
  order.items.forEach(item => {
    lines.push(`${item.quantity} x ${item.name} - ${money(item.price * item.quantity)}`, `Each: ${money(item.price)}`);
    if (item.size) lines.push(item.size + (item.crust ? ` / ${item.crust}` : ''));
    if (item.toppings?.length) lines.push(`Extra: ${item.toppings.join(', ')}`);
    if (item.removed?.length) lines.push(`No: ${item.removed.join(', ')}`);
  });
  lines.push('', `Subtotal: ${money(order.subtotal)}`, `Delivery fee: ${money(order.deliveryFee)}`, `Tax: ${money(order.tax)}`, `TOTAL: ${money(order.total)}`, order.payment, order.paymentStatus || 'Payment not verified');
  return lines;
}

// Open the browser's printer selection dialog; printing is never automatic.
export function printReceipt() { window.print(); }

export async function downloadReceipt(order, thermal) {
  const { jsPDF } = await import('jspdf');
  const lines = getReceiptLines(order);
  const width = thermal ? 80 : 210;
  const margin = thermal ? 4 : 15;
  const doc = new jsPDF({ unit: 'mm', format: thermal ? [80, Math.max(160, lines.length * 9)] : 'a4' });
  doc.setFont('helvetica'); doc.setFontSize(thermal ? 9 : 11);
  let y = margin + 5;
  for (const line of lines) {
    const wrapped = doc.splitTextToSize(line.replace(/—/g, '-'), width - margin * 2);
    for (const text of wrapped) {
      if (y > doc.internal.pageSize.getHeight() - margin) { doc.addPage(); y = margin + 5; }
      doc.text(text, margin, y); y += 5;
    }
  }
  doc.save(`Pizza-Mont-Royal-${order.orderNumber || order.id}.pdf`);
}