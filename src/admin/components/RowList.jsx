import { Flex, Typography, theme } from 'antd'

/**
 * Liste simple (remplace antd List, déprécié depuis antd 6.6).
 * Même API que List pour ce dont l'application a besoin :
 * <RowList dataSource header locale={{ emptyText }} renderItem={(x) => <RowList.Item extra onClick>…</RowList.Item>} />
 */
export function RowList({ dataSource = [], renderItem, header, locale, size, style }) {
  const { token } = theme.useToken()
  return (
    <div style={style}>
      {header && <div style={{ padding: '8px 0', borderBottom: `1px solid ${token.colorBorderSecondary}` }}>{header}</div>}
      {dataSource.length === 0 ? (
        <div style={{ padding: '8px 0' }}>{locale?.emptyText ?? null}</div>
      ) : (
        dataSource.map((item, i) => (
          <div key={item.id ?? i} data-size={size} style={{ borderBottom: i < dataSource.length - 1 ? `1px solid ${token.colorBorderSecondary}` : 0 }}>
            {renderItem(item, i)}
          </div>
        ))
      )}
    </div>
  )
}

function Item({ children, extra, onClick, style }) {
  return (
    <Flex align="center" justify="space-between" gap={12} onClick={onClick} style={{ padding: '12px 0', cursor: onClick ? 'pointer' : undefined, ...style }}>
      <div style={{ minWidth: 0, flex: 1 }}>{children}</div>
      {extra && <div style={{ flexShrink: 0 }}>{extra}</div>}
    </Flex>
  )
}

function Meta({ avatar, title, description }) {
  return (
    <Flex align="center" gap={10} style={{ minWidth: 0 }}>
      {avatar}
      <div style={{ minWidth: 0 }}>
        <Typography.Text strong ellipsis style={{ display: 'block' }}>{title}</Typography.Text>
        {description && <Typography.Text type="secondary" ellipsis style={{ display: 'block', fontSize: 12 }}>{description}</Typography.Text>}
      </div>
    </Flex>
  )
}

Item.Meta = Meta
RowList.Item = Item
export default RowList
