import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGame } from '../context/useGame.jsx'

function Lobby() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const { room, currentPlayer, startGame, leaveRoom } = useGame()
  const [copyFeedback, setCopyFeedback] = useState('Copy Link')

  if (!room || room.roomId !== roomId) {
    return (
      <section className="page">
        <h1>Room not found</h1>
        <p>Create or join a room in this browser session first.</p>
        <Link className="button secondary" to="/">Back home</Link>
      </section>
    )
  }

  function handleLeave() {
    leaveRoom()
    navigate('/')
  }

  function handleStart() {
    if (startGame()) navigate(`/game/${room.roomId}`)
  }

  const inviteLink = `${window.location.origin}/room/${roomId}`
  const shareMessage = `\u{1F3AD} Join my Truth & Dare Live game!\nLet's play together. Join here: ${inviteLink}`
  const whatsappLink = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(inviteLink)
      setCopyFeedback('Copied!')
    } catch {
      setCopyFeedback('Copy failed')
    }
    window.setTimeout(() => setCopyFeedback('Copy Link'), 2000)
  }

  return (
    <section className="page">
      <p className="eyebrow">Room lobby</p>
      <h1>{room.roomName}</h1>
      <p>Room ID: <strong>{room.roomId}</strong></p>
      <div className="invite-section">
        <h2>Invite Players</h2>
        <p>Share this link with your friends. They&apos;ll join this room directly.</p>
        <div className="invite-link-row">
          <input aria-label="Room invite link" readOnly value={inviteLink} />
          <button className="button" type="button" onClick={handleCopyLink}>{copyFeedback}</button>
        </div>
        <a className="button whatsapp-button" href={whatsappLink} target="_blank" rel="noreferrer">
          Share on WhatsApp
        </a>
      </div>
      <div className="player-list">
        <h2>Players ({room.players.length})</h2>
        {room.players.map((player) => (
          <div className="player-row" key={player.id}>
            <span>{player.name}</span>
            {player.isHost && <span className="host-badge">Host</span>}
          </div>
        ))}
      </div>
      <div className="actions">
        {currentPlayer?.isHost && (
          <button className="button" type="button" onClick={handleStart}>Start game</button>
        )}
        <button className="button secondary" type="button" onClick={handleLeave}>Leave room</button>
      </div>
    </section>
  )
}

export default Lobby