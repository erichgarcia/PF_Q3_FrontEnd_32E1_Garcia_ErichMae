import { useState } from 'react'
import './index.css'

const API_BASE_URL = 'http://localhost:5100/api/todo'

function App() {
  const [state, setState] = useState({
    todos: [],
    loading: false,
    error: null,
    newTaskInput: ''
  })

  const updateState = (updates) => {
    setState((prevState) => ({ ...prevState, ...updates }))
  }

  const loadTodos = async () => {
    updateState({ loading: true, error: null })

    try {
      const response = await fetch(API_BASE_URL)
      if (!response.ok) throw new Error('Failed to fetch todos.')
      const data = await response.json()
      updateState({ todos: data, loading: false })
    } catch (err) {
      updateState({ error: err.message, loading: false })
    }
  }

  const addTodo = async (e) => {
    e.preventDefault()
    if (!state.newTaskInput.trim()) return

    updateState({ loading: true, error: null })

    try {
      const newTodo = { task: state.newTaskInput, isCompleted: false }

      const response = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTodo)
      })

      if (!response.ok) throw new Error('Failed to create todo.')

      const createdTodo = await response.json()

      updateState({
        todos: [...state.todos, createdTodo],
        newTaskInput: '',
        loading: false
      })
    } catch (err) {
      updateState({ error: err.message, loading: false })
    }
  }

  const toggleCompletion = async (todo) => {
    updateState({ loading: true, error: null })

    try {
      const updatedTodo = { ...todo, isCompleted: !todo.isCompleted }

      const response = await fetch(`${API_BASE_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedTodo)
      })

      if (!response.ok) throw new Error('Failed to update todo.')

      updateState({
        todos: state.todos.map((t) => (t.id === todo.id ? updatedTodo : t)),
        loading: false
      })
    } catch (err) {
      updateState({ error: err.message, loading: false })
    }
  }

  const deleteTodo = async (id) => {
    updateState({ loading: true, error: null })

    try {
      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) throw new Error('Failed to delete todo.')

      updateState({
        todos: state.todos.filter((todo) => todo.id !== id),
        loading: false
      })
    } catch (err) {
      updateState({ error: err.message, loading: false })
    }
  }

  return (
    <div className="container">
      <h1>Advanced State Todo</h1>

      <button onClick={loadTodos} disabled={state.loading}>
        {state.loading ? 'Loading...' : 'Load Data From API'}
      </button>

      {state.error && <p style={{ color: 'red' }}>{state.error}</p>}

      <form onSubmit={addTodo} style={{ marginTop: '20px' }}>
        <input
          type="text"
          placeholder="Add a new task..."
          value={state.newTaskInput}
          onChange={(e) => updateState({ newTaskInput: e.target.value })}
          disabled={state.loading}
        />
        <button
          type="submit"
          disabled={state.loading || !state.newTaskInput.trim()}
        >
          Add
        </button>
      </form>

      <ul>
        {state.todos.length === 0 && !state.loading && <li>No tasks loaded.</li>}

        {state.todos.map((todo) => (
          <li
            key={todo.id}
            style={{
              textDecoration: todo.isCompleted ? 'line-through' : 'none',
              marginTop: '10px'
            }}
          >
            <input
              type="checkbox"
              checked={todo.isCompleted}
              onChange={() => toggleCompletion(todo)}
              disabled={state.loading}
            />
            <span style={{ marginLeft: '8px', marginRight: '10px' }}>
              {todo.task}
            </span>
            <button onClick={() => deleteTodo(todo.id)} disabled={state.loading}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App