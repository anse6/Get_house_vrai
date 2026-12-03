import { Badge, Tag, Tooltip } from 'antd'
import {
  CheckCircleOutlined, ClockCircleOutlined, CloseCircleOutlined, ExclamationCircleOutlined, HomeOutlined, LockOutlined,
  LoginOutlined, LogoutOutlined, MinusCircleOutlined, RollbackOutlined, StopOutlined, SyncOutlined, ToolOutlined, UserOutlined,
  WalletOutlined, CoffeeOutlined, CalendarOutlined, DeleteOutlined, EditOutlined, PlusCircleOutlined, UserAddOutlined,
} from '@ant-design/icons'
import { tmap } from '../i18n'

/**
 * Registre unique de tous les statuts de l'application : libellé, couleur, icône et explication.
 * Une seule source de vérité → le même statut a le même aspect sur toutes les pages.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const STATUSES = tmap({
  reservation: {
    en_attente: { label: 'En attente', color: 'gold', hex: '#d89614', icon: <ClockCircleOutlined />, help: 'À valider par la réception' },
    confirmee: { label: 'Confirmée', color: 'blue', hex: '#2a78d6', icon: <CheckCircleOutlined />, help: 'Arrivée prévue' },
    en_cours: { label: 'En séjour', color: 'green', hex: '#1a9a5b', icon: <SyncOutlined spin />, live: true, help: 'Client arrivé (check-in fait)' },
    terminee: { label: 'Terminée', color: 'default', hex: '#8c8a99', icon: <LogoutOutlined />, help: 'Client parti (check-out fait)' },
    annulee: { label: 'Annulée', color: 'red', hex: '#d9363e', icon: <CloseCircleOutlined />, help: 'Annulée avec un motif' },
    no_show: { label: 'No-show', color: 'volcano', hex: '#e8590c', icon: <StopOutlined />, help: 'Le client ne s’est pas présenté' },
  },
  payment: {
    impaye: { label: 'Impayé', color: 'red', hex: '#d9363e', icon: <ExclamationCircleOutlined />, help: 'Aucun paiement reçu' },
    partiel: { label: 'Partiel', color: 'orange', hex: '#e8590c', icon: <WalletOutlined />, help: 'Acompte reçu, solde à encaisser' },
    paye: { label: 'Payé', color: 'green', hex: '#1a9a5b', icon: <CheckCircleOutlined />, help: 'Entièrement réglé' },
    rembourse: { label: 'Remboursé', color: 'default', hex: '#8c8a99', icon: <RollbackOutlined /> },
  },
  accommodation: {
    disponible: { label: 'Disponible', color: 'green', hex: '#1a9a5b', icon: <CheckCircleOutlined />, help: 'Propre et libre' },
    occupe: { label: 'Occupé', color: 'purple', hex: '#5b3fd0', icon: <UserOutlined />, help: 'Client en séjour' },
    reserve: { label: 'Réservé', color: 'blue', hex: '#2a78d6', icon: <CalendarOutlined />, help: 'Client attendu (séjour réservé, check-in non fait)' },
    nettoyage: { label: 'À nettoyer', color: 'gold', hex: '#c58a00', icon: <CoffeeOutlined />, help: 'Passé en ménage après un départ' },
    maintenance: { label: 'Maintenance', color: 'orange', hex: '#d4600f', icon: <ToolOutlined />, help: 'Panne ou travaux en cours' },
    hors_service: { label: 'Hors service', color: 'red', hex: '#c92a2a', icon: <StopOutlined />, help: 'Retiré de la vente' },
  },
  expense: {
    en_attente: { label: 'À approuver', color: 'gold', hex: '#d89614', icon: <ClockCircleOutlined />, help: 'Saisie par la réception, à valider' },
    approuvee: { label: 'Approuvée', color: 'green', hex: '#1a9a5b', icon: <CheckCircleOutlined />, help: 'Comptée dans le bilan' },
    rejetee: { label: 'Rejetée', color: 'red', hex: '#d9363e', icon: <CloseCircleOutlined />, help: 'Non comptée dans le bilan' },
  },
  contact: {
    nouveau: { label: 'Nouveau', color: 'magenta', hex: '#c41d7f', icon: <ExclamationCircleOutlined />, help: 'Pas encore lu' },
    lu: { label: 'Lu', color: 'blue', hex: '#1677ff', icon: <ClockCircleOutlined />, help: 'Lu, réponse à faire' },
    repondu: { label: 'Répondu', color: 'green', hex: '#1a9a5b', icon: <CheckCircleOutlined />, help: 'Le client a reçu une réponse' },
    archive: { label: 'Archivé', color: 'default', hex: '#8c8a99', icon: <MinusCircleOutlined />, help: 'Classé' },
  },
  user: {
    active: { label: 'Actif', color: 'green', hex: '#1a9a5b', icon: <SyncOutlined spin />, live: true, help: 'Peut se connecter' },
    inactive: { label: 'Désactivé', color: 'default', hex: '#8c8a99', icon: <MinusCircleOutlined />, help: 'Ne peut plus se connecter (historique conservé)' },
    temp_password: { label: 'Mot de passe temporaire', color: 'gold', hex: '#d89614', icon: <LockOutlined />, help: 'Doit le changer à la prochaine connexion' },
  },
  action: {
    login: { label: 'Connexion', color: 'default', icon: <LoginOutlined /> },
    create: { label: 'Création', color: 'purple', icon: <PlusCircleOutlined /> },
    update: { label: 'Modification', color: 'blue', icon: <EditOutlined /> },
    delete: { label: 'Suppression', color: 'red', icon: <DeleteOutlined /> },
    confirm: { label: 'Confirmation', color: 'green', icon: <CheckCircleOutlined /> },
    check_in: { label: 'Check-in', color: 'cyan', icon: <LoginOutlined /> },
    check_out: { label: 'Check-out', color: 'geekblue', icon: <LogoutOutlined /> },
    cancel: { label: 'Annulation', color: 'red', icon: <CloseCircleOutlined /> },
    no_show: { label: 'No-show', color: 'volcano', icon: <StopOutlined /> },
    payment: { label: 'Paiement', color: 'green', icon: <WalletOutlined /> },
    refund: { label: 'Remboursement', color: 'volcano', icon: <RollbackOutlined /> },
    status: { label: 'Statut', color: 'gold', icon: <HomeOutlined /> },
    approuvee: { label: 'Approbation', color: 'green', icon: <CheckCircleOutlined /> },
    rejetee: { label: 'Rejet', color: 'red', icon: <CloseCircleOutlined /> },
    lock: { label: 'Verrouillage', color: 'red', icon: <LockOutlined /> },
    sync: { label: 'Synchronisation', color: 'blue', icon: <SyncOutlined /> },
    password_reset: { label: 'Mot de passe oublié', color: 'orange', icon: <LockOutlined /> },
    account_request: { label: 'Demande de compte', color: 'magenta', icon: <UserAddOutlined /> },
  },
})

// eslint-disable-next-line react-refresh/only-export-components
export const statusMeta = (kind, value) => STATUSES[kind]?.[value] || { label: value || '—', color: 'default', hex: '#8c8a99' }

// eslint-disable-next-line react-refresh/only-export-components
export const statusOptions = (kind) => Object.entries(STATUSES[kind] || {}).map(([value, s]) => ({ value, label: s.label }))

/**
 * <StatusTag kind="reservation" value="confirmee" />
 * mode : "tag" (par défaut, étiquette avec icône) · "dot" (point coloré + texte) · "badge" (pastille seule avec info-bulle)
 */
export default function StatusTag({ kind, value, mode = 'tag', withIcon = true, tooltip = true, suffix }) {
  const s = statusMeta(kind, value)
  let node
  if (mode === 'dot') {
    node = s.live
      ? <Badge status="processing" color={s.hex} text={<span style={{ fontWeight: 600 }}>{s.label}{suffix}</span>} />
      : <Badge color={s.hex} text={<span style={{ fontWeight: 600 }}>{s.label}{suffix}</span>} />
  } else if (mode === 'badge') {
    node = <Badge status={s.live ? 'processing' : undefined} color={s.hex} />
  } else {
    node = (
      <Tag color={s.color} variant="filled" icon={withIcon ? s.icon : undefined} style={{ marginInlineEnd: 0, fontWeight: 600 }}>
        {s.label}
        {suffix}
      </Tag>
    )
  }
  return tooltip && (s.help || mode === 'badge') ? <Tooltip title={mode === 'badge' ? `${s.label}${s.help ? ` — ${s.help}` : ''}` : s.help}>{node}</Tooltip> : node
}
