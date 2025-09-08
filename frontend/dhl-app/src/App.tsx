import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import RatesPage from './pages/RatesPage'
import ShipmentPage from './pages/ShipmentPage'
import TrackingPage from './pages/TrackingPage'
import HistoryPage from './pages/HistoryPage'
import Navbar from './components/Navbar'

const queryClient = new QueryClient()

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-red-50">
      {/* Animated background pattern */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(239,68,68,0.1),transparent_50%),radial-gradient(circle_at_75%_75%,rgba(251,191,36,0.1),transparent_50%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>
      
      <Navbar />
      <main className="container mx-auto px-6 py-12">{children}</main>
      <footer className="border-t border-red-100 bg-white/50 py-8 text-center text-sm text-slate-600 backdrop-blur">
        <div className="container mx-auto px-6">
          © {new Date().getFullYear()} DHL Express Demo - Desarrollado con ❤️
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<Navigate to="/rates" replace />} />
            <Route path="/rates" element={<RatesPage />} />
            <Route path="/shipment" element={<ShipmentPage />} />
            <Route path="/tracking" element={<TrackingPage />} />
            <Route path="/history" element={<HistoryPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  )
}