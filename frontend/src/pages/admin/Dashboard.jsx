import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee, ShoppingCart, Users, Package, AlertTriangle,
  TrendingUp, ArrowRight, Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from 'recharts';
import { adminService } from '../../services/adminService.js';
import { formatINR, formatDate, capitalize } from '../../utils/format.js';
import StatCard from '../../components/admin/StatCard.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import Loader from '../../components/common/Loader.jsx';

const statusColors = ['#7B263A', '#D9A5A8', '#D4AF72', '#A65F6C', '#F8E7E9'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(14);

  useEffect(() => {
    setLoading(true);
    adminService.getDashboard(days)
      .then((d) => setData(d))
      .catch((err) => toast.error(err?.message || 'Unable to load dashboard'))
      .finally(() => setLoading(false));
  }, [days]);

  if (loading || !data) return <Loader full message="Loading dashboard..." />;

  const { stats, revenueAnalytics, recentOrders, lowStockProducts, topProducts, orderStatusCounts } = data;
  const statusData = Object.entries(orderStatusCounts || {}).map(([name, count]) => ({ name: capitalize(name), count }));

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-rosegold">Overview</p>
          <h1 className="mt-1 font-display text-3xl text-cocoa">Admin Dashboard</h1>
        </div>
        <div className="flex items-center gap-2">
          {[7, 14, 30].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDays(d)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                days === d ? 'bg-cocoa text-white' : 'border border-blush-100 bg-white text-cocoa-muted hover:text-cocoa'
              }`}
            >
              {d} Days
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Sales" value={formatINR(stats.totalSales)} sublabel="Excluding cancelled orders" icon={IndianRupee} />
        <StatCard label="Total Orders" value={stats.totalOrders} sublabel={`${stats.paidOrders} paid orders`} icon={ShoppingCart} accent="cocoa" />
        <StatCard label="Total Customers" value={stats.totalCustomers} sublabel="Registered accounts" icon={Users} accent="emerald" />
        <StatCard label="Total Products" value={stats.totalProducts} sublabel={`${lowStockProducts.length} low stock`} icon={Package} accent="amber" />
      </div>

      {/* Charts */}
      <div className="mt-7 grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card lg:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-xl text-cocoa">Revenue Analytics</h2>
              <p className="text-xs text-cocoa-muted">Daily sales over the last {days} days</p>
            </div>
            <TrendingUp className="h-5 w-5 text-rosegold" />
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueAnalytics} margin={{ top: 5, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D9A5A8" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#D9A5A8" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F8E7E9" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8C5B69' }} tickFormatter={(d) => d.slice(5)} />
                <YAxis tick={{ fontSize: 10, fill: '#8C5B69' }} tickFormatter={(v) => `₹${v}`} />
                <Tooltip
                  formatter={(value) => [formatINR(value), 'Revenue']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #F8E7E9', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#D4AF72" strokeWidth={2.5} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
          <h2 className="font-display text-xl text-cocoa">Orders by Status</h2>
          <p className="text-xs text-cocoa-muted">Current order pipeline</p>
          <div className="mt-5 h-64">
            {statusData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F8E7E9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#8C5B69' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#8C5B69' }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #F8E7E9', fontSize: 12 }} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {statusData.map((entry, i) => (
                      <Cell key={entry.name} fill={statusColors[i % statusColors.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="pt-16 text-center text-sm text-cocoa-muted">No orders yet</p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-3">
        {/* Recent orders */}
        <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl text-cocoa">Recent Orders</h2>
            <Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-rosegold hover:underline">
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-blush-100 text-[10px] uppercase tracking-wider text-cocoa-muted">
                  <th className="pb-3 font-semibold">Order</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 text-right font-semibold">Total</th>
                  <th className="pb-3 text-right font-semibold"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blush-50">
                {recentOrders.map((o) => (
                  <tr key={o._id} className="hover:bg-blush-50/40">
                    <td className="py-3 font-semibold text-cocoa">{o.orderNumber}</td>
                    <td className="py-3 text-cocoa-light">{o.shippingAddress?.fullName || o.user?.name || '—'}</td>
                    <td className="py-3 text-cocoa-muted">{formatDate(o.createdAt)}</td>
                    <td className="py-3"><StatusBadge status={o.orderStatus} /></td>
                    <td className="py-3 text-right font-semibold text-cocoa">{formatINR(o.total)}</td>
                    <td className="py-3 text-right">
                      <Link to="/admin/orders" className="text-rosegold hover:text-cocoa" aria-label="Manage order">
                        <Eye className="inline h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          {/* Low stock */}
          <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <h2 className="font-display text-lg text-cocoa">Low Stock Alerts</h2>
            </div>
            <div className="mt-4 space-y-3">
              {lowStockProducts.length === 0 ? (
                <p className="text-xs text-cocoa-muted">All products are well stocked.</p>
              ) : (
                lowStockProducts.map((p) => (
                  <Link key={p._id} to="/admin/products" className="flex items-center gap-3 hover:opacity-80">
                    <img src={p.images?.[0]} alt="" className="h-10 w-9 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-cocoa">{p.name}</p>
                      <p className="text-[10px] text-cocoa-muted">{p.brand}</p>
                    </div>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                      {p.stock} left
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Top products */}
          <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
            <h2 className="font-display text-lg text-cocoa">Top Selling</h2>
            <div className="mt-4 space-y-3">
              {topProducts?.map((p, i) => (
                <div key={p._id} className="flex items-center gap-3">
                  <span className="font-display text-lg text-rosegold">{i + 1}</span>
                  <img src={p.image} alt="" className="h-10 w-9 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-cocoa">{p._id}</p>
                    <p className="text-[10px] text-cocoa-muted">{p.units} units sold</p>
                  </div>
                  <span className="text-xs font-semibold text-cocoa">{formatINR(p.revenue)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
