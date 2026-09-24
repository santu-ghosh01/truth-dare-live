function HostControls({ isHost, onEnd, onStart, started = false }) {
  if (!isHost) return null

  return started ? (
    <button className="button secondary" type="button" onClick={onEnd}>End game</button>
  ) : (
    <button className="button" type="button" onClick={onStart}>Start game</button>
  )
}

export default HostControls