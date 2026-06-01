export default function Home() {
  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-4xl font-bold text-primary mb-6">忆往昔</h1>
      <p className="text-lg text-text-secondary mb-8">
        AI驱动的回忆录写作助手，让记录人生故事变得简单
      </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-3">开始写作</h2>
          <p className="text-text-secondary mb-4">与AI对话，轻松记录你的回忆</p>
          <a href="/memoir" className="text-primary hover:underline">开始 →</a>
        </div>
        <div className="p-6 bg-white rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-3">我的回忆录</h2>
          <p className="text-text-secondary mb-4">查看和编辑已保存的回忆录</p>
          <a href="/memoir" className="text-primary hover:underline">查看 →</a>
        </div>
      </div>
    </div>
  )
}
