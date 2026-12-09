import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ImageOff, Minus, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { money, useCart } from '../CartContext';
import { getDrinkPhoto } from '../data/drink-photos';
import DrinkIcon from './DrinkIcon';

export default function MenuProduct({ product, onAdded }) {
  const [size, setSize] = useState(product.sizes?.[0]?.name || '');
  const [quantity, setQuantity] = useState(1);
  const [imageFailed, setImageFailed] = useState(false);
  const photo = product.category === 'Drinks' && !product.uploadedImage ? getDrinkPhoto(product.id, size) : null;
  const image = product.category === 'Drinks' ? product.uploadedImage || photo?.url || '' : product.image;
  useEffect(() => setImageFailed(false), [image]);
  const { addToCart } = useCart();
  const price = product.sizes?.find(s => s.name === size)?.price ?? product.price;
  function handleAdd() {
    addToCart({ productId: product.id, key: [product.id, size].join('|'), name: product.name, size, price }, quantity);
    onAdded(product.name);
  }
  return <article className="card product">
    {image && !imageFailed ? <img src={image} alt={`${product.name}${product.category === 'Drinks' ? ' · ' + size : ''}`} className={product.category === 'Drinks' ? 'product-img drink-img' : 'product-img'} width={96} height={96} loading="lazy" onError={() => setImageFailed(true)} /> : product.category === 'Drinks' ? <DrinkIcon id={product.id} size={size} /> : product.emoji ? <div className="product-emoji">{product.emoji}</div> : <div className="product-placeholder" aria-label="Product photo unavailable"><ImageOff size={25} /><span>Photo unavailable</span></div>}
    <div className="product-info"><h3>{product.name}</h3><p className="muted">{product.description}</p>
      {photo && <details className="photo-credit"><summary>Photo credit</summary><a href={photo.source} target="_blank" rel="noreferrer">{photo.credit}</a> · <a href={photo.license} target="_blank" rel="noreferrer">License</a></details>}
      {product.sizes && <select className="input product-size" aria-label={`${product.name} size`} value={size} onChange={e => setSize(e.target.value)}>{product.sizes.map(s => <option key={s.name}>{s.name}</option>)}</select>}
      {product.category !== 'Pizzas' && <div className="qty product-quantity"><Button variant="ghost" size="icon" title="Decrease quantity" aria-label={`Decrease ${product.name} quantity`} disabled={quantity === 1} onClick={() => setQuantity(q => q - 1)}><Minus /></Button><span>{quantity}</span><Button variant="ghost" size="icon" title="Increase quantity" aria-label={`Increase ${product.name} quantity`} disabled={quantity === 99} onClick={() => setQuantity(q => q + 1)}><Plus /></Button></div>}
      <div className="product-bottom"><span className="price">{product.category === 'Pizzas' ? 'From ' : ''}{money(price)}</span>{product.available === false ? <span className="status">Unavailable</span> : product.category === 'Pizzas' ? <Button asChild className="btn btn-small"><Link to="/customize/$id" params={{ id: product.id }}>Customize</Link></Button> : <Button className="btn btn-small" onClick={handleAdd}>Add to Cart</Button>}</div>
    </div>
  </article>;
}