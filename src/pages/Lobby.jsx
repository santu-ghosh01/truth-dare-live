import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGame } from '../context/useGame.jsx'
import HostControls from '../components/HostControls.jsx'
import InvitePanel from '../components/InvitePanel.jsx'
import GameStatus from '../components/GameStatus.jsx'
import PlayerList from '../components/PlayerList.jsx'

function Lobby() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const { room, currentPlayer, startGame, leaveRoom } = useGame()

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

  return (
    <section className="page">
      <p className="eyebrow">Room lobby</p>
      <h1>{room.roomName}</h1>
      <p>Room ID: <strong>{room.roomId}</strong></p>
      <GameStatus status={room.gameStarted ? 'playing' : 'lobby'} />
      <InvitePanel roomId={roomId} />
      <PlayerList players={room.players} activePlayerId={room.gameStarted ? room.players[room.currentPlayerIndex]?.id : ''} />
      <div className="actions">
        <HostControls isHost={currentPlayer?.isHost} onStart={handleStart} />
        <button className="button secondary" type="button" onClick={handleLeave}>Leave room</button>
      </div>
    </section>
  )
}

export default Lobby