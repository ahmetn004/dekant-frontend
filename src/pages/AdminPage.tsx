import { useEffect, useState } from 'react';
import { BarChart3, Package, ShoppingCart, Users, Plus, Trash2, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { adminApi, orderApi, productApi } from '../services/api';
import { uploadImageToCloudinary } from '../services/cloudinary';
import type { AdminStats, Order, Product, ProductVariant, UserProfile } from '../types/perfume';

type Tab = 'dashboard' | 'products' | 'orders' | 'users';

export function AdminPage() {
  const { user, products, refreshProducts } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('dashboard');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [editing, setEditing] = useState<Product | null>(null);

  useEffect(() => {
    if (user && user.role !== 'admin') navigate('/');
  }, [user, navigate]);

  useEffect(() => {
    if (user?.role === 'admin') {
      void adminApi.getStats().then(setStats).catch(() => setStats(null));
      void orderApi.listAll().then(setOrders).catch(() => setOrders([]));
      void adminApi.listUsers().then(setUsers).catch(() => setUsers([]));
    }
  }, [user]);

  if (!user) return null;
  if (user.role !== 'admin') return null;

  const newProduct = () => setEditing({
    _id: '', name: '', brand: '', slug: '', description: '', gender: 'unisex', concentration: 'EDP',
    images: [], notes: { top: [], heart: [], base: [] }, isFeatured: false, isActive: true, ratingAverage: 0, ratingCount: 0,
    variants: [{ label: 'Original 100ml', type: 'original', volumeMl: 100, price: 0, stock: 0, isActive: true }],
  });

  return (
    <main className="admin-page">
      <aside className="admin-nav"><h2>Administracija</h2>{([
        ['dashboard', 'Pregled', BarChart3], ['products', 'Parfemi', Package], ['orders', 'Narudžbe', ShoppingCart], ['users', 'Korisnici', Users],
      ] as const).map(([key, label, Icon]) => <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}><Icon size={17} />{label}</button>)}</aside>
      <section className="admin-content">
        {tab === 'dashboard' && <><div className="admin-heading"><p className="eyebrow">STATISTIKA</p><h1>Pregled prodaje</h1></div>{stats ? <div className="stat-grid"><article><ShoppingCart /><small>Ukupno narudžbi</small><strong>{stats.totalOrders}</strong></article><article><BarChart3 /><small>Ukupan prihod</small><strong>€ {stats.revenue.toFixed(2)}</strong></article><article><Users /><small>Korisnici</small><strong>{stats.numberOfUsers}</strong></article><article><Package /><small>Parfemi</small><strong>{stats.numberOfProducts}</strong></article></div> : <p className="muted">Statistika nije dostupna.</p>}<div className="admin-panel"><h3>Nizak lager</h3>{stats?.lowStockProducts.map((p) => <div className="stock-row" key={p._id}><span>{p.name}</span><b>{p.totalStock} kom.</b></div>) ?? <p className="muted">Nema upozorenja.</p>}</div></>}
        {tab === 'products' && <><div className="admin-heading split"><div><p className="eyebrow">INVENTAR</p><h1>Parfemi</h1></div><button className="primary" onClick={newProduct}><Plus size={16} /> Dodaj parfem</button></div>{editing ? <ProductForm product={editing} onCancel={() => setEditing(null)} onSaved={async () => { setEditing(null); await refreshProducts(); }} /> : <div className="admin-table"><table><thead><tr><th>Parfem</th><th>Brend</th><th>Od</th><th>Lager</th><th>Status</th><th /></tr></thead><tbody>{products.map((p) => { const original = p.variants.find((v) => v.type === 'original'); return <tr key={p._id}><td><strong>{p.name}</strong></td><td>{p.brand}</td><td>€ {Math.min(...p.variants.map((v) => v.price)).toFixed(2)}</td><td>{original?.stock ?? 0}</td><td>{p.isActive ? 'Aktivan' : 'Neaktivan'}</td><td><button onClick={() => setEditing(p)}>Uredi</button></td></tr>; })}</tbody></table></div>}</>}
        {tab === 'orders' && <><div className="admin-heading"><p className="eyebrow">PRODAJA</p><h1>Narudžbe</h1></div><div className="order-admin-list">{orders.map((order) => <article key={order._id}><div><strong>#{order._id.slice(-8).toUpperCase()}</strong><span>{typeof order.user === 'string' ? order.user : order.user.name}</span></div><p>{order.items.map((i) => `${i.name} (${i.label}) × ${i.quantity}`).join(', ')}</p><p>{order.shippingAddress.fullName}, {order.shippingAddress.street}, {order.shippingAddress.city}</p><b>€ {order.totalPrice.toFixed(2)}</b><select value={order.status} onChange={(e) => void orderApi.updateStatus(order._id, e.target.value as Order['status']).then((updated) => setOrders((prev) => prev.map((o) => o._id === updated._id ? updated : o)))}><option>na cekanju</option><option>potvrdjeno</option><option>poslato</option><option>isporuceno</option><option>otkazano</option></select></article>)}</div></>}
        {tab === 'users' && <><div className="admin-heading"><p className="eyebrow">NALOGI</p><h1>Korisnici</h1></div><div className="admin-table"><table><thead><tr><th>Ime</th><th>Email</th><th>Uloga</th><th>Nalog</th></tr></thead><tbody>{users.map((u) => <tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td><select value={u.role} onChange={(e) => void adminApi.updateUserRole(u._id, e.target.value as 'user' | 'admin').then((updated) => setUsers((prev) => prev.map((x) => x._id === updated._id ? updated : x))) }><option value="user">user</option><option value="admin">admin</option></select></td><td><button onClick={() => void adminApi.updateUserActive(u._id, !u.isActive).then((updated) => setUsers((prev) => prev.map((x) => x._id === updated._id ? updated : x))) }>{u.isActive === false ? 'Aktiviraj' : 'Deaktiviraj'}</button></td></tr>)}</tbody></table></div></>}
      </section>
    </main>
  );
}

function ProductForm({ product, onCancel, onSaved }: { product: Product; onCancel: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState<Product>(product);
  const [uploading, setUploading] = useState(false);
  const original = form.variants.find((v) => v.type === 'original');
  const decants = form.variants.filter((v) => v.type === 'dekant');

  const setOriginalStock = (stock: number) => setForm((prev) => ({
    ...prev,
    variants: prev.variants.map((v) => v.type === 'original'
      ? { ...v, stock }
      : v.type === 'dekant'
        ? { ...v, stock: stock > 0 ? 999 : 0 }
        : v),
  }));

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls = await Promise.all(Array.from(files).map(uploadImageToCloudinary));
      setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
    } finally { setUploading(false); }
  };

  const save = async () => {
    const stock = original?.stock ?? 0;
    const normalized = { ...form, variants: form.variants.map((v) => v.type === 'dekant' ? { ...v, stock: stock > 0 ? 999 : 0 } : v) };
    if (form._id) await productApi.update(form._id, normalized);
    else await productApi.create(normalized);
    await onSaved();
  };

  const updateVariant = (index: number, patch: Partial<ProductVariant>) => setForm((prev) => ({ ...prev, variants: prev.variants.map((v, i) => i === index ? { ...v, ...patch } : v) }));

  return (
    <div className="product-form">
      <div className="form-grid">
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Naziv parfema" />
        <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="Brend" />
        <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Slug" />
        <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Product['gender'] })}><option value="muski">Muški</option><option value="zenski">Ženski</option><option value="unisex">Unisex</option></select>
        <select value={form.concentration} onChange={(e) => setForm({ ...form, concentration: e.target.value as Product['concentration'] })}>{['EDP', 'EDT', 'Parfem', 'EDC', 'Ostalo'].map((v) => <option key={v}>{v}</option>)}</select>
        <label className="check-inline"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /> Istaknuto</label>
        <textarea className="wide" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Opis" />
      </div>
      <div className="upload-box" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void upload(e.dataTransfer.files); }}>
        <Upload /><span>{uploading ? 'Učitavanje...' : 'Prevucite slike ili kliknite za odabir'}</span><input type="file" accept="image/*" multiple onChange={(e) => void upload(e.target.files)} />
      </div>
      <div className="image-previews">{form.images.map((url) => <div key={url}><img src={url} alt="" /><button onClick={() => setForm({ ...form, images: form.images.filter((x) => x !== url) })}><Trash2 size={14} /></button></div>)}</div>
      <div className="notes-form">{(['top', 'heart', 'base'] as const).map((key) => <label key={key}>{key === 'top' ? 'Početne note' : key === 'heart' ? 'Srcane note' : 'Osnovne note'}<input value={form.notes[key].join(', ')} onChange={(e) => setForm({ ...form, notes: { ...form.notes, [key]: e.target.value.split(',').map((v) => v.trim()).filter(Boolean) } })} /></label>)}</div>
      {original && <div className="original-form"><h3>Cijela bočica</h3><label>Cijena € <input type="number" value={original.price} onChange={(e) => updateVariant(form.variants.indexOf(original), { price: Number(e.target.value) })} /></label><label>Lager <input type="number" value={original.stock} onChange={(e) => setOriginalStock(Number(e.target.value))} /></label></div>}
      <div className="decant-form"><div><h3>Dekanti</h3><button onClick={() => setForm((prev) => ({ ...prev, variants: [...prev.variants, { label: 'Dekant 5ml', type: 'dekant', volumeMl: 5, price: 0, stock: original?.stock && original.stock > 0 ? 999 : 0, isActive: true }] }))}><Plus size={14} /> Dodaj militražu</button></div>
        {decants.map((variant) => { const index = form.variants.indexOf(variant); return <div className="decant-row" key={`${index}-${variant.volumeMl}`}><input type="number" value={variant.volumeMl} onChange={(e) => updateVariant(index, { volumeMl: Number(e.target.value), label: `Dekant ${e.target.value}ml` })} /><input type="number" value={variant.price} onChange={(e) => updateVariant(index, { price: Number(e.target.value) })} /><span>€</span><button onClick={() => setForm((prev) => ({ ...prev, variants: prev.variants.filter((_, i) => i !== index) }))}><Trash2 size={15} /></button></div>; })}
      </div>
      <div className="form-actions"><button className="secondary" onClick={onCancel}>Odustani</button><button className="primary" disabled={uploading} onClick={() => void save()}>Sačuvaj parfem</button></div>
    </div>
  );
}
