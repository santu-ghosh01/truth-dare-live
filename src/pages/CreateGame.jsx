import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase'

function CreateGame() {
  const [hostName, setHostName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const createRoom = async (e) => {
    e.preventDefault()

    if (!hostName.trim()) {
      setError('Please enter your name')
      return
    }

    setLoading(true)
    setError('')

    const roomCode = Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase()

    const { data: room, error: roomError } = await supabase
      .from('rooms')
      .insert({
        room_code: roomCode,
        host_name: hostName.trim(),
        status: 'lobby',
      })
      .select()
      .single()

    if (roomError) {
      console.error(roomError)
      setError(roomError.message)
      setLoading(false)
      return
    }

    const { data: player, error: playerError } = await supabase
      .from('players')
      .insert({
        room_id: room.id,
        name: hostName.trim(),
        is_host: true,
      })
      .select()
      .single()

    if (playerError) {
      console.error(playerError)
      setError(playerError.message)
      setLoading(false)
      return
    }

    localStorage.setItem('playerId', player.id)
    localStorage.setItem(`truth-dare-player:${room.id}`, player.id)
    localStorage.setItem('playerName', player.name)
    localStorage.setItem('roomId', room.id)
    localStorage.setItem('roomCode', room.room_code)

    navigate(`/room/${room.id}`)
  }

  return (
    <section className="page create-game-page">
      <div className="create-game-card">
        <p className="eyebrow">START A ROOM</p>

        <h1>Create a Game</h1>

        <p className="create-description">
          Create a room and invite your friends.
        </p>

        <form className="create-game-form" onSubmit={createRoom}>
          <input
            className="game-input"
            type="text"
            placeholder="Enter your name"
            value={hostName}
            onChange={(e) => setHostName(e.target.value)}
            maxLength="30"
          />

          <button
            className="button create-button"
            type="submit"
            disabled={loading}
          >
            {loading ? 'Creating...' : 'Create Game →'}
          </button>
        </form>

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

        <p className="create-note">
          No sign-up required. Just share the room code.
        </p>
      </div>
    </section>
  )
}

export default CreateGame