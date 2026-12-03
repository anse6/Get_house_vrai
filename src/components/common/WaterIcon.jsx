import Icon from '@ant-design/icons'

// Goutte d'eau (eau potable) : Ant Design ne fournit pas cette icône.
const DropSvg = () => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
    <path d="M12 2.8C9 6.6 5.5 10.6 5.5 14.6a6.5 6.5 0 0 0 13 0c0-4-3.5-8-6.5-11.8z" />
    <path d="M9 15.2a3 3 0 0 0 3 3" />
  </svg>
)

export default function WaterIcon(props) {
  return <Icon component={DropSvg} {...props} />
}
