import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Memoir from './pages/Memoir'
import Login from './pages/Login'
import Layout from './components/Layout'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="memoir" element={<Memoir />} />
          <Route path="memoir/:id" element={<Memoir />} />
        </Route>
        <Route path="/login" element={<Login />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
