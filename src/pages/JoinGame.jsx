import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useGame } from '../context/useGame.jsx'

function JoinGame() {
  const [roomId, setRoomId] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [error, setError] = useState('')
  const { joinRoom } = useGame()
  const navigate = useNavigate()

  function handleSubmit(event) {
    event.preventDefault()
    const result = joinRoom(roomId, playerName)

    if (result.error) {
      setError(result.error)
      return
    }

    navigate(`/room/${roomId.trim()}`)
  }

  return (
    <section className="page">
      <h1>Join a game</h1>
      <p>Enter the room ID shared by your host.</p>
      <form className="game-form" onSubmit={handleSubmit}>
        <label htmlFor="join-name">Your name</label>
        <input
          id="join-name"
          required
          value={playerName}
          onChange={(event) => setPlayerName(event.target.value)}
          placeholder="e.g. Sam"
        />
        <label htmlFor="room-id">Room ID</label>
        <input
          id="room-id"
          required
          value={roomId}
          onChange={(event) => setRoomId(event.target.value)}
          placeholder="Paste a room ID"
        />
        {error && <p className="form-error">{error}</p>}
        <div className="actions">
          <button className="button" type="submit">Join room</button>
          <Link className="button secondary" to="/">Back home</Link>
        </div>
      </form>
    </section>
  )
}

export default JoinGame