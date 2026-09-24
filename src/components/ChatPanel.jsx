import ChatMessage from './ChatMessage.jsx'

function ChatPanel({ messages = [], currentPlayerName, draft, onDraftChange, onSend, chatEndRef, onClose }) {
  function handleSubmit(event) {
    event.preventDefault()
    onSend()
  }

  return (
    <section className="chat-panel" aria-labelledby="chat-heading">
      <div className="chat-heading">
        <div><p className="eyebrow">Stay connected</p><h2 id="chat-heading">Game Chat</h2></div>
        <button className="chat-close-button" type="button" onClick={onClose} aria-label="Close game chat">x</button>
      </div>
      <div className="chat-messages" aria-live="polite">
        {messages.length === 0 ? <p className="chat-empty">No messages yet. Say hello to the room.</p> : messages.map((message) => (
          <ChatMessage key={message.id} message={message} isCurrentPlayer={message.playerName === currentPlayerName} />
        ))}
        <div ref={chatEndRef} />
      </div>
      <form className="chat-form" onSubmit={handleSubmit}>
        <input aria-label="Chat message" value={draft} onChange={(event) => onDraftChange(event.target.value)} placeholder="Type a message..." maxLength={500} />
        <button className="button" type="submit">Send</button>
      </form>
    </section>
  )
}

export default ChatPanel