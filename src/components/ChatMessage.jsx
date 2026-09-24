function ChatMessage({ message, isCurrentPlayer }) {
  return (
    <div className={`chat-message ${isCurrentPlayer ? 'current-player-message' : ''}`}>
      <div className="chat-message-meta">
        <strong>{message.playerName}</strong>
        <time dateTime={message.timestamp}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
        </time>
      </div>
      <p>{message.message}</p>
    </div>
  )
}

export default ChatMessage