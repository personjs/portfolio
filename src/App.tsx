import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import About from './pages/About'
import NotFound from './pages/NotFound'
import type { Manifest } from './types'

export default function App({ manifest: _manifest }: { manifest: Manifest }) {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
