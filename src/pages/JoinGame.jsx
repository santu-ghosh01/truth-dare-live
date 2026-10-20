import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase.js'
import { insertRoomPlayer } from '../services/players.js'

function JoinGame() {
  const [roomCode, setRoomCode] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const joiningRef = useRef(false)

  async function handleSubmit(event) {
    event.preventDefault()
    if (joiningRef.current) return
    joiningRef.current = true
    setError('')
    setLoading(true)

    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .select('*')
      .eq('room_code', roomCode.trim().toUpperCase())
      .maybeSingle()

    if (roomError) {
      console.error(roomError)
      setError(roomError.message)
      setLoading(false)
      joiningRef.current = false
      return
    }

    if (!room) {
      setError('No room was found with that room code.')
      setLoading(false)
      joiningRef.current = false
      return
    }

    const { data: player, error: playerError } = await insertRoomPlayer(
      room.id,
      playerName,
    )

    if (playerError) {
      console.error(playerError)
      setError(playerError.message)
      setLoading(false)
      joiningRef.current = false
      return
    }

    localStorage.setItem('playerId', player.id)
    localStorage.setItem(`truth-dare-player:${room.id}`, String(player.id))
    localStorage.setItem('playerName', player.name)
    localStorage.setItem('roomId', room.id)
    localStorage.setItem('roomCode', room.room_code)

    navigate(`/room/${room.id}`)
  }

  return (
    <section className="page">
      <h1>Join a game</h1>
      <p>Enter the room code shared by your host.</p>
      <form className="game-form" onSubmit={handleSubmit}>
        <label htmlFor="join-name">Your name</label>
        <input
          id="join-name"
          required
          value={playerName}
          onChange={(event) => setPlayerName(event.target.value)}
          placeholder="e.g. Sam"
        />
        <label htmlFor="room-id">Room code</label>
        <input
          id="room-id"
          required
          value={roomCode}
          onChange={(event) => setRoomCode(event.target.value)}
          placeholder="Enter a room code"
        />
        {error && <p className="form-error">{error}</p>}
        <div className="actions">
          <button className="button" type="submit" disabled={loading}>{loading ? 'Joining...' : 'Join room'}</button>
          <Link className="button secondary" to="/">Back home</Link>
        </div>
      </form>
    </section>
  )
}

export default JoinGame