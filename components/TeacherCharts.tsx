'use client';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
export type Slice = { name: string; value: number; color: string };
export function StatusDonut({ data, total }: { data: Slice[]; total: number }) {
  const shown = data.filter((d) => d.value > 0);
  return (
    <div className="grid sm:grid-cols-2 gap-4 items-center">
      <div className="h-52 relative" role="img" aria-label={`Verification status of ${total} submitted applications`}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={shown} dataKey="value" nameKey="name" innerRadius={55} outerRadius={80} paddingAngle={2} stroke="none">
              {shown.map((d) => <Cell key={d.name} fill={d.color} />)}
            </Pie>
            <Tooltip formatter={(v: number, n: string) => [`${v} (${total ? Math.round((v / total) * 100) : 0}%)`, n]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"><b className="text-2xl">{total}</b><span className="text-xs text-slate2">submitted</span></div>
      </div>
      <ul className="space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2"><span className="inline-block h-3 w-3 rounded-sm" style={{ background: d.color }} />{d.name}</span>
            <span className="text-slate2"><b className="text-ink">{d.value}</b> · {total ? Math.round((d.value / total) * 100) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
export function ActivityBars({ data }: { data: { week: string; Submitted: number; Reviewed: number }[] }) {
  return (
    <div className="h-60" role="img" aria-label="Weekly verification activity">
      <ResponsiveContainer>
        <BarChart data={data}>
          <CartesianGrid stroke="#B0BEC5" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="week" tick={{ fontSize: 11 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="Submitted" name="Applications submitted" fill="#3B82F6" radius={[3, 3, 0, 0]} />
          <Bar dataKey="Reviewed" name="Reports filed by you" fill="#16A34A" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
