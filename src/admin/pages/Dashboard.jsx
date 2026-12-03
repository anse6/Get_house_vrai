import { useAuth } from '../auth/AuthContext'
import AdminDashboard from './AdminDashboard'
import ReceptionDashboard from './ReceptionDashboard'

export default function Dashboard() {
  const { isManager } = useAuth()
  return isManager ? <AdminDashboard /> : <ReceptionDashboard />
}
