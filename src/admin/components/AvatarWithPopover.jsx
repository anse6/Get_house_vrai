import { Avatar, Button, Flex, Popover, Typography } from 'antd'
import { MailOutlined, PhoneOutlined } from '@ant-design/icons'
import { fileUrl } from '../api/client'
import { T } from '../i18n'

const COLORS = ['#023B6A', '#0E7490', '#7C3AED', '#B45309', '#059669', '#C026D3', '#DC2626', '#EA580C']

// eslint-disable-next-line react-refresh/only-export-components
export const getColor = (name = '') => {
  let hash = 0
  for (let index = 0; index < name.length; index += 1) hash = name.charCodeAt(index) + ((hash << 5) - hash)
  return COLORS[Math.abs(hash) % COLORS.length]
}

// eslint-disable-next-line react-refresh/only-export-components
export const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  if (parts.length === 1) return (parts[0][0] || '?').toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

/** Rond coloré avec les initiales d'un nom : même couleur pour un même nom, partout
 * (clients, utilisateurs, réservations). Si une photo est fournie, elle remplace les initiales. */
export function AvatarInitiales({ name, size = 36, src, className, style }) {
  return (
    <Avatar
      size={size}
      src={src ? fileUrl(src.startsWith('/') ? src : `/uploads/${src}`) : undefined}
      className={className}
      style={{ backgroundColor: getColor(name), color: '#fff', fontWeight: 700, fontSize: size * 0.38, flexShrink: 0, ...style }}
    >
      {getInitials(name)}
    </Avatar>
  )
}

/** Avatar + carte au survol (nom, e-mail, téléphone, bouton d'envoi d'e-mail). */
export default function AvatarWithPopover({ name, email, phone, subtitle, size = 36, src }) {
  const color = getColor(name)
  const hasEmail = !!email && email.trim() !== '' && email !== '—'

  const content = (
    <div style={{ width: 236 }}>
      <Flex align="center" gap={12} style={{ backgroundColor: color, borderRadius: '12px 12px 0 0', margin: '-12px -16px 0', padding: 16 }}>
        <Avatar size={44} style={{ backgroundColor: '#fff', color, fontWeight: 700, fontSize: 16, flexShrink: 0 }}>
          {getInitials(name)}
        </Avatar>
        <div style={{ minWidth: 0 }}>
          <Typography.Text strong ellipsis style={{ color: '#fff', fontSize: 14, display: 'block' }}>
            {name}
          </Typography.Text>
          {(subtitle || hasEmail) && (
            <Typography.Text ellipsis style={{ color: 'rgba(255,255,255,.72)', fontSize: 11, display: 'block' }}>
              {subtitle || email}
            </Typography.Text>
          )}
        </div>
      </Flex>
      <Flex vertical gap={8} style={{ paddingTop: 12 }}>
        <Typography.Text type="secondary" style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em' }}>{T("Adresse e-mail")}</Typography.Text>
        {hasEmail ? (
          <>
            <Typography.Link href={`mailto:${email}`} strong style={{ color, fontSize: 13, wordBreak: 'break-all' }}>
              {email}
            </Typography.Link>
            <Button type="primary" icon={<MailOutlined />} size="small" href={`mailto:${email}`} style={{ background: color, borderColor: color, marginTop: 4 }} block>{T("Envoyer un e-mail")}</Button>
          </>
        ) : (
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>{T("Aucune adresse e-mail")}</Typography.Text>
        )}
        {phone && (
          <Button icon={<PhoneOutlined />} size="small" href={`tel:${phone.replace(/\s/g, '')}`} block>
            {phone}
          </Button>
        )}
      </Flex>
    </div>
  )

  return (
    <Popover
      content={content}
      trigger="hover"
      placement="bottom"
      styles={{ body: { padding: '12px 16px 14px', borderRadius: 14 } }}
      mouseEnterDelay={0.1}
      mouseLeaveDelay={0.15}
    >
      <span style={{ display: 'inline-flex', cursor: 'default' }} onClick={(e) => e.stopPropagation()}>
        <AvatarInitiales name={name} size={size} src={src} className="bo-avatar-hover" />
      </span>
    </Popover>
  )
}

/** Avatar + nom (+ sous-titre) : cellule standard des tableaux. */
export function PersonCell({ name, email, phone, subtitle, size = 34, src, extra }) {
  return (
    <Flex align="center" gap={10} style={{ minWidth: 0 }}>
      <AvatarWithPopover name={name} email={email} phone={phone} size={size} src={src} />
      <div style={{ minWidth: 0 }}>
        <Typography.Text strong ellipsis style={{ display: 'block' }}>
          {name} {extra}
        </Typography.Text>
        {(subtitle || email || phone) && (
          <Typography.Text type="secondary" ellipsis style={{ fontSize: 12, display: 'block' }}>
            {subtitle ?? email ?? phone}
          </Typography.Text>
        )}
      </div>
    </Flex>
  )
}
