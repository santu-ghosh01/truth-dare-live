import { useState } from 'react'

function InvitePanel({ roomId, roomCode }) {
  const [linkFeedback, setLinkFeedback] = useState('Copy Link')
  const [codeFeedback, setCodeFeedback] = useState('Copy Room Code')
  const inviteLink = `${window.location.origin}/room/${roomId}`

  async function copyText(value, setFeedback, defaultFeedback) {
    try {
      await navigator.clipboard.writeText(value)
      setFeedback('Copied!')
    } catch {
      setFeedback('Copy failed')
    }
    window.setTimeout(() => setFeedback(defaultFeedback), 2000)
  }

  function copyLink() {
    return copyText(inviteLink, setLinkFeedback, 'Copy Link')
  }

  function copyRoomCode() {
    return copyText(roomCode, setCodeFeedback, 'Copy Room Code')
  }

  async function shareInvite() {
    const text = `Join my Truth & Dare Live game! ${inviteLink}`
    if (navigator.share) {
      await navigator.share({ title: 'Truth & Dare Live', text, url: inviteLink })
    } else {
      await copyLink()
    }
  }

  return (
    <div className="invite-section">
      <h2>Invite Players</h2>
      <p>Share this code or invite link with your friends. They&apos;ll join this room directly.</p>
      <div className="room-code-row">
        <span>Room code</span>
        <strong>{roomCode}</strong>
        <button className="button" type="button" onClick={copyRoomCode} aria-live="polite">
          {codeFeedback}
        </button>
      </div>
      <div className="invite-actions">
        <button className="button secondary" type="button" onClick={copyLink} aria-live="polite">
          {linkFeedback}
        </button>
        <button className="button whatsapp-button" type="button" onClick={shareInvite}>Share invite</button>
      </div>
    </div>
  )
}

export default InvitePanel