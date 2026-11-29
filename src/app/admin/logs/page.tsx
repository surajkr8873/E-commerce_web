import { prisma } from '@/lib/prisma';
import { dateLabel } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminLogsPage() {
  const logs = await prisma.adminActivityLog.findMany({
    include: { admin: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Audit trail</p><h2 className="mt-2 font-display text-3xl">Activity log</h2></div>
      <div className="overflow-x-auto border border-ink-line bg-ink-card">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-ink-line text-[10px] uppercase tracking-luxe text-muted"><tr><th className="px-5 py-4">Action</th><th className="px-5 py-4">Entity</th><th className="px-5 py-4">Admin</th><th className="px-5 py-4">When</th></tr></thead>
          <tbody className="divide-y divide-ink-line">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="px-5 py-4 text-white">{log.action.replaceAll('_', ' ').toLowerCase()}</td>
                <td className="px-5 py-4 text-xs text-muted">{log.entity}{log.entityId ? ` · ${log.entityId.slice(-8)}` : ''}</td>
                <td className="px-5 py-4 text-xs text-muted">{log.admin.name}<br />{log.admin.email}</td>
                <td className="px-5 py-4 text-xs text-muted">{dateLabel(log.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</td>
              </tr>
            ))}
            {!logs.length && <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-muted">No activity recorded yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
