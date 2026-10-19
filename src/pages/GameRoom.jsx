import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGame } from '../context/useGame.jsx'
import ChatPanel from '../components/ChatPanel.jsx'
import CustomQuestion from '../components/CustomQuestion.jsx'
import HostControls from '../components/HostControls.jsx'
import QuestionCard from '../components/QuestionCard.jsx'
import RandomQuestionButton from '../components/RandomQuestionButton.jsx'
import TruthDareSelector from '../components/TruthDareSelector.jsx'
import TurnIndicator from '../components/TurnIndicator.jsx'

function GameRoom() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const { room, currentPlayer, activePlayer, chooseTruthOrDare, generateRandomQuestion, submitQuestion, completeTurn, sendChatMessage, endGame, leaveRoom, loadRoom } = useGame()
  const [questionDraft, setQuestionDraft] = useState('')
  const [responseDraft, setResponseDraft] = useState('')
  const [chatDraft, setChatDraft] = useState('')
  const [chatOpen, setChatOpen] = useState(true)
  const [roomLoadState, setRoomLoadState] = useState({ loading: true, notFound: false, error: '' })
  const chatEndRef = useRef(null)

  useEffect(() => {
    let active = true

    async function fetchRoom() {
      const result = await loadRoom(roomId)
      if (active) {
        setRoomLoadState({
          loading: false,
          notFound: Boolean(result.notFound),
          error: result.error?.message || '',
        })
      }
    }

    fetchRoom()
    return () => { active = false }
  }, [loadRoom, roomId])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [room?.chatMessages.length])

  if (roomLoadState.loading) {
    return <section className="page"><p>Loading room...</p></section>
  }

  if (roomLoadState.error) {
    return (
      <section className="page">
        <h1>Unable to load room</h1>
        <p>{roomLoadState.error}</p>
        <Link className="button secondary" to="/">Back home</Link>
      </section>
    )
  }

  if (roomLoadState.notFound) {
    return (
      <section className="page">
        <h1>Room not found</h1>
        <p>This room no longer exists.</p>
        <Link className="button secondary" to="/">Back home</Link>
      </section>
    )
  }

  if (!room || room.roomId !== roomId || !room.gameStarted) {
    return (
      <section className="page">
        <h1>Game is not ready</h1>
        <p>Start a game from its lobby first.</p>
        <Link className="button secondary" to={`/room/${roomId}`}>Back to lobby</Link>
      </section>
    )
  }

  const isSoloMode = room.players.length === 1
  const isActivePlayer = activePlayer?.id === currentPlayer?.id
  const canAskQuestion = Boolean(currentPlayer && room.currentChoice && !room.questionSubmitted && (isSoloMode || !isActivePlayer))

  function handleChoice(choice) {
    if (chooseTruthOrDare(choice)) {
      setQuestionDraft('')
      setResponseDraft('')
    }
  }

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

  function handleSendMessage() {
    if (sendChatMessage(chatDraft)) setChatDraft('')
  }

  return (
    <section className={`page game-room-page ${chatOpen ? 'chat-is-open' : 'chat-is-closed'}`}>
      <div className="game-room-main">
        <p className="eyebrow">Now playing</p>
        <h1>{room.roomName}</h1>
        <TurnIndicator activePlayer={activePlayer} currentPlayer={currentPlayer} choice={room.currentChoice} />
        {room.currentChoice && !room.questionSubmitted ? (
          canAskQuestion ? (
            <div className="question-composer">
              <CustomQuestion choice={room.currentChoice} soloMode={isSoloMode} value={questionDraft} onChange={setQuestionDraft} onSubmit={submitQuestion} />
              <RandomQuestionButton onGenerate={() => setQuestionDraft(generateRandomQuestion())} />
            </div>
          ) : (
            <div className="choice-panel">
              <h2>{activePlayer?.name} chose {room.currentChoice.toUpperCase()}</h2>
              <p>Waiting for another player to ask a question...</p>
            </div>
          )
        ) : room.questionSubmitted ? (
          <QuestionCard choice={room.currentChoice} question={room.currentQuestion} askerName={room.questionAskerName} isActivePlayer={isActivePlayer} response={responseDraft} onResponseChange={setResponseDraft} onComplete={handleCompleteTurn} />
        ) : (
          <div className="choice-panel">
            <h2>{activePlayer?.name} chooses</h2>
            <p>Pick a prompt to start this turn.</p>
            {isActivePlayer ? <TruthDareSelector selectedChoice={room.currentChoice} onSelect={handleChoice} /> : <p>Waiting for {activePlayer?.name} to choose.</p>}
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
          <HostControls isHost={currentPlayer?.isHost} started onEnd={handleEndGame} />
          <button className="button secondary" type="button" onClick={handleLeave}>Leave room</button>
        </div>
      </div>
      {chatOpen && <div className="chat-backdrop" onClick={() => setChatOpen(false)} />}
      {chatOpen && <ChatPanel messages={room.chatMessages} currentPlayerName={currentPlayer?.name} draft={chatDraft} onDraftChange={setChatDraft} onSend={handleSendMessage} chatEndRef={chatEndRef} onClose={() => setChatOpen(false)} />}
      {!chatOpen && <button className="chat-open-button" type="button" onClick={() => setChatOpen(true)} aria-label="Open game chat"><span aria-hidden="true">o</span><span>Chat</span></button>}
    </section>
  )
}

export default GameRoom