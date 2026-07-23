import { useEffect, useMemo, useRef, useState } from 'react'

import api from '../api'

function AIChat({ projectId }) {
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Ask me about project status, delays, site constraints, or recent progress.' },
  ])
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const canSend = useMemo(() => message.trim().length > 0 && !loading, [message, loading])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!message.trim() || loading) {
      return
    }

    const userMessage = message.trim()
    setMessages((current) => [...current, { role: 'user', text: userMessage }])
    setMessage('')
    setLoading(true)

    try {
      const response = await api.post('/ai/chat/', {
        project_id: projectId,
        message: userMessage,
      })

      setMessages((current) => [...current, { role: 'ai', text: response.data.reply }])
    } catch (submitError) {
      setMessages((current) => [
        ...current,
        { role: 'ai', text: 'Unable to get an AI response right now. Please try again.' },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/20 md:p-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl font-semibold text-white">AI Chat Assistant</h3>
          <p className="mt-2 text-sm text-slate-400">Ask contextual questions about this project.</p>
        </div>
        <div className="rounded-full bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-200">Live Context</div>
      </div>

      <div className="mt-6 h-80 overflow-y-auto rounded-3xl border border-white/10 bg-slate-950/50 p-4">
        <div className="space-y-3">
          {messages.map((item, index) => (
            <div
              key={`${item.role}-${index}`}
              className={`max-w-[85%] rounded-3xl px-4 py-3 text-sm leading-6 ${
                item.role === 'user'
                  ? 'ml-auto bg-amber-400 text-slate-950'
                  : 'bg-white/8 text-slate-100'
              }`}
            >
              {item.text}
            </div>
          ))}
          {loading ? <div className="text-sm text-slate-400">Typing...</div> : null}
          <div ref={messagesEndRef} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 flex gap-3">
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Ask about delays, missing material, or progress..."
          className="flex-1 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-amber-400/50"
        />
        <button
          type="submit"
          disabled={!canSend}
          className="rounded-2xl bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Send
        </button>
      </form>
    </section>
  )
}

export default AIChat
