import { Link } from 'react-router-dom'

function Home() {
  return (
    <section className="home-page">
      <div className="home-copy">
        <p className="eyebrow">A social game for good company</p>
        <h1>Truth <span>&amp;</span> Dare <em>Live</em></h1>
        <p className="home-subtitle">
          Create a room, invite your friends, and let the chaos begin.
        </p>
        <div className="actions">
          <Link className="button button-primary" to="/create">Create Game <span aria-hidden="true">-&gt;</span></Link>
          <Link className="button button-secondary" to="/join">Join Game</Link>
        </div>
        <p className="home-note">No sign-up required to start a room.</p>
      </div>

      <div className="game-preview" aria-label="Truth and Dare game preview">
        <div className="preview-glow"></div>
        <div className="game-card dare-card">
          <span className="card-label">Dare</span>
          <strong>Make the group laugh.</strong>
          <span className="card-mark">02</span>
        </div>
        <div className="game-card truth-card">
          <span className="card-label">Truth</span>
          <strong>Tell us something unexpected.</strong>
          <span className="card-mark">01</span>
        </div>
        <div className="live-pill"><span></span> Room is warming up</div>
      </div>
    </section>
  )
}

export default Home