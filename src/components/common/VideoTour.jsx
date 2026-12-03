import { Link } from 'react-router-dom'
import { ArrowRightOutlined } from '@ant-design/icons'
import SectionTitle from './SectionTitle'
import VideoCard from './VideoCard'
import { VIDEOS } from '../../data/content'
import { useLang } from '../../i18n/LanguageContext'

// Accueil : visite en vidéo de la terrasse et du jardin
export default function VideoTour() {
  const { t, tr } = useLang()
  const video = VIDEOS[0]
  return (
    <section className="section video-tour">
      <div className="container video-tour__grid">
        <div className="video-tour__text reveal">
          <SectionTitle eyebrow={t('videoTour.eyebrow')} title={t('videoTour.title')} />
          <p className="lead">{t('videoTour.text')}</p>
          <Link to="/gallery#videos" className="link-arrow link-arrow--underline">
            {t('videoTour.cta')} <ArrowRightOutlined />
          </Link>
        </div>
        <div className="reveal">
          <VideoCard video={video} title={tr(video.title)} autoPlayInView />
        </div>
      </div>
    </section>
  )
}
