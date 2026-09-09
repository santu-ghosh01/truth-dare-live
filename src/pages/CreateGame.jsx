import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useGame } from '../context/useGame.jsx'

function CreateGame() {
  const [playerName, setPlayerName] = useState('')
  const [roomName, setRoomName] = useState('')
  const { createRoom } = useGame()
  const navigate = useNavigate()

  function handleSubmit(event) {
    event.preventDefault()
    const newRoom = createRoom(playerName, roomName)
    navigate(`/room/${newRoom.roomId}`)
  }

  return (
    <section className="page">
      <h1>Create a game</h1>
      <p>Set up a room and invite your friends to play.</p>
      <form className="game-form" onSubmit={handleSubmit}>
        <label htmlFor="player-name">Your name</label>
        <input
          id="player-name"
          required
          value={playerName}
          onChange={(event) => setPlayerName(event.target.value)}
          placeholder="e.g. Alex"
        />
        <label htmlFor="room-name">Room name <span>(optional)</span></label>
        <input
          id="room-name"
          value={roomName}
          onChange={(event) => setRoomName(event.target.value)}
          placeholder="e.g. Friday night"
        />
        <div className="actions">
          <button className="button" type="submit">Create room</button>
          <Link className="button secondary" to="/">Back home</Link>
        </div>
      </form>
    </section>
  )
}

export default CreateGame