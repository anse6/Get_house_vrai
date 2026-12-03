import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import dayjs from 'dayjs'
import { C, SERIES } from '../theme'
import { money, pct } from '../utils/format'
import { ChartLegend, ChartTip, axisMoney } from './ui'
import { T } from '../i18n'

const grid = <CartesianGrid vertical={false} stroke="#efeef5" />
const xProps = { tickLine: false, axisLine: { stroke: '#e2e0ec' }, tickMargin: 8 }
const yProps = { tickLine: false, axisLine: false, width: 104, tickFormatter: axisMoney, tick: { fontSize: 11 } }

// Recettes / dépenses (barres) + résultat (courbe), 12 mois — un seul axe en FCFA.
export function MonthlyChart({ data = [], height = 300 }) {
  // Nom du mois dans la langue du back-office (le serveur l'envoie en français)
  const rows = data.map((m) => {
    const d = m.month ? dayjs().month(m.month - 1) : null
    const label = d ? d.format('MMMM').replace(/^./, (c) => c.toUpperCase()) : m.label
    return { ...m, label, short: d ? d.format('MMM').replace('.', '') : m.label.slice(0, 3) }
  })
  return (
    <>
      <ChartLegend
        items={[
          { label: T("Recettes"), color: C.s1 },
          { label: T("Dépenses"), color: C.s2 },
          { label: T("Résultat"), color: C.text, line: true },
        ]}
      />
      <div style={{ height, marginTop: 12 }}>
        <ResponsiveContainer>
          <ComposedChart data={rows} barGap={2} barCategoryGap="22%" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            {grid}
            <XAxis dataKey="short" {...xProps} />
            <YAxis {...yProps} />
            <ReferenceLine y={0} stroke="#cfcde0" />
            <Tooltip cursor={{ fill: '#f4f2fc' }} content={<ChartTip title={(l, p) => p?.[0]?.payload?.label} />} />
            <Bar dataKey="revenue" name={T("Recettes")} fill={C.s1} radius={[4, 4, 0, 0]} maxBarSize={22} />
            <Bar dataKey="expenses" name={T("Dépenses")} fill={C.s2} radius={[4, 4, 0, 0]} maxBarSize={22} />
            <Line dataKey="net_result" name={T("Résultat")} stroke={C.text} strokeWidth={2} dot={{ r: 4, strokeWidth: 2, fill: '#fff' }} activeDot={{ r: 5 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </>
  )
}

export function DailyBars({ data = [], height = 220, keys = [{ key: 'revenue', name: T('Recettes'), color: C.s1 }, { key: 'expenses', name: T('Dépenses'), color: C.s2 }] }) {
  const rows = data.map((d) => ({ ...d, label: dayjs(d.date).format('dd D') }))
  return (
    <>
      {keys.length > 1 && <ChartLegend items={keys.map((k) => ({ label: k.name, color: k.color }))} />}
      <div style={{ height, marginTop: keys.length > 1 ? 12 : 0 }}>
        <ResponsiveContainer>
          <BarChart data={rows} barGap={2} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
            {grid}
            <XAxis dataKey="label" {...xProps} />
            <YAxis {...yProps} />
            <Tooltip cursor={{ fill: '#f4f2fc' }} content={<ChartTip title={(l, p) => dayjs(p?.[0]?.payload?.date).format('dddd D MMMM')} />} />
            {keys.map((k) => (
              <Bar key={k.key} dataKey={k.key} name={k.name} fill={k.color} radius={[4, 4, 0, 0]} maxBarSize={26} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  )
}

export function OccupancyArea({ data = [], height = 240 }) {
  const rows = data.map((d) => ({ ...d, label: dayjs(d.date).format('D MMM') }))
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <AreaChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="occ" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C.s1} stopOpacity={0.28} />
              <stop offset="100%" stopColor={C.s1} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          {grid}
          <XAxis dataKey="label" {...xProps} minTickGap={24} />
          <YAxis tickLine={false} axisLine={false} width={40} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
          <Tooltip content={<ChartTip fmt={(v) => pct(v, 0)} />} />
          <Area dataKey="occupancy_rate" name={T("Occupation")} stroke={C.s1} strokeWidth={2} fill="url(#occ)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

// Anneau + liste détaillée (identité jamais portée par la couleur seule).
export function Donut({ data = [], valueKey = 'amount', labelKey = 'label', height = 190, max = 5, center }) {
  const sorted = [...data].sort((a, b) => b[valueKey] - a[valueKey])
  const top = sorted.slice(0, max)
  const rest = sorted.slice(max).reduce((s, d) => s + d[valueKey], 0)
  const rows = rest > 0 ? [...top, { [labelKey]: T("Autres"), [valueKey]: rest }] : top
  const total = rows.reduce((s, d) => s + d[valueKey], 0)
  const colors = [...SERIES.slice(0, max), '#b9b7c8']
  return (
    <div className="bo-donut">
      <div className="bo-donut__chart" style={{ height, position: 'relative' }}>
        <ResponsiveContainer>
          <PieChart>
            <Tooltip content={<ChartTip />} />
            <Pie data={rows} dataKey={valueKey} nameKey={labelKey} innerRadius="66%" outerRadius="100%" paddingAngle={2} stroke="#fff" strokeWidth={2} isAnimationActive={false}>
              {rows.map((_, i) => (
                <Cell key={i} fill={colors[i]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none', textAlign: 'center' }}>
          <div>
            <div style={{ fontSize: 11, color: C.text2 }}>{center || T("Total")}</div>
            <div style={{ fontWeight: 800, fontSize: 14 }}>{money(total, false)}</div>
            <div style={{ fontSize: 11, color: C.text2 }}>{T("FCFA")}</div>
          </div>
        </div>
      </div>
      <div>
        {rows.map((d, i) => (
          <div key={d[labelKey]} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0', fontSize: 13 }}>
            <i className="bo-swatch" style={{ background: colors[i] }} />
            <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d[labelKey]}</span>
            <b style={{ whiteSpace: 'nowrap' }}>{money(d[valueKey], false)}</b>
            <span style={{ color: C.text2, width: 40, flexShrink: 0, textAlign: 'right' }}>{total ? Math.round((d[valueKey] / total) * 100) : 0}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Spark({ data = [], dataKey = 'collected', color = C.s1, height = 70 }) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer>
        <BarChart data={data.map((d) => ({ ...d, label: dayjs(d.date).format('dd D') }))} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <XAxis dataKey="label" hide />
          <Tooltip cursor={{ fill: '#f4f2fc' }} content={<ChartTip title={(l, p) => dayjs(p?.[0]?.payload?.date).format('dddd D MMM')} />} />
          <Bar dataKey={dataKey} name={T("Encaissé")} fill={color} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
