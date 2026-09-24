function GameStatus({ status }) {
  const labels = { lobby: 'Lobby', playing: 'Playing', completed: 'Completed' }
  return <span className="game-status" aria-label={`Game status: ${labels[status] || status}`}>{labels[status] || status}</span>
}

export default GameStatus