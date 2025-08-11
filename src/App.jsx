import React, { useMemo, useState } from "react";

// Prototype: Inventory Monitoring System for Nusantara Brew
// Focus area: Pemantauan stok logistik (as required by the brief)
// Notes: Single-file prototype with mock data, basic flows (record sale, record purchase, create PO),
// low-stock alerts, search/filter, and simple metrics.

const sampleItems = [
  { id: 1, sku: "NB-AR-250", name: "Arabica Beans 250g", category: "Beans", unit: "pack", price: 55000, stock: 28, minStock: 30, supplier: "PT Kopi Sejahtera" },
  { id: 2, sku: "NB-RB-250", name: "Robusta Beans 250g", category: "Beans", unit: "pack", price: 45000, stock: 42, minStock: 25, supplier: "PT Robusta Makmur" },
  { id: 3, sku: "NB-DB-10", name: "Drip Bag Nusantara (10 pcs)", category: "Drip Bag", unit: "box", price: 70000, stock: 12, minStock: 20, supplier: "CV Nusantara Pack" },
  { id: 4, sku: "NB-CUP-12", name: "Paper Cup 12oz", category: "Packaging", unit: "sleeve", price: 25000, stock: 9, minStock: 15, supplier: "UD Prima Pack" },
  { id: 5, sku: "NB-MILK-1L", name: "UHT Milk 1L", category: "Ingredients", unit: "carton", price: 18000, stock: 20, minStock: 18, supplier: "PT Susu Murni" },
  { id: 6, sku: "NB-SYR-750", name: "Caramel Syrup 750ml", category: "Ingredients", unit: "bottle", price: 65000, stock: 7, minStock: 10, supplier: "PT Rasa Manis" },
];

function classNames(...c) { return c.filter(Boolean).join(" "); }
function formatIDR(n){return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n)}

export default function App(){
  const [items, setItems] = useState(sampleItems);
  const [q, setQ] = useState("");
  const [toast, setToast] = useState("");

  const [modal, setModal] = useState(null); // { type: 'sell'|'receive'|'po', item }
  const [qty, setQty] = useState(1);

  const filtered = useMemo(()=>{
    const s = q.trim().toLowerCase();
    if(!s) return items;
    return items.filter(it => [it.sku, it.name, it.category].join(" ").toLowerCase().includes(s));
  },[q, items]);

  const lowStock = useMemo(()=> items.filter(it => it.stock <= it.minStock), [items]);
  const metrics = useMemo(()=>{
    const totalSKU = items.length;
    const totalStock = items.reduce((a,b)=>a+b.stock,0);
    const lowCount = lowStock.length;
    const inventoryValue = items.reduce((a,b)=> a + (b.stock * b.price), 0);
    return { totalSKU, totalStock, lowCount, inventoryValue };
  }, [items, lowStock]);

  function closeModal(){ setModal(null); setQty(1); }

  function commit(){
    if(!modal) return;
    const { type, item } = modal;
    const n = parseInt(qty,10) || 0;
    if(n <= 0){ setToast("Kuantitas harus > 0"); return; }

    setItems(prev => prev.map(it => {
      if(it.id !== item.id) return it;
      if(type === 'sell') return { ...it, stock: Math.max(0, it.stock - n) };
      if(type === 'receive') return { ...it, stock: it.stock + n };
      return it;
    }));

    if(type === 'sell') setToast(`Penjualan dicatat: -${n} ${item.unit} • ${item.name}`);
    if(type === 'receive') setToast(`Penerimaan stok: +${n} ${item.unit} • ${item.name}`);
    if(type === 'po') setToast(`PO dibuat ke ${item.supplier} untuk ${n} ${item.unit} • ${item.name}`);

    closeModal();
  }

  function createPO(item){
    setModal({ type: 'po', item });
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-amber-500 grid place-content-center text-white font-bold">NB</div>
            <div>
              <h1 className="text-xl font-semibold">Nusantara Brew — Inventory Monitor</h1>
              <p className="text-sm text-gray-500">Prototype • Pemantauan stok logistik</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2">
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Cari SKU/Nama/Kategori" className="px-3 py-2 rounded-xl border w-72 focus:outline-none focus:ring" />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Metrics */}
        <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard title="Total SKU" value={metrics.totalSKU} subtitle="Item terdaftar"/>
          <MetricCard title="Total Stok" value={metrics.totalStock} subtitle="Semua unit"/>
          <MetricCard title="Low Stock" value={metrics.lowCount} subtitle="Perlu restock" highlight/>
          <MetricCard title="Nilai Persediaan" value={formatIDR(metrics.inventoryValue)} subtitle="Estimasi"/>
        </section>

        {/* Alerts */}
        <section className="mt-6">
          <div className="bg-white rounded-2xl shadow-sm p-4 border">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Peringatan Low Stock</h2>
              <span className="text-sm text-gray-500">{lowStock.length} item</span>
            </div>
            {lowStock.length === 0 ? (
              <p className="text-sm text-gray-500">Semua stok aman.</p>
            ) : (
              <ul className="grid md:grid-cols-2 gap-3">
                {lowStock.map(it => (
                  <li key={it.id} className="border rounded-xl p-3 flex items-center justify-between">
                    <div>
                      <p className="font-medium">{it.name}</p>
                      <p className="text-xs text-gray-500">SKU {it.sku} • Stok {it.stock}/{it.minStock} • Supplier: {it.supplier}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={()=> setModal({type:'receive', item: it})} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-sm">Terima</button>
                      <button onClick={()=> createPO(it)} className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-sm">Buat PO</button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Table */}
        <section className="mt-6">
          <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
            <div className="px-4 py-3 border-b flex items-center gap-3">
              <h2 className="text-lg font-semibold">Daftar Persediaan</h2>
              <div className="md:hidden ml-auto">
                <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Cari..." className="px-3 py-2 rounded-xl border w-48 focus:outline-none focus:ring" />
              </div>
            </div>
            <div className="overflow-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-gray-50">
                  <tr className="text-left">
                    <Th>SKU</Th>
                    <Th>Produk</Th>
                    <Th>Kategori</Th>
                    <Th className="text-right">Stok</Th>
                    <Th className="text-right">Min</Th>
                    <Th>Unit</Th>
                    <Th className="text-right">Harga</Th>
                    <Th className="text-right">Aksi</Th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(it => (
                    <tr key={it.id} className="border-t hover:bg-amber-50/40">
                      <Td>{it.sku}</Td>
                      <Td>
                        <div className="font-medium">{it.name}</div>
                        <div className="text-xs text-gray-500">Supplier: {it.supplier}</div>
                      </Td>
                      <Td>{it.category}</Td>
                      <Td className="text-right">
                        <span className={classNames("px-2 py-1 rounded-lg text-xs",
                          it.stock <= it.minStock ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700"
                        )}>{it.stock}</span>
                      </Td>
                      <Td className="text-right">{it.minStock}</Td>
                      <Td>{it.unit}</Td>
                      <Td className="text-right">{formatIDR(it.price)}</Td>
                      <Td className="text-right">
                        <div className="flex gap-2 justify-end">
                          <button onClick={()=> setModal({type:'sell', item: it})} className="px-3 py-1.5 rounded-xl bg-gray-800 text-white">Jual</button>
                          <button onClick={()=> setModal({type:'receive', item: it})} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white">Terima</button>
                        </div>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="py-8 text-xs text-gray-500 text-center">
          Prototype ini mencontohkan alur dasar: lihat stok → deteksi low-stock → penerimaan → pembuatan PO → pencatatan penjualan.
        </footer>
      </main>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-20 bg-black/40 grid place-items-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-5 shadow-xl">
            <h3 className="text-lg font-semibold mb-1">
              {modal.type === 'sell' && 'Catat Penjualan'}
              {modal.type === 'receive' && 'Catat Penerimaan Stok'}
              {modal.type === 'po' && 'Buat Purchase Order'}
            </h3>
            <p className="text-sm text-gray-500 mb-4">{modal.item.name} — SKU {modal.item.sku}</p>
            <div className="space-y-3">
              <label className="block text-sm">Kuantitas
                <input type="number" min={1} value={qty} onChange={e=>setQty(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2"/>
              </label>
              {modal.type === 'po' && (
                <div className="text-xs text-gray-500">Supplier: {modal.item.supplier}</div>
              )}
            </div>
            <div className="mt-5 flex gap-2 justify-end">
              <button onClick={closeModal} className="px-4 py-2 rounded-xl border">Batal</button>
              <button onClick={commit} className="px-4 py-2 rounded-xl bg-amber-600 text-white">Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 bg-gray-900 text-white px-4 py-2 rounded-xl shadow-lg">
          <div className="flex items-center gap-3">
            <span>{toast}</span>
            <button onClick={()=>setToast("")} className="ml-2 text-xs underline">Tutup</button>
          </div>
        </div>
      )}
    </div>
  );
}

function MetricCard({ title, value, subtitle, highlight }){
  return (
    <div className={classNames("rounded-2xl border bg-white p-4 shadow-sm", highlight && "ring-2 ring-red-300") }>
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-2xl font-semibold mt-1">{value}</div>
      {subtitle && <div className="text-xs text-gray-400 mt-1">{subtitle}</div>}
    </div>
  )
}

function Th({ children, className }){ return <th className={classNames("px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500", className)}>{children}</th>; }
function Td({ children, className }){ return <td className={classNames("px-4 py-3 align-top", className)}>{children}</td>; }