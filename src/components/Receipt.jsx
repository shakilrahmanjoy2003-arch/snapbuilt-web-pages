import { useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Button } from './ui/button';
import { downloadReceipt, getReceiptLines, printReceipt } from '../lib/receipt';

export default function Receipt({ order }) {
  const [thermal, setThermal] = useState(false);
  const [error, setError] = useState('');
  return <section className="receipt-section">
    <div className="receipt-controls"><h3>Receipt</h3><select className="input" aria-label="Receipt paper size" value={thermal ? 'thermal' : 'standard'} onChange={e => setThermal(e.target.value === 'thermal')}><option value="standard">A4 / Letter</option><option value="thermal">80 mm thermal</option></select><div className="receipt-actions"><Button className="btn btn-small" onClick={printReceipt}><Printer />Print Receipt</Button><Button className="btn btn-outline btn-small" onClick={async () => { try { await downloadReceipt(order, thermal); } catch { setError('Could not download PDF. Please try again.'); } }}><Download />Download PDF</Button></div>{error && <p className="error">{error}</p>}</div>
    <div className={thermal ? 'receipt-paper thermal' : 'receipt-paper'}>{getReceiptLines(order).map((line, i) => <div key={i} className={i === 0 ? 'receipt-title' : ''}>{line || '\u00a0'}</div>)}</div>
    <style>{thermal ? '@media print { @page { size: 80mm auto; margin: 0; } }' : '@media print { @page { size: auto; margin: 12mm; } }'}</style>
  </section>;
}