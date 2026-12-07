import { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import {
  LineChart,
  PieChart,
  BarChart,
  TrendingUp,
  TrendingDown,
  Wallet,
  CalendarDays,
  ShoppingBag,
  Users,
  XCircle,
} from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart as RLineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart as RPieChart,
  Pie,
  Cell,
  BarChart as RBarChart,
  Bar,
} from 'recharts'
import { useFetch } from '../../hooks/useFetch'
import {
  getSummary,
  getRevenue,
  getByService,
  getTopProducts,
  getPeakHours,
  getLowStock,
  getRecentTransactions,
} from '../../api/reports.api'
import { formatPrice, formatDateTime } from '../../utils/format'
import { APPOINTMENT_STATUS, ORDER_STATUS } from '../../utils/constants'

const RANGES = [
  { value: 'today', label: 'Hôm nay' },
  { value: 'week', label: '7 ngày' },
  { value: 'month', label: 'Tháng này' },
  { value: 'custom', label: 'Tùy chọn' },
]

const PIE_COLORS = ['#F97316', '#0D9488', '#7C2D12', '#EA580C', '#14B8A6', '#115E59']

function KpiCard({ icon: Icon, label, value, delta, suffix }) {
  const up = (delta ?? 0) >= 0
  return (
    <div className="card p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs uppercase tracking-wide text-neutral-500">{label}</p>
          <p className="mt-1.5 text-xl font-extrabold text-neutral-900 md:text-2xl">
            {value}
            {suffix}
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-600">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      {delta != null && (
        <p
          className={`mt-2 inline-flex items-center gap-1 text-xs font-medium ${
            up ? 'text-emerald-600' : 'text-red-600'
          }`}
        >
          {up ? (
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {Math.abs(delta)}% so với kỳ trước
        </p>
      )}
    </div>
  )
}

export default function AdminDashboardPage() {
  const [range, setRange] = useState('month')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const params = { preset: range, from, to }

  const { data: summary } = useFetch(() => getSummary(params), [range, from, to])
  const { data: revenue } = useFetch(() => getRevenue(params), [range, from, to])
  const { data: byService } = useFetch(() => getByService(params), [range, from, to])
  const { data: topProducts } = useFetch(() => getTopProducts(params), [range, from, to])
  const { data: peakHours } = useFetch(() => getPeakHours(params), [range, from, to])
  const { data: lowStock } = useFetch(() => getLowStock({ threshold: 10 }), [])
  const { data: transactions } = useFetch(() => getRecentTransactions({ limit: 8 }), [])

  const pieData = [
    { name: 'Dịch vụ', value: summary?.serviceRevenue || 0 },
    { name: 'Sản phẩm', value: summary?.productRevenue || 0 },
  ]

  return (
    <>
      <Helmet>
        <title>Dashboard quản trị - PawCare</title>
      </Helmet>

      <div className="flex flex-wrap items-center gap-2">
        {RANGES.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setRange(item.value)}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              range === item.value
                ? 'bg-primary-500 text-white'
                : 'bg-white text-neutral-700 ring-1 ring-neutral-200 hover:bg-neutral-50'
            }`}
          >
            {item.label}
          </button>
        ))}
        {range === 'custom' && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              aria-label="Từ ngày"
              className="input-base w-auto"
            />
            <span className="text-neutral-400">-</span>
            <input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              aria-label="Đến ngày"
              className="input-base w-auto"
            />
          </div>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        <KpiCard
          icon={Wallet}
          label="Tổng doanh thu"
          value={formatPrice(summary?.totalRevenue || 0)}
          delta={summary?.comparison?.totalRevenue}
        />
        <KpiCard
          icon={CalendarDays}
          label="Lịch hẹn"
          value={summary?.appointmentsTotal || 0}
          delta={summary?.comparison?.appointmentsTotal}
          suffix=" lịch"
        />
        <KpiCard
          icon={ShoppingBag}
          label="Đơn hàng"
          value={summary?.ordersTotal || 0}
          delta={summary?.comparison?.ordersTotal}
          suffix=" đơn"
        />
        <KpiCard
          icon={Users}
          label="Khách hàng mới"
          value={summary?.newCustomers || 0}
          delta={summary?.comparison?.newCustomers}
        />
        <KpiCard
          icon={XCircle}
          label="Tỷ lệ hủy lịch"
          value={summary?.cancelRate || 0}
          delta={summary?.comparison?.cancelRate}
          suffix="%"
        />
        <KpiCard
          icon={CalendarDays}
          label="Lịch đã hoàn thành"
          value={summary?.appointmentsCompleted || 0}
          delta={summary?.comparison?.appointmentsCompleted}
        />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <section className="card p-4 md:p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
            <LineChart className="h-4 w-4 text-primary-600" aria-hidden="true" />
            Doanh thu theo ngày
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RLineChart data={revenue || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  formatter={(value) => formatPrice(value)}
                  contentStyle={{ borderRadius: 12, fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="service"
                  name="Dịch vụ"
                  stroke="#F97316"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="product"
                  name="Sản phẩm"
                  stroke="#0D9488"
                  strokeWidth={2}
                  dot={false}
                />
              </RLineChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-4 md:p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
            <PieChart className="h-4 w-4 text-secondary-600" aria-hidden="true" />
            Tỷ trọng doanh thu
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RPieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  label={({ name, percent }) => `${name}: ${percent}%`}
                  labelLine={false}
                  style={{ fontSize: 12 }}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatPrice(value)} />
              </RPieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-4 md:p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
            <BarChart className="h-4 w-4 text-primary-600" aria-hidden="true" />
            Top dịch vụ
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RBarChart
                data={(byService || []).slice(0, 5)}
                layout="vertical"
                margin={{ left: 20 }}
              >
                <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(value) => formatPrice(value)} />
                <Bar dataKey="value" name="Doanh thu" fill="#F97316" radius={[0, 6, 6, 0]} />
              </RBarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-4 md:p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
            <BarChart className="h-4 w-4 text-secondary-600" aria-hidden="true" />
            Sản phẩm bán chạy
          </h2>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RBarChart data={topProducts || []} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="qty" name="Số lượng" fill="#0D9488" radius={[0, 6, 6, 0]} />
              </RBarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card p-4 md:p-5 xl:col-span-2">
          <h2 className="flex items-center gap-2 text-base font-bold text-neutral-900">
            <BarChart className="h-4 w-4 text-amber-500" aria-hidden="true" />
            Khung giờ đông khách
          </h2>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RBarChart data={peakHours || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="hour" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Số lịch hẹn" fill="#FB923C" radius={[6, 6, 0, 0]} />
              </RBarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <section className="card p-4 md:p-5">
          <h2 className="text-base font-bold text-neutral-900">Sản phẩm sắp hết hàng</h2>
          {lowStock?.length === 0 ? (
            <p className="mt-4 py-6 text-center text-sm text-neutral-500">
              Không có sản phẩm nào sắp hết hàng.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[360px] text-left text-sm">
                <thead className="border-b border-neutral-200 text-xs uppercase text-neutral-500">
                  <tr>
                    <th scope="col" className="px-2 py-2 font-semibold">Sản phẩm</th>
                    <th scope="col" className="px-2 py-2 font-semibold">Giá</th>
                    <th scope="col" className="px-2 py-2 text-right font-semibold">Tồn kho</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {lowStock?.map((item) => (
                    <tr key={item.id}>
                      <td className="px-2 py-2.5 text-neutral-800">{item.name}</td>
                      <td className="px-2 py-2.5 text-neutral-600">{formatPrice(item.price)}</td>
                      <td
                        className={`px-2 py-2.5 text-right font-bold ${
                          item.stock === 0 ? 'text-red-600' : 'text-amber-600'
                        }`}
                      >
                        {item.stock}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card p-4 md:p-5">
          <h2 className="text-base font-bold text-neutral-900">Giao dịch gần đây</h2>
          {transactions?.length === 0 ? (
            <p className="mt-4 py-6 text-center text-sm text-neutral-500">Chưa có giao dịch nào.</p>
          ) : (
            <ul className="mt-4 divide-y divide-neutral-100">
              {transactions?.map((row) => {
                const statusInfo =
                  row.type === 'order'
                    ? ORDER_STATUS[row.status] || ORDER_STATUS.pending
                    : APPOINTMENT_STATUS[row.status] || APPOINTMENT_STATUS.pending
                return (
                  <li key={`${row.type}-${row.id}`} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-neutral-800">
                        {row.customer}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {row.type === 'order' ? 'Đơn hàng' : 'Lịch hẹn'} ·{' '}
                        {formatDateTime(row.time)}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold text-neutral-800">
                      {formatPrice(row.amount)}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        statusInfo.color === 'success'
                          ? 'bg-green-100 text-green-700'
                          : statusInfo.color === 'danger'
                            ? 'bg-red-100 text-red-700'
                            : statusInfo.color === 'warning'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-sky-100 text-sky-700'
                      }`}
                    >
                      {statusInfo.label}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  )
}