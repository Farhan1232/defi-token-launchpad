import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Web3Provider } from '@/context/Web3Context'
import Navbar from '@/components/Navbar'
import DemoBanner from '@/components/DemoBanner'
import HomePage from '@/pages/HomePage'
import CreateTokenPage from '@/pages/CreateTokenPage'
import StakingPage from '@/pages/StakingPage'
import MyTokensPage from '@/pages/MyTokensPage'
import ExploreTokensPage from '@/pages/ExploreTokensPage'

export default function App() {
  return (
    <Web3Provider>
      <BrowserRouter>
        <div className="min-h-screen" style={{ background: '#0a0a0f', color: '#ffffff' }}>
          <Navbar />
          <DemoBanner />
          <main>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/create" element={<CreateTokenPage />} />
              <Route path="/staking" element={<StakingPage />} />
              <Route path="/my-tokens" element={<MyTokensPage />} />
              <Route path="/explore" element={<ExploreTokensPage />} />
            </Routes>
          </main>
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#141428',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '12px',
              },
              success: { iconTheme: { primary: '#0ea5e9', secondary: '#fff' } },
              error: { iconTheme: { primary: '#f43f5e', secondary: '#fff' } },
            }}
          />
        </div>
      </BrowserRouter>
    </Web3Provider>
  )
}
