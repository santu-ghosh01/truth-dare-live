import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGame } from '../context/useGame.jsx'
import HostControls from '../components/HostControls.jsx'
import InvitePanel from '../components/InvitePanel.jsx'
import GameStatus from '../components/GameStatus.jsx'
import PlayerList from '../components/PlayerList.jsx'
import { insertRoomPlayer } from '../services/players.js'

function Lobby() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const { room, currentPlayer, startGame, leaveRoom, loadRoom } = useGame()
  const [loadState, setLoadState] = useState({ loading: true, notFound: false, error: '' })
  const [startError, setStartError] = useState('')
  const [playerName, setPlayerName] = useState('')
  const [joinError, setJoinError] = useState('')
  const [joining, setJoining] = useState(false)
  const [joined, setJoined] = useState(false)
  const joiningRef = useRef(false)

  useEffect(() => {
    let active = true

    async function fetchRoom(showLoading = false) {
      if (showLoading) setLoadState({ loading: true, notFound: false, error: '' })
      const result = await loadRoom(roomId)
      if (!active) return
      setLoadState({
        loading: false,
        notFound: Boolean(result.notFound),
        error: result.error?.message || '',
      })
      if (result.room?.gameStarted) navigate(`/game/${roomId}`)
    }

    fetchRoom(true)
    const refreshTimer = window.setInterval(() => fetchRoom(), 2000)
    return () => {
      active = false
      window.clearInterval(refreshTimer)
    }
  }, [loadRoom, navigate, roomId])

  if (loadState.loading) {
    return <section className="page"><p>Loading room...</p></section>
  }

  if (loadState.error) {
    return (
      <section className="page">
        <h1>Unable to load room</h1>
        <p>{loadState.error}</p>
        <Link className="button secondary" to="/">Back home</Link>
      </section>
    )
  }

  if (loadState.notFound || !room || room.roomId !== roomId) {
    return (
      <section className="page">
        <h1>Room not found</h1>
        <p>This room may have expired or the invitation link may be invalid.</p>
        <Link className="button secondary" to="/">Back home</Link>
      </section>
    )
  }

  function handleLeave() {
    leaveRoom()
    navigate('/')
  }

  async function handleJoin(event) {
    event.preventDefault()
    if (!room || joiningRef.current || !playerName.trim()) return

    joiningRef.current = true
    setJoinError('')
    setJoining(true)
    const { data: player, error } = await insertRoomPlayer(room.roomId, playerName)

    if (error) {
      console.error(error)
      setJoinError(`Unable to join this room: ${error.message}`)
      setJoining(false)
      joiningRef.current = false
      return
    }

    localStorage.setItem('playerId', String(player.id))
    localStorage.setItem(`truth-dare-player:${room.roomId}`, String(player.id))
    localStorage.setItem('playerName', player.name)
    localStorage.setItem('roomId', room.roomId)
    setJoined(true)
    await loadRoom(room.roomId)
    setJoining(false)
  }

  async function handleStart() {
    setStartError('')
    if (await startGame()) {
      navigate(`/game/${room.roomId}`)
    } else {
      setStartError('Only the host can start this game, and the room must still be in the lobby.')
    }
  }

  return (
    <section className="page">
      <p className="eyebrow">Room lobby</p>
      <h1>{room.roomName}</h1>
      <GameStatus status={room.gameStarted ? 'playing' : 'lobby'} />
      <InvitePanel roomId={roomId} roomCode={room.roomCode} />
      <PlayerList players={room.players} activePlayerId={room.gameStarted ? room.players[room.currentPlayerIndex]?.id : ''} />
      {!currentPlayer && !joined && (
        <form className="game-form" onSubmit={handleJoin}>
          <label htmlFor="invite-player-name">Your name</label>
          <input
            id="invite-player-name"
            required
            maxLength="30"
            value={playerName}
            onChange={(event) => setPlayerName(event.target.value)}
            placeholder="e.g. Sam"
          />
          {joinError && <p className="form-error">{joinError}</p>}
          <button className="button" type="submit" disabled={joining}>
            {joining ? 'Joining...' : 'Join room'}
          </button>
        </form>
      )}
      {startError && <p className="form-error">{startError}</p>}
      <div className="actions">
        {currentPlayer && <HostControls isHost={currentPlayer.isHost} onStart={handleStart} />}
        {currentPlayer && <button className="button secondary" type="button" onClick={handleLeave}>Leave room</button>}
      </div>
    </section>
  )
}

export default Lobby