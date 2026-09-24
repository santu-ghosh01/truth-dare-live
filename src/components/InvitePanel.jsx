import { useState } from 'react'

function InvitePanel({ roomId }) {
  const [feedback, setFeedback] = useState('Copy Link')
  const inviteLink = `${window.location.origin}/room/${roomId}`

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(inviteLink)
      setFeedback('Copied!')
    } catch {
      setFeedback('Copy failed')
    }
    window.setTimeout(() => setFeedback('Copy Link'), 2000)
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
      <p>Share this link with your friends. They&apos;ll join this room directly.</p>
      <div className="invite-link-row">
        <input aria-label="Room invite link" readOnly value={inviteLink} />
        <button className="button" type="button" onClick={copyLink}>{feedback}</button>
      </div>
      <button className="button whatsapp-button" type="button" onClick={shareInvite}>Share invite</button>
    </div>
  )
}

export default InvitePanel