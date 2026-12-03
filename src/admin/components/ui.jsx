import { Children, useMemo, useState } from 'react'
import { Button, Card, Col, DatePicker, Empty as AEmpty, Flex, Progress, Row, Segmented, Space, Statistic, Tag, Tooltip, Typography } from 'antd'
import { ArrowDownOutlined, ArrowUpOutlined, FilterOutlined, MinusOutlined, ReloadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { money, pct } from '../utils/format'
import StatusTag from './StatusTag'
import { AvatarInitiales } from './AvatarWithPopover'
import { T, tmap, adminLang } from '../i18n'

const { Title, Text } = Typography

/** En-tête de page : sur-titre, titre, sous-titre et actions. */
export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <Flex className="bo-page-head" justify="space-between" align="flex-end" gap={16} wrap style={{ margin: '14px 0 22px' }}>
      <div style={{ minWidth: 0 }}>
        {eyebrow && <Text className="bo-eyebrow">{eyebrow}</Text>}
        <Title level={2} style={{ margin: 0, fontWeight: 700, letterSpacing: '-.02em' }}>
          {title}
        </Title>
        {subtitle && (
          <Text type="secondary" style={{ display: 'block', marginTop: 6 }}>
            {subtitle}
          </Text>
        )}
      </div>
      {actions && (
        <Space wrap className="bo-no-print bo-page-actions">
          {actions}
        </Space>
      )}
    </Flex>
  )
}

// Grilles responsives (Row / Col d'antd)
const LAYOUTS = {
  kpi: () => ({ xs: 24, sm: 12, xl: 6 }),
  2: () => ({ xs: 24, lg: 12 }),
  3: () => ({ xs: 24, md: 12, xl: 8 }),
  main: (i) => (i === 0 ? { xs: 24, xl: 16 } : { xs: 24, xl: 8 }),
}
export function Cols({ kind = 'kpi', gap = 16, style, children }) {
  const items = Children.toArray(children).filter(Boolean)
  return (
    <Row gutter={[gap, gap]} style={{ marginTop: style?.marginTop ?? 16, ...style }}>
      {items.map((child, i) => (
        <Col key={child.key ?? i} {...LAYOUTS[kind](i)}>
          {child}
        </Col>
      ))}
    </Row>
  )
}

/** Barre de filtres : icône filtre + libellé, champs, bouton de réinitialisation. */
export function FilterBar({ children, onReset, bordered = true, style }) {
  return (
    <Flex align="center" gap={10} wrap style={{ padding: '14px 16px', borderBottom: bordered ? '1px solid #ebeaf2' : 0, ...style }}>
      <Flex align="center" gap={8} style={{ color: '#3a1d9e', fontWeight: 600, marginRight: 4 }}>
        <span className="bo-icon-chip" style={{ width: 28, height: 28 }}>
          <FilterOutlined />
        </span>
        <Text strong style={{ color: '#1d1b2e' }}>{T("Filtres")}</Text>
      </Flex>
      {children}
      {onReset && (
        <Button type="text" icon={<ReloadOutlined />} onClick={onReset} style={{ marginLeft: 'auto' }}>{T("Réinitialiser")}</Button>
      )}
    </Flex>
  )
}

/** Titre de carte avec icône dans une pastille. */
export function CardTitle({ icon, children }) {
  return (
    <Flex align="center" gap={10}>
      {icon && <span className="bo-icon-chip">{icon}</span>}
      <span>{children}</span>
    </Flex>
  )
}

/** Carte standard de section. */
export function Section({ icon, title, extra, children, flush, ...rest }) {
  return (
    <Card title={title && <CardTitle icon={icon}>{title}</CardTitle>} extra={extra} styles={flush ? { body: { padding: 0 } } : undefined} {...rest}>
      {children}
    </Card>
  )
}

// Variation vs période précédente. inverse = une hausse est mauvaise (dépenses).
export function Delta({ value, inverse = false, unit = '%' }) {
  if (value === null || value === undefined) return <Tag variant="filled" icon={<MinusOutlined />}>{T("n/d")}</Tag>
  const v = Number(value)
  const dir = Math.abs(v) < 0.05 ? 'flat' : v > 0 ? 'up' : 'down'
  const good = dir === 'flat' ? null : (dir === 'up') !== inverse
  const Icon = dir === 'up' ? ArrowUpOutlined : dir === 'down' ? ArrowDownOutlined : MinusOutlined
  return (
    <Tag variant="filled" color={good === null ? 'default' : good ? 'success' : 'error'} icon={<Icon />} style={{ marginInlineEnd: 0, fontWeight: 700 }}>
      {Math.abs(v).toFixed(1).replace('.', ',')}
      {unit}
    </Tag>
  )
}

/** Indicateur clé : Card + Statistic + variation. Les montants s'affichent en entier (11 496 000 FCFA). */
export function Kpi({ label, value, unit, icon, tone = '#3a1d9e', delta, deltaInverse, deltaUnit, hint, onClick, formatter, loading }) {
  return (
    <Card hoverable={!!onClick} onClick={onClick} loading={loading} styles={{ body: { padding: 20 } }} style={{ height: '100%' }}>
      <Flex justify="space-between" align="center" gap={8}>
        <Text style={{ fontSize: 13.5, fontWeight: 500, color: '#3d3a54' }}>{label}</Text>
        {icon && (
          <span className="bo-icon-chip bo-icon-chip--lg" style={{ background: `${tone}17`, color: tone }}>
            {icon}
          </span>
        )}
      </Flex>
      <Statistic
        value={value}
        groupSeparator=" " precision={0}
        decimalSeparator=","
        suffix={unit && <Text style={{ fontSize: 13, fontWeight: 600, color: '#4b4863' }}>{unit}</Text>}
        formatter={formatter}
        styles={{ content: { fontWeight: 700, letterSpacing: '-.01em', fontSize: 24, color: '#1d1b2e', marginTop: 6 } }}
      />
      {(delta !== undefined || hint) && (
        <Flex align="center" gap={8} wrap style={{ marginTop: 10 }}>
          {delta !== undefined && <Delta value={delta} inverse={deltaInverse} unit={deltaUnit} />}
          {hint && <Text type="secondary" style={{ fontSize: 12.5 }}>{hint}</Text>}
        </Flex>
      )}
    </Card>
  )
}

// Statuts (compatibilité) → composant unique StatusTag
export const ResStatus = ({ value, ...p }) => <StatusTag kind="reservation" value={value} {...p} />
export const PayStatus = ({ value, ...p }) => <StatusTag kind="payment" value={value} {...p} />
export const AccStatus = ({ value, ...p }) => <StatusTag kind="accommodation" value={value} {...p} />
export const ExpStatus = ({ value, ...p }) => <StatusTag kind="expense" value={value} {...p} />

export function Empty({ children = T("Rien à afficher"), compact = true }) {
  return <AEmpty image={AEmpty.PRESENTED_IMAGE_SIMPLE} description={children} style={compact ? { margin: '18px 0' } : undefined} />
}

export const UserAvatar = ({ name, src, size = 36 }) => <AvatarInitiales name={name} src={src} size={size} />

/** Ligne libellé + valeur + barre de progression. */
export function Meter({ label, value, max, color = '#6250d6', right, swatch }) {
  const p = max ? Math.min((value / max) * 100, 100) : 0
  return (
    <div style={{ padding: '6px 0' }}>
      <Flex justify="space-between" gap={12}>
        <Text style={{ fontSize: 13 }}>
          {swatch && <span className="bo-swatch" style={{ background: color, marginRight: 8 }} />}
          {label}
        </Text>
        <Text strong style={{ fontSize: 13, whiteSpace: 'nowrap' }}>
          {right ?? money(value)}
        </Text>
      </Flex>
      <Progress percent={p} showInfo={false} strokeColor={color} size="small" style={{ margin: 0 }} />
    </div>
  )
}

export function ChartTip({ active, payload, label, title, fmt = money }) {
  if (!active || !payload?.length) return null
  return (
    <Card size="small" styles={{ body: { padding: '10px 12px' } }} style={{ boxShadow: '0 14px 30px -12px rgba(20,10,56,.25)', minWidth: 170 }}>
      <Text strong style={{ display: 'block', marginBottom: 6 }}>
        {title ? title(label, payload) : label}
      </Text>
      {payload.map((p) => (
        <Flex key={p.dataKey ?? p.name} justify="space-between" gap={12} style={{ fontSize: 12.5, padding: '2px 0' }}>
          <Text type="secondary">
            <span className="bo-swatch" style={{ background: p.color || p.payload?.fill, marginRight: 6 }} />
            {p.name}
          </Text>
          <Text strong>{fmt(p.value, p.dataKey)}</Text>
        </Flex>
      ))}
    </Card>
  )
}

export const ChartLegend = ({ items }) => (
  <Space size={16} wrap>
    {items.map((i) => (
      <Text key={i.label} type="secondary" style={{ fontSize: 12.5 }}>
        <span className="bo-swatch" style={{ background: i.color, height: i.line ? 3 : 10, marginRight: 6, verticalAlign: 'middle' }} />
        {i.label}
      </Text>
    ))}
  </Space>
)

export const axisMoney = (v) => money(v, false)
export { pct }

// Sélecteur de période → { params: {start,end} | {year,month}, label }
const PRESETS = tmap([
  { value: 'month', label: 'Ce mois' },
  { value: 'prev', label: 'Mois dernier' },
  { value: 'quarter', label: 'Trimestre' },
  { value: 'year', label: 'Année' },
  { value: 'custom', label: 'Dates' },
])

export function usePeriod(initial = 'month') {
  const [preset, setPreset] = useState(initial)
  const [range, setRange] = useState([dayjs().startOf('month'), dayjs()])
  const value = useMemo(() => {
    const t = dayjs()
    const f = (d) => d.format('YYYY-MM-DD')
    switch (preset) {
      case 'prev': {
        const p = t.subtract(1, 'month')
        return { params: { year: p.year(), month: p.month() + 1 }, label: p.format('MMMM YYYY'), year: p.year(), month: p.month() + 1 }
      }
      case 'quarter': {
        const s = t.month(Math.floor(t.month() / 3) * 3).startOf('month')
        return { params: { start: f(s), end: f(t) }, label: `${s.format('MMM')} – ${t.format('MMM YYYY')}`, year: t.year() }
      }
      case 'year':
        return { params: { year: t.year() }, label: T("Année {0}", [t.year()]), year: t.year() }
      case 'custom':
        return { params: { start: f(range[0]), end: f(range[1]) }, label: `${range[0].format('DD/MM/YY')} – ${range[1].format('DD/MM/YY')}`, year: range[0].year() }
      default:
        return { params: { year: t.year(), month: t.month() + 1 }, label: t.format('MMMM YYYY'), year: t.year(), month: t.month() + 1 }
    }
  }, [preset, range, adminLang()]) // eslint-disable-line react-hooks/exhaustive-deps
  return { preset, setPreset, range, setRange, ...value }
}

export function PeriodPicker({ period }) {
  return (
    <Space wrap>
      <Segmented value={period.preset} onChange={period.setPreset} options={PRESETS.map((p) => ({ value: p.value, label: p.label }))} />
      {period.preset === 'custom' && (
        <DatePicker.RangePicker value={period.range} onChange={(v) => v && period.setRange(v)} format="DD/MM/YYYY" allowClear={false} />
      )}
    </Space>
  )
}

export const Money = ({ value, tone, strong = true }) => (
  <Text strong={strong} type={tone === 'bad' ? 'danger' : tone === 'good' ? 'success' : undefined} style={{ whiteSpace: 'nowrap' }}>
    {money(value)}
  </Text>
)

export const Ref = ({ children }) => (
  <Text code style={{ fontSize: 12, color: '#3a1d9e', fontWeight: 600, whiteSpace: 'nowrap' }}>
    {children}
  </Text>
)

export const Hint = ({ title, children }) => (
  <Tooltip title={title}>
    <span style={{ borderBottom: '1px dotted currentColor', cursor: 'help' }}>{children}</span>
  </Tooltip>
)
