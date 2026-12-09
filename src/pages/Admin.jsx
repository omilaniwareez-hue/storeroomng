import { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';
import { Link, useNavigate } from 'react-router-dom';

export default function Admin() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState('add-product');

  // Product State
  const [formData, setFormData] = useState({
    name: '', price: '', category: "Women's Bags", 
    is_new: false, is_best_seller: false, deadline: '',
    description: '', sizes: '', colors: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [existingImage, setExistingImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Orders State
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [pendingStatus, setPendingStatus] = useState({});

  // Discounts State
  const [discounts, setDiscounts] = useState([]);
  const [newCode, setNewCode] = useState('');
  const [newPct, setNewPct] = useState('');
  const [loadingDiscounts, setLoadingDiscounts] = useState(false);

  const categories = [
    "Women's Bags", "Men's Bags", "Sneakers", "Heels & Sandals", 
    "T-shirts", "Jeans & Trousers", "Vintage Shirts", "Jewelry & Accessories", 
    "Perfumes", "Home Accessories", "Fashion Combos", "Fabrics"
  ];

  const naira = (amount) => new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) navigate('/login');
      else if (session.user.user_metadata.role !== 'admin') {
        alert("Access Denied.");
        navigate('/');
      } else {
        setSession(session);
        setIsCheckingAuth(false);
      }
    });
  }, [navigate]);

  useEffect(() => {
    if (activeTab === 'manage-products') fetchProducts();
    if (activeTab === 'orders') fetchOrders();
    if (activeTab === 'discounts') fetchDiscounts();
  }, [activeTab]);

  const fetchProducts = async () => {
    setLoadingProducts(true);
    const { data } = await supabase.from('products').select('*').order('created_at', { ascending: false });
    if (data) setProducts(data);
    setLoadingProducts(false);
  };

  const fetchOrders = async () => {
    setLoadingOrders(true);
    // LIMIT TO 50 MOST RECENT ORDERS SO THE PAGE STAYS FAST
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
      
    if (data) setOrders(data);
    if (error) console.error("Error fetching orders:", error);
    setLoadingOrders(false);
  };

  const fetchDiscounts = async () => {
    setLoadingDiscounts(true);
    const { data } = await supabase.from('discounts').select('*').order('code', { ascending: true });
    if (data) setDiscounts(data);
    setLoadingDiscounts(false);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    let imageUrl = existingImage;
    if (imageFile) {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('product-images').upload(fileName, imageFile);
      if (uploadError) { setMessage(`Image Error: ${uploadError.message}`); setLoading(false); return; }
      const { data: urlData } = supabase.storage.from('product-images').getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    if (!imageUrl) { setMessage("Please upload an image."); setLoading(false); return; }

    const sizesArray = formData.sizes ? formData.sizes.split(',').map(s => s.trim()) : null;
    const colorsArray = formData.colors ? formData.colors.split(',').map(c => c.trim()) : null;

    const payload = {
      name: formData.name, price: Number(formData.price), category: formData.category,
      image: imageUrl, is_new: formData.is_new, is_best_seller: formData.is_best_seller,
      deadline: formData.deadline || null, description: formData.description,
      sizes: sizesArray, colors: colorsArray
    };

    let error;
    if (editingId) { ({ error } = await supabase.from('products').update(payload).eq('id', editingId)); }
    else { ({ error } = await supabase.from('products').insert([payload])); }

    if (error) setMessage(`Error: ${error.message}`);
    else { setMessage(editingId ? 'Product updated!' : 'Product added!'); resetForm(); }
    setLoading(false);
  };

  const resetForm = () => {
    setFormData({ name: '', price: '', category: "Women's Bags", is_new: false, is_best_seller: false, deadline: '', description: '', sizes: '', colors: '' });
    setImageFile(null); setExistingImage(''); setEditingId(null);
    if (activeTab === 'manage-products') fetchProducts();
  };

  const handleEditClick = (product) => {
    setFormData({
      name: product.name, price: product.price, category: product.category,
      is_new: product.is_new, is_best_seller: product.is_best_seller,
      deadline: product.deadline ? new Date(product.deadline).toISOString().slice(0, 16) : '',
      description: product.description || '',
      sizes: product.sizes ? product.sizes.join(', ') : '',
      colors: product.colors ? product.colors.join(', ') : ''
    });
    setExistingImage(product.image); setImageFile(null); setEditingId(product.id); setActiveTab('add-product');
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm("Delete this product permanently?")) return;
    await supabase.from('products').delete().eq('id', id);
    fetchProducts();
  };

  const updateOrderStatus = async (id) => {
    const newStatus = pendingStatus[id];
    if (!newStatus) return; 
    await supabase.from('orders').update({ status: newStatus }).eq('id', id);
    setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
    setPendingStatus(prev => ({ ...prev, [id]: '' }));
  };

  // DISCOUNT FUNCTIONS
  const handleAddDiscount = async (e) => {
    e.preventDefault();
    if (!newCode || !newPct) return;
    
    const { error } = await supabase.from('discounts').insert([{
      code: newCode.toUpperCase().trim(),
      percentage: Number(newPct),
      active: true
    }]);

    if (error) alert(error.message);
    else { setNewCode(''); setNewPct(''); fetchDiscounts(); }
  };

  const toggleDiscount = async (code, currentStatus) => {
    await supabase.from('discounts').update({ active: !currentStatus }).eq('code', code);
    fetchDiscounts();
  };

  const deleteDiscount = async (code) => {
    if (!confirm("Delete this discount code?")) return;
    await supabase.from('discounts').delete().eq('code', code);
    fetchDiscounts();
  };

  if (isCheckingAuth) return <div className="p-20 text-center font-display text-2xl">Verifying Admin Access...</div>;
  if (!session) return null;

  return (
    <div className="min-h-screen bg-cream p-4 md:p-8 flex justify-center items-start pt-10 md:pt-20 font-sans">
      <div className="bg-white border border-espresso/10 w-full max-w-5xl overflow-hidden">
        
        <div className="bg-espresso p-6 flex flex-col md:flex-row justify-between items-center text-cream gap-4">
          <h1 className="text-2xl font-display tracking-[-0.02em]">StoreroomNG Admin</h1>
          <div className="flex gap-6 items-center text-[10px] font-semibold uppercase tracking-[0.16em]">
            <Link to="/" className="hover:text-clay transition">← Back to Store</Link>
            <button onClick={async () => { await supabase.auth.signOut(); navigate('/login'); }} className="text-cream/60 hover:text-cream transition">Logout</button>
          </div>
        </div>

        <div className="flex border-b border-espresso/10 overflow-x-auto no-scrollbar">
          <button onClick={() => { setActiveTab('add-product'); if(editingId) resetForm(); }} className={`flex-1 py-4 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap transition border-b-2 ${activeTab === 'add-product' ? 'border-clay text-espresso' : 'border-transparent text-stone hover:text-espresso'}`}>
            {editingId ? 'Edit Product' : 'Add Product'}
          </button>
          <button onClick={() => setActiveTab('manage-products')} className={`flex-1 py-4 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap transition border-b-2 ${activeTab === 'manage-products' ? 'border-clay text-espresso' : 'border-transparent text-stone hover:text-espresso'}`}>
            Products
          </button>
          <button onClick={() => setActiveTab('orders')} className={`flex-1 py-4 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap transition border-b-2 ${activeTab === 'orders' ? 'border-clay text-espresso' : 'border-transparent text-stone hover:text-espresso'}`}>
            Orders
          </button>
          <button onClick={() => setActiveTab('discounts')} className={`flex-1 py-4 px-4 text-[10px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap transition border-b-2 ${activeTab === 'discounts' ? 'border-clay text-espresso' : 'border-transparent text-stone hover:text-espresso'}`}>
            Discounts
          </button>
        </div>

        <div className="p-6 md:p-8">
          
          {activeTab === 'add-product' && (
            <div>
              {message && <div className={`p-3 mb-6 text-sm font-medium border-l-2 ${message.includes('Error') || message.includes('Please') ? 'bg-clay/10 border-clay text-clay' : 'bg-sage/10 border-sage text-sage'}`}>{message}</div>}
              <form onSubmit={handleSaveProduct} className="space-y-6 max-w-2xl">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Product Name</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Price (₦)</label>
                    <input required type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Category</label>
                    <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso">
                      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Product Image</label>
                  {existingImage && !imageFile && (
                    <div className="mb-3 flex items-center gap-4">
                      <img src={existingImage} alt="Current" className="w-16 h-16 object-cover border border-espresso/10" />
                      <span className="text-xs text-stone">Current image</span>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Description</label>
                  <textarea required rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso"></textarea>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Sizes (Comma separated)</label>
                    <input type="text" value={formData.sizes} onChange={e => setFormData({...formData, sizes: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" placeholder="e.g. S, M, L, XL" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Colors (Comma separated)</label>
                    <input type="text" value={formData.colors} onChange={e => setFormData({...formData, colors: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" placeholder="e.g. Black, White, Red" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Deadline (Optional)</label>
                  <input type="datetime-local" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" />
                </div>
                <div className="flex gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-espresso"><input type="checkbox" checked={formData.is_new} onChange={e => setFormData({...formData, is_new: e.target.checked})} className="w-4 h-4 accent-clay" />New Arrival</label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm text-espresso"><input type="checkbox" checked={formData.is_best_seller} onChange={e => setFormData({...formData, is_best_seller: e.target.checked})} className="w-4 h-4 accent-clay" />Best Seller</label>
                </div>
                <div className="flex flex-col md:flex-row gap-4 mt-6">
                  <button disabled={loading} type="submit" className="btn px-8 py-3.5">{loading ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}</button>
                  {editingId && <button type="button" onClick={resetForm} className="btn-ghost px-8 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em]">Cancel</button>}
                </div>
              </form>
            </div>
          )}

          {activeTab === 'manage-products' && (
            <div>
              {loadingProducts ? <p className="text-stone">Loading...</p> : products.length === 0 ? <p className="text-stone">No products yet.</p> : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {products.map(product => (
                    <div key={product.id} className="border border-espresso/10 p-4 flex gap-4 items-center">
                      <img src={product.image} alt={product.name} className="w-16 h-16 object-cover" />
                      <div className="flex-1">
                        <p className="font-display text-lg text-espresso truncate">{product.name}</p>
                        <p className="text-[11px] font-semibold tracking-[0.1em] text-stone mt-1">{naira(product.price)}</p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <button onClick={() => handleEditClick(product)} className="text-[10px] font-semibold uppercase tracking-[0.16em] text-clay hover:underline">Edit</button>
                        <button onClick={() => handleDeleteProduct(product.id)} className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone hover:text-espresso">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              {loadingOrders ? <p className="text-stone">Loading...</p> : orders.length === 0 ? <p className="text-stone text-center py-10">No orders yet.</p> : (
                <div className="space-y-6">
                  {orders.map(order => (
                    <div key={order.id} className="border border-espresso/10 p-5 hover:shadow-md transition">
                      <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4 border-b border-espresso/10 pb-3">
                        <div>
                          <p className="font-display text-xl text-espresso">{order.customer_name}</p>
                          <p className="text-stone text-sm">{order.phone}</p>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone mt-1">ID: {order.order_ref} | {new Date(order.created_at).toLocaleDateString()}</p>
                        </div>
                        <div className="text-left md:text-right w-full md:w-auto">
                          <p className="font-display text-xl text-espresso mb-2">{naira(order.total_price)}</p>
                          <div className="mb-3">
                            <span className="px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] border border-espresso/20 text-espresso">{order.status}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <select value={pendingStatus[order.id] || order.status} onChange={(e) => setPendingStatus({ ...pendingStatus, [order.id]: e.target.value })} className="p-2 text-[10px] font-semibold uppercase tracking-[0.16em] border border-espresso/20 bg-transparent text-espresso outline-none">
                              <option value="Pending">Pending</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Dispatched">Dispatched</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                            <button onClick={() => updateOrderStatus(order.id)} className="btn py-2 px-4 text-[10px]">Update</button>
                          </div>
                        </div>
                      </div>
                      <ul className="text-sm text-stone space-y-1">
                        {order.items.map((item, i) => <li key={i} className="flex justify-between border-b border-espresso/5 pb-1"><span>{item.name}</span><span>{naira(item.price)}</span></li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'discounts' && (
            <div className="max-w-2xl">
              <h2 className="text-2xl font-display text-espresso mb-6">Discount Codes</h2>
              
              <form onSubmit={handleAddDiscount} className="flex gap-4 items-end mb-10 border-b border-espresso/10 pb-6">
                <div className="flex-1">
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">Code</label>
                  <input required type="text" value={newCode} onChange={e => setNewCode(e.target.value)} placeholder="e.g. XMAS20" className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm uppercase text-espresso outline-none focus:border-espresso" />
                </div>
                <div className="w-32">
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso mb-2">% Off</label>
                  <input required type="number" min="1" max="99" value={newPct} onChange={e => setNewPct(e.target.value)} placeholder="20" className="w-full border-b border-espresso/30 bg-transparent py-2 text-sm text-espresso outline-none focus:border-espresso" />
                </div>
                <button type="submit" className="btn px-6 py-3 h-[42px]">Add</button>
              </form>

              {loadingDiscounts ? <p className="text-stone">Loading...</p> : (
                <div className="space-y-4">
                  {discounts.map(d => (
                    <div key={d.code} className="flex items-center justify-between border-b border-espresso/10 pb-4">
                      <div>
                        <p className="font-display text-lg text-espresso">{d.code}</p>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-stone">{d.percentage}% off</p>
                      </div>
                      <div className="flex gap-4 items-center">
                        <button onClick={() => toggleDiscount(d.code, d.active)} className={`text-[10px] font-semibold uppercase tracking-[0.16em] px-3 py-1 border ${d.active ? 'border-sage text-sage bg-sage/10' : 'border-stone text-stone'}`}>
                          {d.active ? 'Active' : 'Disabled'}
                        </button>
                        <button onClick={() => deleteDiscount(d.code)} className="text-[10px] font-semibold uppercase tracking-[0.16em] text-clay hover:underline">Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}