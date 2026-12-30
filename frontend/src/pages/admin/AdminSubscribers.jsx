import { useEffect, useState } from 'react';
import { Mail, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService.js';
import { formatDate } from '../../utils/format.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Loader from '../../components/common/Loader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function AdminSubscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getSubscribers()
      .then((d) => setSubscribers(d.subscribers))
      .catch((err) => toast.error(err?.message || 'Unable to load subscribers'))
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    const rows = [['Email', 'Subscribed On'], ...subscribers.map((s) => [s.email, formatDate(s.createdAt)])];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'glowora-subscribers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageHeader
        title="Newsletter Subscribers"
        subtitle={`${subscribers.length} people subscribed to Glowora updates.`}
        action={subscribers.length ? (
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-rosegold">
            <Download className="h-4 w-4" /> Export CSV
          </button>
        ) : null}
      />

      {loading ? <Loader /> : subscribers.length === 0 ? (
        <EmptyState icon={Mail} title="No subscribers yet" description="Newsletter sign-ups from the homepage will appear here." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-blush-100 bg-white shadow-card">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-blush-100 bg-blush-50/40 text-[10px] uppercase tracking-wider text-cocoa-muted">
                <th className="px-5 py-3.5 font-semibold">#</th>
                <th className="px-4 py-3.5 font-semibold">Email Address</th>
                <th className="px-4 py-3.5 font-semibold">Subscribed On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blush-50">
              {subscribers.map((s, i) => (
                <tr key={s._id} className="hover:bg-blush-50/40">
                  <td className="px-5 py-3 text-cocoa-muted">{i + 1}</td>
                  <td className="px-4 py-3 font-medium text-cocoa">{s.email}</td>
                  <td className="px-4 py-3 text-cocoa-muted">{formatDate(s.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
