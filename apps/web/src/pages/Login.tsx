export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-6">忆往昔</h1>
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">邮箱</label>
            <input type="email" className="w-full border rounded-lg px-4 py-2" placeholder="your@email.com" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">密码</label>
            <input type="password" className="w-full border rounded-lg px-4 py-2" placeholder="••••••" />
          </div>
          <button type="submit" className="w-full bg-primary text-white py-2 rounded-lg font-medium">
            登录
          </button>
        </form>
        <p className="text-center mt-4 text-sm text-text-secondary">
          还没有账号？<a href="#" className="text-primary">注册</a>
        </p>
      </div>
    </div>
  )
}
