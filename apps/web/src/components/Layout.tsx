import { Outlet, Link } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="min-h-screen bg-background">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="text-xl font-bold text-primary">忆往昔</Link>
          <nav className="flex gap-6">
            <Link to="/" className="hover:text-primary">首页</Link>
            <Link to="/memoir" className="hover:text-primary">写作</Link>
            <button className="hover:text-primary">登录</button>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}
