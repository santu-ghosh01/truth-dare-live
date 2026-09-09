import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGame } from '../context/useGame.jsx'

function GameRoom() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const {
    room,
    currentPlayer,
    activePlayer,
    chooseTruthOrDare,
    generateRandomQuestion,
    submitQuestion,
    completeTurn,
    sendChatMessage,
    endGame,
    leaveRoom,
  } = useGame()
  const [questionDraft, setQuestionDraft] = useState('')
  const [responseDraft, setResponseDraft] = useState('')
  const [chatDraft, setChatDraft] = useState('')
  const [chatOpen, setChatOpen] = useState(true)
  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [room?.chatMessages.length])

  if (!room || room.roomId !== roomId || !room.gameStarted) {
    return (
      <section className="page">
        <h1>Game is not ready</h1>
        <p>Start a game from its lobby first.</p>
        <Link className="button secondary" to={`/room/${roomId}`}>Back to lobby</Link>
      </section>
    )
  }

  function handleChoice(choice) {
    if (chooseTruthOrDare(choice)) {
      setQuestionDraft('')
      setResponseDraft('')
    }
  }

  function handleRandomQuestion() {
    setQuestionDraft(generateRandomQuestion())
  }

  function handleSubmitQuestion(event) {
    event.preventDefault()
    submitQuestion(questionDraft)
  }

  const isSoloMode = room?.players.length === 1
  const isActivePlayer = activePlayer?.id === currentPlayer?.id
  const canAskQuestion = Boolean(currentPlayer && room && room.currentChoice && !room.questionSubmitted && (isSoloMode || !isActivePlayer))

  function handleCompleteTurn() {
    if (completeTurn(responseDraft)) {
      setQuestionDraft('')
      setResponseDraft('')
    }
  }

  function handleEndGame() {
    if (endGame()) navigate('/')
  }

  function handleLeave() {
    leaveRoom()
    navigate('/')
  }

  function handleSendMessage(event) {
    event.preventDefault()
    if (sendChatMessage(chatDraft)) setChatDraft('')
  }

  function handleChatKeyDown(event) {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleSendMessage(event)
    }
  }

  return (
    <section className={`page game-room-page ${chatOpen ? 'chat-is-open' : 'chat-is-closed'}`}>
      <div className="game-room-main">
      <p className="eyebrow">Now playing</p>
      <h1>{room.roomName}</h1>
      <div className="turn-banner">
        <span>Current turn</span>
        <strong>{activePlayer?.name}</strong>
        {activePlayer?.id === currentPlayer?.id && <small>That&apos;s you</small>}
      </div>
      {room.currentChoice && !room.questionSubmitted ? (
        canAskQuestion ? (
        <form className="question-form" onSubmit={handleSubmitQuestion}>
          <h2>{isSoloMode ? 'Write your question' : 'Ask a question for this turn'}</h2>
          {!isSoloMode && <p className="question-status">{currentPlayer.name} is asking a question...</p>}
          <textarea
            value={questionDraft}
            onChange={(event) => setQuestionDraft(event.target.value)}
            placeholder={room.currentChoice === 'truth' ? 'Write a truth question...' : 'Write a dare...'}
            required
          />
          <div className="actions">
            <button className="button" type="submit">Ask question</button>
            <button className="button secondary" type="button" onClick={handleRandomQuestion}>Generate Random</button>
          </div>
        </form>
        ) : (
          <div className="choice-panel">
            <h2>{activePlayer?.name} chose {room.currentChoice.toUpperCase()}</h2>
            <p>Waiting for another player to ask a question...</p>
          </div>
        )
      ) : room.questionSubmitted ? (
        <div className={`question-card ${room.currentChoice}`}>
          <span className="card-label">{room.currentChoice}</span>
          <p className="question-status"><strong>{room.questionAskerName}</strong> asked:</p>
          <h2>{room.currentQuestion}</h2>
          <p className="question-status">Question locked</p>
          {isActivePlayer ? (
            room.currentChoice === 'truth' ? (
              <div className="response-form">
                <label htmlFor="truth-answer">Your answer</label>
                <textarea
                  id="truth-answer"
                  value={responseDraft}
                  onChange={(event) => setResponseDraft(event.target.value)}
                  placeholder="Write your answer..."
                  disabled={activePlayer?.id !== currentPlayer?.id}
                  required
                />
                <button className="button" type="button" onClick={handleCompleteTurn}>Submit Answer</button>
              </div>
            ) : (
              <div className="response-form">
                <label htmlFor="dare-response">Response <span>(optional)</span></label>
                <textarea
                  id="dare-response"
                  value={responseDraft}
                  onChange={(event) => setResponseDraft(event.target.value)}
                  placeholder="Add a comment about the dare..."
                  disabled={activePlayer?.id !== currentPlayer?.id}
                />
                <button className="button" type="button" onClick={handleCompleteTurn}>Complete Dare</button>
              </div>
            )
          ) : <p className="question-status">Waiting for {activePlayer?.name}&apos;s {room.currentChoice === 'truth' ? 'answer' : 'dare completion'}...</p>}
        </div>
      ) : (
        <div className="choice-panel">
          <h2>{activePlayer?.name} chooses</h2>
          <p>Pick a prompt to start this turn.</p>
          {activePlayer?.id === currentPlayer?.id ? (
            <div className="actions">
              <button className="button" type="button" onClick={() => handleChoice('truth')}>Truth</button>
              <button className="button dare-button" type="button" onClick={() => handleChoice('dare')}>Dare</button>
            </div>
          ) : <p>Waiting for {activePlayer?.name} to choose.</p>}
        </div>
      )}
      <div className="history">
        <h2>Game history</h2>
        {room.gameHistory.length === 0 ? <p>No completed turns yet.</p> : room.gameHistory.map((turn, index) => (
          <div className="history-row" key={`${turn.timestamp}-${index}`}>
            <strong>{turn.playerName}</strong>
            <span>{turn.choice}: {turn.question}</span>
            <span>Asked by: {turn.askerName || turn.playerName}</span>
            {(turn.answer || turn.response) && <span>{turn.choice === 'truth' ? 'Answer' : 'Response'}: {turn.answer || turn.response}</span>}
            <small>{turn.completionStatus} at {new Date(turn.timestamp).toLocaleTimeString()}</small>
          </div>
        ))}
      </div>
      <div className="actions">
        {currentPlayer?.isHost && <button className="button secondary" type="button" onClick={handleEndGame}>End game</button>}
        <button className="button secondary" type="button" onClick={handleLeave}>Leave room</button>
      </div>
      </div>

      {chatOpen && <div className="chat-backdrop" onClick={() => setChatOpen(false)} />}
      <section className={`chat-panel ${chatOpen ? '' : 'chat-panel-closed'}`} aria-labelledby="chat-heading">
          <div className="chat-heading">
            <div>
              <p className="eyebrow">Stay connected</p>
              <h2 id="chat-heading">Game Chat</h2>
            </div>
            <button className="chat-close-button" type="button" onClick={() => setChatOpen(false)} aria-label="Close game chat">×</button>
          </div>
          <div className="chat-messages" aria-live="polite">
            {room.chatMessages.length === 0 ? (
              <p className="chat-empty">No messages yet. Say hello to the room.</p>
            ) : room.chatMessages.map((chatMessage) => (
              <div className="chat-message" key={chatMessage.id}>
                <div className="chat-message-meta">
                  <strong>{chatMessage.playerName}</strong>
                  <time dateTime={chatMessage.timestamp}>
                    {new Date(chatMessage.timestamp).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                  </time>
                </div>
                <p>{chatMessage.message}</p>
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <form className="chat-form" onSubmit={handleSendMessage}>
            <input
              aria-label="Chat message"
              value={chatDraft}
              onChange={(event) => setChatDraft(event.target.value)}
              onKeyDown={handleChatKeyDown}
              placeholder="Type a message..."
            />
            <button className="button" type="submit">Send</button>
          </form>
      </section>
      {!chatOpen && (
        <button className="chat-open-button" type="button" onClick={() => setChatOpen(true)} aria-label="Open game chat">
          <span aria-hidden="true">◌</span>
          <span>Chat</span>
        </button>
      )}
    </section>
  )
}

export default GameRoom