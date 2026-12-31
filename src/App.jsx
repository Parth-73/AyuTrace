import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import FarmerLogin from './pages/Farmer/FarmerLogin'
import FarmerDashboard from './pages/Farmer/FarmerDashboardNew'
import ProcessorLogin from './pages/Processor/ProcessorLogin'
import ProcessorDashboard from './pages/Processor/ProcessorDashboardNew'
import ManufacturerLogin from './pages/Manufacturer/ManufacturerLogin'
import ManufacturerDashboard from './pages/Manufacturer/ManufacturerDashboardNew'
import LabLogin from './pages/Lab/LabLogin'
import LabDashboard from './pages/Lab/LabDashboardNew'
import AddLabTest from './pages/Lab/AddLabTest'
import DistributorLogin from './pages/Distributor/DistributorLogin'
import DistributorDashboard from './pages/Distributor/DistributorDashboardNew'
import QRScanner from './pages/QRScanner'
import About from './pages/About'
import Contact from './pages/Contact'
import VerifyProduct from './pages/Consumer/VerifyProduct'
import ConsumerDashboard from './pages/Consumer/ConsumerDashboard'
import SupplyChainGraph from './pages/Consumer/SupplyChainGraph'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Router basename={import.meta.env.BASE_URL}>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/farmer/login" element={<FarmerLogin />} />
            <Route path="/farmer/dashboard" element={<FarmerDashboard />} />
            <Route path="/processor/login" element={<ProcessorLogin />} />
            <Route path="/processor/dashboard" element={<ProcessorDashboard />} />
            <Route path="/manufacturer/login" element={<ManufacturerLogin />} />
            <Route path="/manufacturer/dashboard" element={<ManufacturerDashboard />} />
            <Route path="/lab/login" element={<LabLogin />} />
            <Route path="/lab/dashboard" element={<LabDashboard />} />
            <Route path="/lab/add-test" element={<AddLabTest />} />
            <Route path="/distributor/login" element={<DistributorLogin />} />
            <Route path="/distributor/dashboard" element={<DistributorDashboard />} />
            <Route path="/scan" element={<QRScanner />} />
            <Route path="/consumer" element={<ConsumerDashboard />} />
            <Route path="/supply-chain" element={<SupplyChainGraph />} />
            <Route path="/verify/:batchId" element={<VerifyProduct />} />
            <Route path="/verify" element={<VerifyProduct />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  )
}

export default App
