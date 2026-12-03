export default function SectionTitle({ eyebrow, title, align = 'left', italic = false, className = '' }) {
  return (
    <div className={`section-title section-title--${align} ${className}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2 className={`heading ${italic ? 'heading--italic' : ''}`}>{title}</h2>
    </div>
  )
}
