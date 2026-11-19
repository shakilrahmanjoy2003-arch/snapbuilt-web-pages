import { useState } from 'react';
import { useServerFn } from '@tanstack/react-start';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from './ui/button';
import { useMenu } from './MenuContext';
import { saveMenuItem, deleteMenuItem } from '../lib/menu.functions';
import { supabase } from '../integrations/supabase/client';
import { CATEGORIES, DRINK_SIZES } from '../data/menu';
import { money } from '../CartContext';

export default function EmployeeMenu() {
  const { menu } = useMenu(); const queryClient = useQueryClient();
  const saveItem = useServerFn(saveMenuItem); const deleteItem = useServerFn(deleteMenuItem);
  const [editing, setEditing] = useState(null); const [file, setFile] = useState(null); const [busy, setBusy] = useState(false); const [message, setMessage] = useState(''); const [deleting, setDeleting] = useState(null);
  function edit(item) { setEditing({ ...item, ingredientsText: (item.ingredients || []).join(', ') }); setFile(null); setMessage(''); }
  function add() { edit({ id: crypto.randomUUID(), name: '', description: '', category: 'Pizzas', price: 0, available: true, brand: 'Other', image_path: null, image_asset: null, ingredients: ['Tomato Sauce', 'Mozzarella'], sizes: null }); }
  function change(key, value) { setEditing(current => ({ ...current, [key]: value })); }
  async function submit(e) {
    e.preventDefault(); if (!editing || busy) return; setBusy(true); setMessage('');
    let uploadedPath = null;
    try {
      let imagePath = editing.image_path || null;
      if (file) {
        if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) throw new Error('Choose a JPG, PNG, or WebP image up to 5 MB.');
        uploadedPath = `${editing.id}/${crypto.randomUUID()}.${file.type.split('/')[1]}`;
        const { error } = await supabase.storage.from('menu-images').upload(uploadedPath, file, { contentType: file.type });
        if (error) throw new Error('Could not upload image. Please try again.'); imagePath = uploadedPath;
      }
      await saveItem({ data: { id: editing.id, name: editing.name, description: editing.description, category: editing.category, price: Number(editing.price), available: editing.available, brand: editing.category === 'Drinks' ? editing.brand || 'Other' : null, image_path: imagePath, image_asset: editing.image_asset || null, ingredients: editing.ingredientsText.split(',').map(s => s.trim()).filter(Boolean), sizes: editing.category === 'Drinks' ? editing.sizes?.map(s => ({ name: s.name, price: Number(s.price) })) || null : null } });
      await queryClient.invalidateQueries({ queryKey: ['menu'] }); setEditing(null); setFile(null); setMessage('Menu item saved.');
    } catch (err) { if (uploadedPath) await supabase.storage.from('menu-images').remove([uploadedPath]); setMessage(err.message || 'Could not save menu item.'); } finally { setBusy(false); }
  }
  async function remove() { if (!deleting) return; setBusy(true); try { await deleteItem({ data: { id: deleting.id } }); await queryClient.invalidateQueries({ queryKey: ['menu'] }); setMessage('Menu item deleted.'); setDeleting(null); } catch (err) { setMessage(err.message); } finally { setBusy(false); } }
  return <section><div className="summary-row"><h3>Menu Items</h3><Button className="btn btn-small" onClick={add}><Plus />Add Product</Button></div>{message && <p className="notice" role="status">{message}</p>}
    {editing && <form className="menu-editor" onSubmit={submit}><div className="summary-row"><h3>{menu.some(p => p.id === editing.id) ? 'Edit Item' : 'New Item'}</h3><Button variant="ghost" size="icon" type="button" aria-label="Cancel editing" onClick={() => setEditing(null)}><X /></Button></div>
      <label>Product name<input className="input" required value={editing.name} onChange={e => change('name', e.target.value)} /></label>
      <label>Description<textarea className="input" value={editing.description} onChange={e => change('description', e.target.value)} /></label>
      <label>Category<select aria-label="Category" className="input" value={editing.category} onChange={e => change('category', e.target.value)}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
      <label>Price<input className="input" type="number" required min="0" max="9999" step="0.01" value={editing.price} onChange={e => change('price', e.target.value)} /></label>
      {editing.category === 'Pizzas' && <label>Ingredients (comma separated)<input className="input" value={editing.ingredientsText} onChange={e => change('ingredientsText', e.target.value)} /></label>}
      {editing.category === 'Drinks' && <><label>Brand<select className="input" value={editing.brand || 'Other'} onChange={e => change('brand', e.target.value)}>{['Coca-Cola','Pepsi','Other'].map(b => <option key={b}>{b}</option>)}</select></label>{DRINK_SIZES.map(size => { const selected = editing.sizes?.find(s => s.name === size.name); return <div key={size.name} className="size-edit"><label><input type="checkbox" checked={Boolean(selected)} onChange={e => change('sizes', e.target.checked ? [...(editing.sizes || []), size] : editing.sizes.filter(s => s.name !== size.name))} />{size.name}</label>{selected && <input className="input" aria-label={`${size.name} price`} type="number" min="0" step="0.01" required value={selected.price} onChange={e => change('sizes', editing.sizes.map(s => s.name === size.name ? { ...s, price: e.target.value } : s))} />}</div>; })}</>}
      <label className="option"><input type="checkbox" checked={editing.available} onChange={e => change('available', e.target.checked)} />Available</label>
      {editing.image && <img className="editor-image" src={editing.image} alt={editing.name} />}
      <label className="upload-label"><Upload size={18} />Product image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFile(e.target.files?.[0] || null)} /></label>
      <Button className="btn btn-full" disabled={busy}>{busy ? 'Saving…' : 'Save Item'}</Button>
    </form>}
    {deleting && <div role="alertdialog" aria-label="Delete menu item" className="delete-confirm"><p>Delete {deleting.name}?</p><div className="receipt-actions"><Button variant="destructive" onClick={remove} disabled={busy}>Delete Item</Button><Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button></div></div>}
    {menu.map(item => <article className="card employee-menu-item" key={item.id}><div><h3>{item.name}</h3><p className="muted">{item.category} · {money(item.price)}</p><span className="status">{item.available ? 'Available' : 'Unavailable'}</span></div><div className="receipt-actions"><Button variant="outline" size="icon" aria-label={`Edit ${item.name}`} title="Edit item" onClick={() => edit(item)}><Pencil /></Button><Button variant="outline" size="icon" aria-label={`Delete ${item.name}`} title="Delete item" onClick={() => setDeleting(item)}><Trash2 /></Button></div></article>)}
  </section>;
}