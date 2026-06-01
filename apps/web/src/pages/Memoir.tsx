import { useState, useEffect } from 'react'

export default function Memoir() {
  const [messages, setMessages] = useState<{role: string, content: string}[]>([])
  const [input, setInput] = useState('')

  const sendMessage = async () => {
    if (!input.trim()) return
    
    const userMsg = { role: 'user', content: input }
    setMessages([...messages, userMsg])
    setInput('')

    try {
      // 调用AI服务API
      const response = await fetch('http://localhost:8000/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          user_id: 'mock-user-1'
        })
      })
      
      const data = await response.json()
      setMessages(prev => [...prev, data.message])
    } catch (error) {
      // 如果AI服务未启动，使用Mock回复
      console.warn('AI服务未连接，使用Mock模式', error)
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: '（Mock模式）AI服务未启动。请先启动AI服务：cd services/ai-service && python main.py' 
        }])
      }, 500)
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">回忆录写作</h1>
      
      <div className="bg-white rounded-lg shadow h-96 flex flex-col">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs p-3 rounded-lg ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-gray-100'}`}>
                {msg.content}
              </div>
            </div>
          ))}
        </div>
        
        <div className="border-t p-4 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && sendMessage()}
            placeholder="输入你的回忆..."
            className="flex-1 border rounded-lg px-4 py-2"
          />
          <button onClick={sendMessage} className="bg-primary text-white px-6 py-2 rounded-lg">
            发送
          </button>
        </div>
      </div>
    </div>
  )
}
