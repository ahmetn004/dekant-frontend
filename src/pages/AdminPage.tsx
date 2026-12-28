import { useEffect, useState } from 'react';
import { BarChart3, Package, ShoppingCart, Users, Plus, Trash2, Upload } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { adminApi, orderApi, productApi } from '../services/api';
import { uploadImageToCloudinary } from '../services/cloudinary';
import type { AdminStats, Order, Product, ProductVariant, UserProfile } from '../types/perfume';
import { formatPrice, minPrice, statusLabel } from '../lib/format';

type Tab = 'dashboard' | 'products' | 'orders' | 'users';
const STATUSES: Order['status'][] = ['na cekanju', 'potvrdjeno', 'poslato', 'isporuceno', 'otkazano'];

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

  if (!user || user.role !== 'admin') return null;

  const newProduct = () => setEditing({
    _id: '', name: '', brand: '', slug: '', description: '', gender: 'unisex', concentration: 'EDP',
    images: [], notes: { top: [], heart: [], base: [] }, isFeatured: false, isActive: true, ratingAverage: 0, ratingCount: 0,
    variants: [{ label: 'Original 100ml', type: 'original', volumeMl: 100, price: 0, stock: 0, isActive: true }],
  });

  const tabs = [
    ['dashboard', 'Pregled', BarChart3], ['products', 'Parfemi', Package], ['orders', 'Narudžbe', ShoppingCart], ['users', 'Korisnici', Users],
  ] as const;

  return (
    <main id="main" className="admin">
      <nav className="admin-nav" aria-label="Administracija">
        <p className="admin-title">Administracija</p>
        {tabs.map(([key, label, Icon]) => (
          <button key={key} type="button" className={tab === key ? 'on' : ''} aria-current={tab === key ? 'page' : undefined} onClick={() => { setTab(key); setEditing(null); }}>
            <Icon size={17} aria-hidden="true" />{label}
          </button>
        ))}
      </nav>

      <section className="admin-content">
        {tab === 'dashboard' && (
          <>
            <h1 className="ts-title admin-h">Pregled prodaje</h1>
            {stats ? (
              <dl className="stats">
                <div><dt>Narudžbe</dt><dd>{stats.totalOrders}</dd></div>
                <div><dt>Prihod</dt><dd>{formatPrice(stats.revenue)}</dd></div>
                <div><dt>Korisnici</dt><dd>{stats.numberOfUsers}</dd></div>
                <div><dt>Parfemi</dt><dd>{stats.numberOfProducts}</dd></div>
              </dl>
            ) : <p className="muted">Statistika trenutno nije dostupna.</p>}
            {stats && Object.keys(stats.ordersByStatus ?? {}).length > 0 && (
              <div className="admin-panel">
                <h2 className="h-section">Narudžbe po statusu</h2>
                <ul className="status-bars">
                  {STATUSES.map((s) => {
                    const n = stats.ordersByStatus[s] ?? 0;
                    const pct = stats.totalOrders ? (n / stats.totalOrders) * 100 : 0;
                    return (
                      <li key={s}>
                        <span>{statusLabel[s]}</span>
                        <span className="bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
                        <strong>{n}</strong>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            <div className="admin-panel">
              <h2 className="h-section">Nizak lager bočica</h2>
              {stats?.lowStockProducts.length ? (
                <ul className="stock-list">
                  {stats.lowStockProducts.map((p) => <li key={p._id}><span>{p.name}</span><strong>{p.totalStock} kom.</strong></li>)}
                </ul>
              ) : <p className="muted">Nema upozorenja.</p>}
            </div>
          </>
        )}

        {tab === 'products' && (
          <>
            <div className="admin-head">
              <h1 className="ts-title admin-h">{editing ? (editing._id ? `Uredi: ${editing.name}` : 'Novi parfem') : 'Parfemi'}</h1>
              {!editing && <button type="button" className="btn btn-dark" onClick={newProduct}><Plus size={16} aria-hidden="true" /> Dodaj parfem</button>}
            </div>
            {editing ? (
              <ProductForm product={editing} onCancel={() => setEditing(null)} onSaved={async () => { setEditing(null); await refreshProducts(); }} />
            ) : (
              <div className="table-wrap">
                <table className="admin-table">
                  <thead><tr><th scope="col">Parfem</th><th scope="col">Brend</th><th scope="col" className="num">Od</th><th scope="col" className="num">Bočice</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Akcije</span></th></tr></thead>
                  <tbody>
                    {products.map((p) => {
                      const original = p.variants.find((v) => v.type === 'original');
                      const stock = original?.stock ?? 0;
                      return (
                        <tr key={p._id}>
                          <th scope="row">{p.name}</th>
                          <td>{p.brand}</td>
                          <td className="num">{formatPrice(minPrice(p))}</td>
                          <td className={`num ${stock === 0 ? 'warn' : ''}`}>{stock}</td>
                          <td>{p.isActive ? 'Aktivan' : 'Skriven'}</td>
                          <td className="end"><button type="button" className="btn btn-line btn-sm" onClick={() => setEditing(p)}>Uredi</button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {tab === 'orders' && (
          <>
            <h1 className="ts-title admin-h">Narudžbe</h1>
            {orders.length === 0 && <p className="muted">Nema narudžbi.</p>}
            <ul className="admin-orders">
              {orders.map((order) => (
                <li key={order._id}>
                  <div className="order-top">
                    <span className="order-id">#{order._id.slice(-8).toUpperCase()}</span>
                    <span>{typeof order.user === 'string' ? order.user : order.user.name}</span>
                    <strong>{formatPrice(order.totalPrice)}</strong>
                  </div>
                  <p>{order.items.map((i) => `${i.name} (${i.label}) × ${i.quantity}`).join(', ')}</p>
                  <p className="muted">{order.shippingAddress.fullName}, {order.shippingAddress.street}, {order.shippingAddress.city} · {order.paymentMethod === 'kartica' ? 'Kartica' : 'Pouzeće'}</p>
                  {order.note && <p className="muted">Napomena: {order.note}</p>}
                  <label className="field inline">
                    <span>Status</span>
                    <select
                      value={order.status}
                      onChange={(e) => void orderApi.updateStatus(order._id, e.target.value as Order['status']).then((updated) => setOrders((prev) => prev.map((o) => o._id === updated._id ? updated : o)))}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{statusLabel[s]}</option>)}
                    </select>
                  </label>
                </li>
              ))}
            </ul>
          </>
        )}

        {tab === 'users' && (
          <>
            <h1 className="ts-title admin-h">Korisnici</h1>
            <div className="table-wrap">
              <table className="admin-table">
                <thead><tr><th scope="col">Ime</th><th scope="col">Email</th><th scope="col">Uloga</th><th scope="col">Račun</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <th scope="row">{u.name}</th>
                      <td>{u.email}</td>
                      <td>
                        <select
                          aria-label={`Uloga za ${u.name}`}
                          value={u.role}
                          onChange={(e) => void adminApi.updateUserRole(u._id, e.target.value as 'user' | 'admin').then((updated) => setUsers((prev) => prev.map((x) => x._id === updated._id ? updated : x)))}
                        >
                          <option value="user">Kupac</option>
                          <option value="admin">Administrator</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-line btn-sm"
                          onClick={() => void adminApi.updateUserActive(u._id, !u.isActive).then((updated) => setUsers((prev) => prev.map((x) => x._id === updated._id ? updated : x)))}
                        >
                          {u.isActive === false ? 'Aktiviraj' : 'Deaktiviraj'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

function ProductForm({ product, onCancel, onSaved }: { product: Product; onCancel: () => void; onSaved: () => Promise<void> }) {
  const [form, setForm] = useState<Product>(product);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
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
    setError('');
    try {
      const urls = await Promise.all(Array.from(files).map(uploadImageToCloudinary));
      setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Slike nisu učitane.');
    } finally { setUploading(false); }
  };

  const save = async () => {
    setError('');
    if (!form.name || !form.brand || !form.slug) { setError('Naziv, brend i slug su obavezni.'); return; }
    const stock = original?.stock ?? 0;
    const normalized = { ...form, variants: form.variants.map((v) => v.type === 'dekant' ? { ...v, stock: stock > 0 ? 999 : 0 } : v) };
    try {
      setSaving(true);
      if (form._id) await productApi.update(form._id, normalized);
      else await productApi.create(normalized);
      await onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parfem nije sačuvan.');
    } finally { setSaving(false); }
  };

  const updateVariant = (index: number, patch: Partial<ProductVariant>) =>
    setForm((prev) => ({ ...prev, variants: prev.variants.map((v, i) => i === index ? { ...v, ...patch } : v) }));

  return (
    <form className="product-form" onSubmit={(e) => { e.preventDefault(); void save(); }}>
      <fieldset className="card-block">
        <legend className="h-section">Osnovno</legend>
        <div className="form-grid three">
          <label className="field"><span>Naziv</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="field"><span>Brend</span><input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} /></label>
          <label className="field"><span>Slug (adresa)</span><input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></label>
          <label className="field"><span>Za koga</span>
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Product['gender'] })}>
              <option value="muski">Muški</option><option value="zenski">Ženski</option><option value="unisex">Unisex</option>
            </select>
          </label>
          <label className="field"><span>Koncentracija</span>
            <select value={form.concentration} onChange={(e) => setForm({ ...form, concentration: e.target.value as Product['concentration'] })}>
              {['EDP', 'EDT', 'Parfem', 'EDC', 'Ostalo'].map((v) => <option key={v}>{v}</option>)}
            </select>
          </label>
          <label className="check"><input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /><span>Izdvoji na početnoj</span></label>
          <label className="field wide-all"><span>Opis</span><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
        </div>
      </fieldset>

      <fieldset className="card-block">
        <legend className="h-section">Slike</legend>
        <label className="upload-box" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void upload(e.dataTransfer.files); }}>
          <Upload size={22} aria-hidden="true" />
          <span>{uploading ? 'Učitavanje…' : 'Prevucite slike ovdje ili kliknite za odabir'}</span>
          <input type="file" accept="image/*" multiple onChange={(e) => void upload(e.target.files)} className="sr-only" />
        </label>
        {form.images.length > 0 && (
          <ul className="image-previews">
            {form.images.map((url) => (
              <li key={url}>
                <img src={url} alt="" width={96} height={120} />
                <button type="button" className="icon-btn sm" aria-label="Ukloni sliku" onClick={() => setForm({ ...form, images: form.images.filter((x) => x !== url) })}><Trash2 size={14} aria-hidden="true" /></button>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <fieldset className="card-block">
        <legend className="h-section">Note</legend>
        <p className="muted">Odvojite zarezom, npr. Bergamot, Šafran</p>
        <div className="form-grid three">
          {(['top', 'heart', 'base'] as const).map((key) => (
            <label key={key} className="field">
              <span>{key === 'top' ? 'Početne' : key === 'heart' ? 'Srce' : 'Baza'}</span>
              <input value={form.notes[key].join(', ')} onChange={(e) => setForm({ ...form, notes: { ...form.notes, [key]: e.target.value.split(',').map((v) => v.trim()).filter(Boolean) } })} />
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="card-block">
        <legend className="h-section">Cijene i lager</legend>
        {original && (
          <div className="form-grid three">
            <label className="field"><span>Bočica {original.volumeMl} ml, cijena €</span><input type="number" min={0} step="0.01" value={original.price} onChange={(e) => updateVariant(form.variants.indexOf(original), { price: Number(e.target.value) })} /></label>
            <label className="field"><span>Bočica, komada na lageru</span><input type="number" min={0} value={original.stock} onChange={(e) => setOriginalStock(Number(e.target.value))} /></label>
          </div>
        )}
        <p className="muted">Dekanti su dostupni samo dok ima bočica na lageru.</p>
        <table className="decant-table">
          <thead><tr><th scope="col">Dekant (ml)</th><th scope="col">Cijena (€)</th><th scope="col"><span className="sr-only">Ukloni</span></th></tr></thead>
          <tbody>
            {decants.map((variant) => {
              const index = form.variants.indexOf(variant);
              return (
                <tr key={`${index}-${variant._id ?? ''}`}>
                  <td><input aria-label="Mililitara" type="number" min={1} value={variant.volumeMl} onChange={(e) => updateVariant(index, { volumeMl: Number(e.target.value), label: `Dekant ${e.target.value}ml` })} /></td>
                  <td><input aria-label="Cijena u eurima" type="number" min={0} step="0.01" value={variant.price} onChange={(e) => updateVariant(index, { price: Number(e.target.value) })} /></td>
                  <td className="end"><button type="button" className="icon-btn sm" aria-label={`Ukloni dekant ${variant.volumeMl} ml`} onClick={() => setForm((prev) => ({ ...prev, variants: prev.variants.filter((_, i) => i !== index) }))}><Trash2 size={15} aria-hidden="true" /></button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <button type="button" className="btn btn-line btn-sm" onClick={() => setForm((prev) => ({ ...prev, variants: [...prev.variants, { label: 'Dekant 5ml', type: 'dekant', volumeMl: 5, price: 0, stock: original?.stock && original.stock > 0 ? 999 : 0, isActive: true }] }))}>
          <Plus size={14} aria-hidden="true" /> Dodaj veličinu dekanta
        </button>
      </fieldset>

      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn-line" onClick={onCancel}>Odustani</button>
        <button type="submit" className="btn btn-dark" disabled={uploading || saving}>{saving ? 'Čuvanje…' : 'Sačuvaj parfem'}</button>
      </div>
    </form>
  );
}
