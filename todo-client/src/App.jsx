import { useEffect, useState } from 'react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'

function App() {
  const [orientation, setOrientation] = useState(() =>
    window.innerWidth > window.innerHeight ? 'landscape' : 'portrait'
  )

  const [todos, setTodos] = useState([])
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [loadingTodos, setLoadingTodos] = useState(true)
  const [sending, setSending] = useState(false)

  const fetchTodos = async () => {
    try {
      setLoadingTodos(true)

      const response = await axios.get('http://localhost:5000/api/todos')

      setTodos(response.data)
    } catch (error) {
      console.error('Failed to fetch todos:', error)
    } finally {
      setLoadingTodos(false)
    }
  }

  const sendMessage = async () => {
    if (!message.trim() || sending) return

    const userMessage = message.trim()

    setMessage('')

    setMessages((current) => [
      ...current,
      {
        role: 'user',
        content: userMessage,
      },
    ])

    try {
      setSending(true)

      const response = await axios.post(
        'http://localhost:5000/api/chat',
        {
          message: userMessage,
        }
      )

      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: response.data.response,
        },
      ])

      // MCP may have changed MongoDB
      await fetchTodos()
    } catch (error) {
      console.error('Chat error:', error)

      setMessages((current) => [
        ...current,
        {
          role: 'assistant',
          content: 'Sorry, something went wrong.',
        },
      ])
    } finally {
      setSending(false)
    }
  }

  useEffect(() => {
    fetchTodos()

    const updateOrientation = () => {
      const newOrientation =
        window.innerWidth > window.innerHeight
          ? 'landscape'
          : 'portrait'

      setOrientation(newOrientation)
    }

    window.addEventListener('resize', updateOrientation)
    window.addEventListener('orientationchange', updateOrientation)

    updateOrientation()

    return () => {
      window.removeEventListener('resize', updateOrientation)
      window.removeEventListener('orientationchange', updateOrientation)
    }
  }, [])

  const completedCount = todos.filter((todo) => todo.completed).length

  return (
    <div
      className={`min-h-screen w-screen overflow-hidden bg-[#17191d] text-gray-200 ${
        orientation === 'landscape' ? 'flex' : 'flex flex-col'
      }`}
    >
      {/* =====================================================
          TODO PANEL
      ====================================================== */}

      <section
        className={`relative flex flex-col ${
          orientation === 'landscape'
            ? 'h-screen w-[60%]'
            : 'h-[58vh] w-full'
        }`}
      >
        {/* Header */}
        <header className="flex items-center justify-between px-8 py-7">
          <div>
            <div className="flex items-center gap-3">
              <div
                className="
                  flex h-11 w-11 items-center justify-center
                  rounded-xl
                  bg-[#17191d]
                  shadow-[6px_6px_12px_#0d0e10,-6px_-6px_12px_#21242a]
                "
              >
                <svg
                  className="h-5 w-5 text-blue-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                </svg>
              </div>

              <div>
                <h1 className="text-xl font-semibold tracking-tight text-gray-100">
                  My Tasks
                </h1>

                <p className="mt-0.5 text-xs text-gray-500">
                  {completedCount} of {todos.length} completed
                </p>
              </div>
            </div>
          </div>

          {/* Status */}
          <div
            className="
              flex items-center gap-2
              rounded-full
              bg-[#17191d]
              px-4 py-2
              text-xs text-gray-400
              shadow-[inset_2px_2px_5px_#0d0e10,inset_-2px_-2px_5px_#21242a]
            "
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
            All systems ready
          </div>
        </header>

        {/* Todo content */}
        <main className="flex-1 overflow-y-auto px-8 pb-8">
          <div className="mx-auto max-w-3xl">
            {/* Progress */}
            <div
              className="
                mb-7 rounded-2xl
                bg-[#17191d]
                p-5
                shadow-[8px_8px_16px_#0d0e10,-8px_-8px_16px_#21242a]
              "
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                  Progress
                </span>

                <span className="text-sm font-medium text-blue-400">
                  {todos.length
                    ? Math.round((completedCount / todos.length) * 100)
                    : 0}
                  %
                </span>
              </div>

              <div
                className="
                  h-2 overflow-hidden rounded-full
                  bg-[#17191d]
                  shadow-[inset_2px_2px_4px_#0d0e10,inset_-2px_-2px_4px_#21242a]
                "
              >
                <div
                  className="h-full rounded-full bg-blue-500 transition-all duration-500"
                  style={{
                    width: `${
                      todos.length
                        ? (completedCount / todos.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Todo list */}
            <div className="space-y-4">
              {todos.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                />
              ))}
            </div>

            {/* Hint */}
            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-gray-600">
              <span>Manage your tasks through</span>

              <span className="font-medium text-blue-400/70">
                AI chat
              </span>

              <span>→</span>
            </div>
          </div>
        </main>
      </section>

      {/* =====================================================
          CHAT PANEL
      ====================================================== */}

      <section
        className={`relative flex flex-col ${
          orientation === 'landscape'
            ? 'h-screen w-[40%]'
            : 'h-[42vh] w-full'
        }`}
      >
        {/* Vertical divider */}
        {orientation === 'landscape' && (
          <div
            className="
              absolute left-0 top-8 h-[calc(100%-4rem)] w-px
              bg-[#292c32]
            "
          />
        )}

        {/* Chat header */}
        <header className="flex items-center justify-between px-8 py-7">
          <div className="flex items-center gap-3">
            <div
              className="
                flex h-11 w-11 items-center justify-center
                rounded-xl
                bg-[#17191d]
                shadow-[6px_6px_12px_#0d0e10,-6px_-6px_12px_#21242a]
              "
            >
              <svg
                className="h-5 w-5 text-purple-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7A8.38 8.38 0 014 11.5a8.5 8.5 0 018.5-8.5 8.5 8.5 0 018.5 8.5z" />
              </svg>
            </div>

            <div>
              <h2 className="text-xl font-semibold tracking-tight text-gray-100">
                Assistant
              </h2>

              <p className="mt-0.5 text-xs text-gray-500">
                Manage tasks with natural language
              </p>
            </div>
          </div>

          <button
            className="
              flex h-9 w-9 items-center justify-center
              rounded-xl
              bg-[#17191d]
              text-gray-500
              transition-all
              hover:text-gray-300
              shadow-[4px_4px_8px_#0d0e10,-4px_-4px_8px_#21242a]
              active:shadow-[inset_3px_3px_6px_#0d0e10,inset_-3px_-3px_6px_#21242a]
            "
            title="New conversation"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </header>

        {/* Chat messages */}
        <main className="flex-1 overflow-y-auto px-8 pb-4">
          <div className="mx-auto max-w-xl space-y-5">
            {messages.map((msg, index) => {
              const isUser = msg.role === 'user'

              return (
                <div
                  key={index}
                  className={`flex ${
                    isUser ? 'justify-end' : 'items-start gap-3'
                  }`}
                >
                  {!isUser && (
                    <div
                      className="
                        mt-1 flex h-8 w-8 shrink-0 items-center justify-center
                        rounded-lg
                        bg-[#17191d]
                        text-purple-400
                        shadow-[4px_4px_8px_#0d0e10,-4px_-4px_8px_#21242a]
                      "
                    >
                      <span className="text-xs font-bold">AI</span>
                    </div>
                  )}

                  <div
                    className={`
                      max-w-[85%]
                      rounded-2xl
                      px-4 py-3
                      text-sm leading-relaxed
                      ${
                        isUser
                          ? 'rounded-br-md bg-[#1b1e24] text-gray-300 shadow-[5px_5px_10px_#0d0e10,-5px_-5px_10px_#21242a]'
                          : 'rounded-tl-md bg-[#17191d] text-gray-400 shadow-[6px_6px_12px_#0d0e10,-6px_-6px_12px_#21242a]'
                      }
                    `}
                  >
                    <ReactMarkdown
                      components={{
                        strong: ({ children }) => (
                          <strong className="font-semibold text-gray-200">
                            {children}
                          </strong>
                        ),
                        p: ({ children }) => (
                          <p className="mb-2 last:mb-0">{children}</p>
                        ),
                        ul: ({ children }) => (
                          <ul className="my-2 list-disc space-y-1 pl-5">
                            {children}
                          </ul>
                        ),
                        ol: ({ children }) => (
                          <ol className="my-2 list-decimal space-y-1 pl-5">
                            {children}
                          </ol>
                        ),
                        code: ({ children }) => (
                          <code className="rounded bg-[#101216] px-1.5 py-0.5 text-purple-300">
                            {children}
                          </code>
                        ),
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </div>
              )
            })}

            {sending && (
              <div className="flex items-start gap-3">
                <div
                  className="
                    mt-1 flex h-8 w-8 items-center justify-center
                    rounded-lg
                    bg-[#17191d]
                    text-purple-400
                    shadow-[4px_4px_8px_#0d0e10,-4px_-4px_8px_#21242a]
                  "
                >
                  <span className="text-xs font-bold">AI</span>
                </div>

                <div
                  className="
                    rounded-2xl rounded-tl-md
                    bg-[#17191d]
                    px-4 py-3
                    text-sm text-gray-600
                    shadow-[6px_6px_12px_#0d0e10,-6px_-6px_12px_#21242a]
                  "
                >
                  Thinking...
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Input */}
        <div className="px-8 pb-7 pt-3">
          <div className="mx-auto max-w-xl">
            <div
              className="
                flex items-center gap-3
                rounded-2xl
                bg-[#17191d]
                p-2
                pl-5
                shadow-[inset_5px_5px_10px_#0d0e10,inset_-5px_-5px_10px_#21242a]
              "
            >
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendMessage()
                  }
                }}
                placeholder="Ask me to manage your tasks..."
                className="
                  min-w-0 flex-1
                  bg-transparent
                  py-2
                  text-sm text-gray-200
                  outline-none
                  placeholder:text-gray-600
                "
              />

              <button
                onClick={sendMessage}
                disabled={!message.trim()}
                className="
                  flex h-10 w-10 shrink-0 items-center justify-center
                  rounded-xl
                  bg-[#17191d]
                  text-blue-400
                  transition-all
                  shadow-[5px_5px_10px_#0d0e10,-5px_-5px_10px_#21242a]
                  hover:text-blue-300
                  active:shadow-[inset_3px_3px_6px_#0d0e10,inset_-3px_-3px_6px_#21242a]
                  disabled:cursor-not-allowed
                  disabled:text-gray-700
                  disabled:shadow-none
                "
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M22 2L11 13" />
                  <path d="M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </button>
            </div>

            <p className="mt-3 text-center text-[10px] text-gray-700">
              AI actions are performed through MCP
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}


/* =========================================================
   TODO ITEM
========================================================= */

function TodoItem({ todo }) {
  return (
    <div
      className={`
        group flex items-center gap-4
        rounded-2xl
        bg-[#17191d]
        px-5 py-4
        transition-all duration-200
        ${
          todo.completed
            ? 'shadow-[inset_3px_3px_7px_#0d0e10,inset_-3px_-3px_7px_#21242a]'
            : 'shadow-[7px_7px_14px_#0d0e10,-7px_-7px_14px_#21242a]'
        }
      `}
    >
      {/* Checkbox */}
      <button
        className={`
          flex h-6 w-6 shrink-0 items-center justify-center
          rounded-lg
          transition-all duration-200
          ${
            todo.completed
              ? 'bg-blue-500 text-white shadow-[inset_2px_2px_4px_rgba(0,0,0,0.25)]'
              : 'bg-[#17191d] text-transparent shadow-[3px_3px_6px_#0d0e10,-3px_-3px_6px_#21242a]'
          }
        `}
      >
        <svg
          className="h-3.5 w-3.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        >
          <path d="M5 12l4 4L19 6" />
        </svg>
      </button>

      {/* Todo text */}
      <div className="min-w-0 flex-1">
        <p
          className={`
            truncate text-sm font-medium transition-all
            ${
              todo.completed
                ? 'text-gray-600 line-through'
                : 'text-gray-300'
            }
          `}
        >
          {todo.title}
        </p>

        <p className="mt-1 text-[10px] uppercase tracking-wider text-gray-700">
          {todo.completed ? 'Completed' : 'Pending'}
        </p>
      </div>

      {/* AI indicator */}
      <div
        className="
          hidden rounded-lg px-2 py-1
          text-[9px] uppercase tracking-wider
          text-gray-700
          transition-colors
          group-hover:text-purple-400/60
          sm:block
        "
      >
        MCP
      </div>
    </div>
  )
}

export default App