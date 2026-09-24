import { useState } from 'react'

function CustomQuestion({ choice, soloMode, value, onChange, onSubmit, disabled }) {
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    if (!value.trim()) {
      setError('Write a question before submitting.')
      return
    }
    if (onSubmit(value)) {
      onChange('')
      setError('')
    }
  }

  return (
    <form className="question-form" onSubmit={handleSubmit}>
      <h2>{soloMode ? 'Write your question' : 'Ask a question for this turn'}</h2>
      {!soloMode && <p className="question-status">Ask something for the active player.</p>}
      <textarea
        value={value}
        onChange={(event) => { onChange(event.target.value); setError('') }}
        placeholder={choice === 'truth' ? 'Write a truth question...' : 'Write a dare...'}
        disabled={disabled}
        maxLength={300}
      />
      {error && <p className="form-error">{error}</p>}
      <button className="button" type="submit" disabled={disabled}>Ask question</button>
    </form>
  )
}

export default CustomQuestion