import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight,
  MoreHorizontal,
  MapPin
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { collection, query, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { Audit } from '../types';
import { cn, formatDate } from '../lib/utils';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
}

export default function Dashboard({ setActiveTab }: DashboardProps) {
  const { t } = useTranslation();
  const [recentAudits, setRecentAudits] = useState<Audit[]>([]);
  const [stats, setStats] = useState({
    totalAudits: 0,
    avgScore: 0,
    pendingActions: 0,
    complianceTrend: +5.2
  });

  useEffect(() => {
    const q = query(collection(db, 'audits'), orderBy('date', 'desc'), limit(5));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const audits = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Audit));
      setRecentAudits(audits);
      
      if (audits.length > 0) {
        const total = audits.length;
        const sum = audits.reduce((acc, curr) => acc + curr.score, 0);
        setStats(prev => ({
          ...prev,
          totalAudits: total,
          avgScore: Math.round(sum / total)
        }));
      }
    });
    return () => unsubscribe();
  }, []);

  const chartData = [
    { name: 'Jan', score: 85 },
    { name: 'Feb', score: 88 },
    { name: 'Mar', score: 82 },
    { name: 'Apr', score: 90 },
    { name: 'May', score: 92 },
    { name: 'Jun', score: 89 },
  ];

  const pieData = [
    { name: 'Conform', value: 75, color: '#10b981' },
    { name: 'Minor NC', value: 15, color: '#f59e0b' },
    { name: 'Major NC', value: 10, color: '#ef4444' },
  ];

  return (
    <div className="space-y-8 pb-10">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title={t('complianceRate')} 
          value={`${stats.avgScore}%`} 
          trend="+2.4%" 
          trendUp={true}
          icon={TrendingUp}
          color="orange"
        />
        <StatCard 
          title={t('audits')} 
          value={stats.totalAudits.toString()} 
          trend="+12" 
          trendUp={true}
          icon={CheckCircle2}
          color="blue"
        />
        <StatCard 
          title={t('nonConformities')} 
          value="24" 
          trend="-5%" 
          trendUp={false}
          icon={AlertTriangle}
          color="red"
        />
        <StatCard 
          title={t('actionPlans')} 
          value="8" 
          trend="3 pending" 
          trendUp={true}
          icon={Clock}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-neutral-900">Compliance Evolution</h3>
              <p className="text-sm text-neutral-500">Monthly average audit scores</p>
            </div>
            <select className="bg-neutral-50 border-none text-sm font-medium rounded-xl px-4 py-2 focus:ring-0">
              <option>Last 6 months</option>
              <option>Last year</option>
            </select>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#737373', fontSize: 12 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#737373', fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip 
                  cursor={{ fill: '#f5f5f5' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="score" fill="#f97316" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Chart */}
        <div className="bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm">
          <h3 className="text-lg font-bold text-neutral-900 mb-2">NC Distribution</h3>
          <p className="text-sm text-neutral-500 mb-8">By severity level</p>
          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={8}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold">75%</span>
              <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-semibold">Conform</span>
            </div>
          </div>
          <div className="space-y-3 mt-4">
            {pieData.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-neutral-600">{item.name}</span>
                </div>
                <span className="text-sm font-bold">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Audits Table */}
      <div className="bg-white rounded-3xl border border-neutral-200 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-neutral-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-neutral-900">{t('recentAudits')}</h3>
          <button 
            onClick={() => setActiveTab('audits')}
            className="text-sm font-semibold text-orange-600 hover:text-orange-700"
          >
            View all
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-neutral-50 text-neutral-500 text-[11px] uppercase tracking-widest font-bold">
                <th className="px-8 py-4">{t('site')}</th>
                <th className="px-8 py-4">{t('auditor')}</th>
                <th className="px-8 py-4">{t('date')}</th>
                <th className="px-8 py-4">{t('score')}</th>
                <th className="px-8 py-4">{t('status')}</th>
                <th className="px-8 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {recentAudits.map((audit) => (
                <tr key={audit.id} className="hover:bg-neutral-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-neutral-100 rounded-lg flex items-center justify-center">
                        <MapPin className="w-4 h-4 text-neutral-400" />
                      </div>
                      <span className="text-sm font-semibold text-neutral-900">{audit.siteId}</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-sm text-neutral-600">{audit.auditorName}</span>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-sm text-neutral-600">{formatDate(audit.date)}</span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-2 bg-neutral-100 rounded-full overflow-hidden">
                        <div 
                          className={cn(
                            "h-full rounded-full",
                            audit.score >= 80 ? "bg-emerald-500" : audit.score >= 50 ? "bg-amber-500" : "bg-red-500"
                          )}
                          style={{ width: `${audit.score}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-bold">{audit.score}%</span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                      audit.status === 'completed' ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                    )}>
                      {audit.status}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-right">
                    <button className="p-2 text-neutral-400 hover:text-neutral-900 opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </td>
                </tr>
              ))}
              {recentAudits.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-8 py-10 text-center text-neutral-500 text-sm italic">
                    No audits found. Start your first audit!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, trend, trendUp, icon: Icon, color }: any) {
  const colors: any = {
    orange: "bg-orange-50 text-orange-600",
    blue: "bg-blue-50 text-blue-600",
    red: "bg-red-50 text-red-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={cn("p-3 rounded-2xl", colors[color])}>
          <Icon className="w-6 h-6" />
        </div>
        <div className={cn(
          "flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold",
          trendUp ? "text-emerald-600 bg-emerald-50" : "text-red-600 bg-red-50"
        )}>
          {trendUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          {trend}
        </div>
      </div>
      <h4 className="text-neutral-500 text-sm font-medium mb-1">{title}</h4>
      <p className="text-2xl font-bold text-neutral-900">{value}</p>
    </div>
  );
}
