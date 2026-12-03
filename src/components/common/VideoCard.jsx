import { useEffect, useRef } from 'react'

// Vidéo du site : sans son, avec image d'aperçu. autoPlayInView : lecture automatique quand la vidéo est
// visible à l'écran (et pause sinon) ; sinon, le visiteur lance la lecture avec les contrôles.
export default function VideoCard({ video, title, autoPlayInView = false, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!autoPlayInView || !el || typeof IntersectionObserver === 'undefined') return undefined
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {})
        else el.pause()
      },
      { threshold: 0.4 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [autoPlayInView])

  return (
    <figure className={`video-card video-card--${video.orientation} ${className}`}>
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        muted
        loop
        playsInline
        controls
        preload={autoPlayInView ? 'metadata' : 'none'}
        aria-label={title}
      />
      {title && <figcaption>{title}</figcaption>}
    </figure>
  )
}
