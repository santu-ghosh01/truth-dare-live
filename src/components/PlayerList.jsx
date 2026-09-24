function PlayerList({ players = [], activePlayerId }) {
  return (
    <div className="player-list">
      <h2>Players ({players.length})</h2>
      {players.length === 0 ? <p>No players have joined yet.</p> : players.map((player) => (
        <div className="player-row" key={player.id}>
          <span>{player.name} {player.id === activePlayerId && <strong className="turn-tag">Turn</strong>}</span>
          {player.isHost && <span className="host-badge">Host</span>}
        </div>
      ))}
    </div>
  )
}

export default PlayerList