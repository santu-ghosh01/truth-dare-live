function TurnIndicator({ activePlayer, currentPlayer, choice }) {
  return (
    <div className="turn-banner">
      <span>Current turn</span>
      <strong>{activePlayer?.name || 'Waiting for a player'}</strong>
      {activePlayer?.id === currentPlayer?.id && <small>That&apos;s you</small>}
      {choice && <small>Choice: {choice.toUpperCase()}</small>}
    </div>
  )
}

export default TurnIndicator