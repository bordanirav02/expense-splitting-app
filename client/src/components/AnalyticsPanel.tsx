import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, Legend,
} from 'recharts'
import { getCategoryEmoji } from './ui'

const COLORS = ['#5B6AF5', '#EC4899', '#10B981', '#F59E0B', '#8B5CF6', '#06B6D4', '#F97316', '#EF4444']

interface AnalyticsData {
  totalSpent: number
  byCategory: Array<{ category: string; count: number; total: number }>
  byMember: Array<{ userId: string; name: string; paid: number; owes: number }>
  monthlySpending: Array<{ month: string; total: number }>
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface-2 rounded-2xl p-4 text-center">
      <p className="text-xs text-t3 font-body uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-mono font-bold text-t1 mt-1">{value}</p>
    </div>
  )
}

export function AnalyticsPanel({ data }: { data: AnalyticsData }) {
  const categoryData = data.byCategory.map(c => ({
    name: `${getCategoryEmoji(c.category)} ${c.category}`,
    value: Number(c.total.toFixed(2)),
  }))

  const monthlyData = data.monthlySpending.map(m => ({
    month: m.month.slice(5),
    total: Number(m.total.toFixed(2)),
  }))

  const noData = data.totalSpent === 0

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Total Spent" value={`$${data.totalSpent.toFixed(2)}`} />
        <StatCard label="Categories" value={String(data.byCategory.length)} />
        <StatCard label="Members" value={String(data.byMember.length)} />
      </div>

      {noData ? (
        <div className="bg-surface-2 rounded-2xl p-10 text-center">
          <p className="text-t3 font-body text-sm">Add expenses to see analytics</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-surface rounded-2xl border border-border p-4 shadow-card">
              <h4 className="font-display font-semibold text-t1 text-sm mb-4">By Category</h4>
              {categoryData.length === 0 ? (
                <p className="text-t3 text-xs text-center py-8">No data</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%" cy="50%"
                      innerRadius={55} outerRadius={85}
                      dataKey="value"
                      paddingAngle={2}
                    >
                      {categoryData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: any) => [`$${Number(v).toFixed(2)}`, 'Amount']}
                      contentStyle={{ borderRadius: 8, border: '1px solid #E4E7F0', fontSize: 12 }}
                    />
                    <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="bg-surface rounded-2xl border border-border p-4 shadow-card">
              <h4 className="font-display font-semibold text-t1 text-sm mb-4">Monthly Spending</h4>
              {monthlyData.length === 0 ? (
                <p className="text-t3 text-xs text-center py-8">No data</p>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={monthlyData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#5B6AF5" stopOpacity={0.15} />
                        <stop offset="95%" stopColor="#5B6AF5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F0F2F9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      formatter={(v: any) => [`$${Number(v).toFixed(2)}`, 'Spent']}
                      contentStyle={{ borderRadius: 8, border: '1px solid #E4E7F0', fontSize: 12 }}
                    />
                    <Area type="monotone" dataKey="total" stroke="#5B6AF5" strokeWidth={2} fill="url(#colorTotal)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="bg-surface rounded-2xl border border-border p-4 shadow-card">
            <h4 className="font-display font-semibold text-t1 text-sm mb-4">Member Breakdown</h4>
            {data.byMember.length === 0 ? (
              <p className="text-t3 text-xs text-center py-4">No data</p>
            ) : (
              <ResponsiveContainer width="100%" height={Math.max(120, data.byMember.length * 44)}>
                <BarChart data={data.byMember} layout="vertical" margin={{ top: 0, right: 5, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F2F9" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#6B7280' }} width={72} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(v: any) => [`$${Number(v).toFixed(2)}`]}
                    contentStyle={{ borderRadius: 8, border: '1px solid #E4E7F0', fontSize: 12 }}
                  />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="paid" fill="#22C55E" name="Paid" radius={[0, 4, 4, 0]} maxBarSize={14} />
                  <Bar dataKey="owes" fill="#EF4444" name="Owes" radius={[0, 4, 4, 0]} maxBarSize={14} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default AnalyticsPanel
