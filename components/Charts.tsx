'use client';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
export function DeptChart({ data }: { data: { name: string; Verified: number; Pending: number; Rejected: number }[] }) {
  return (<div className="h-64"><ResponsiveContainer><BarChart data={data}><CartesianGrid stroke="#B0BEC5" strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Bar dataKey="Verified" fill="#263238" /><Bar dataKey="Pending" fill="#455A64" /><Bar dataKey="Rejected" fill="#B0BEC5" /></BarChart></ResponsiveContainer></div>);
}
