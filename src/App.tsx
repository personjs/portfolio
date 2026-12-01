import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import About from './pages/About'
import GalleryPage from './pages/GalleryPage'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import type { Manifest } from './types'

export default function App({ manifest }: { manifest: Manifest }) {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home manifest={manifest} />} />
        <Route path="/g/:slug" element={<GalleryPage manifest={manifest} />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
