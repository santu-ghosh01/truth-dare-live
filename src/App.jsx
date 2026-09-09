import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { GameProvider } from './context/GameContext.jsx'
import CreateGame from './pages/CreateGame.jsx'
import GameRoom from './pages/GameRoom.jsx'
import Home from './pages/Home.jsx'
import JoinGame from './pages/JoinGame.jsx'
import Lobby from './pages/Lobby.jsx'
import './App.css'

function App() {
  return (
    <GameProvider>
      <BrowserRouter>
        <main className="page-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create" element={<CreateGame />} />
            <Route path="/join" element={<JoinGame />} />
            <Route path="/room/:roomId" element={<Lobby />} />
            <Route path="/game/:roomId" element={<GameRoom />} />
          </Routes>
        </main>
      </BrowserRouter>
    </GameProvider>
  )
}

export default App
