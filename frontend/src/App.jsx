import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import BuildForm from './pages/BuildForm.jsx'
import FillForm from './pages/FillForm.jsx'
import Responses from './pages/Responses.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/forms/new" element={<BuildForm />} />
        <Route path="/forms/:id/responses" element={<Responses />} />
      </Route>
      <Route path="/forms/:id/fill" element={<FillForm />} />
    </Routes>
  )
}