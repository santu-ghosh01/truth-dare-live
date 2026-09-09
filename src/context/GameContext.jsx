import { useRef, useState } from 'react'
import { GameContext } from './GameContextInstance.jsx'
import { dareQuestions, truthQuestions } from '../data/questions.js'

function createId(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

function createEmptyRoom(roomId, roomName, player) {
  return {
    roomId,
    roomName,
    hostId: player.id,
    players: [player],
    currentPlayerIndex: 0,
    currentQuestion: '',
    currentChoice: '',
    questionSubmitted: false,
    questionAskerId: '',
    questionAskerName: '',
    gameHistory: [],
    chatMessages: [],
    gameStarted: false,
  }
}

export function GameProvider({ children }) {
  const [room, setRoom] = useState(null)
  const [currentPlayerId, setCurrentPlayerId] = useState(null)
  const lastGeneratedQuestions = useRef({ truth: '', dare: '' })

  function createRoom(playerName, roomName = '') {
    const player = { id: createId('player'), name: playerName.trim(), isHost: true }
    const newRoom = createEmptyRoom(
      createId('room'),
      roomName.trim() || 'Truth & Dare Room',
      player,
    )

    setRoom(newRoom)
    setCurrentPlayerId(player.id)
    return newRoom
  }

  function joinRoom(roomId, playerName) {
    if (!room || room.roomId !== roomId.trim()) {
      return { error: 'That room does not exist in this browser session.' }
    }

    const player = { id: createId('player'), name: playerName.trim(), isHost: false }
    setRoom((currentRoom) => ({
      ...currentRoom,
      players: [...currentRoom.players, player],
    }))
    setCurrentPlayerId(player.id)
    return { room: { ...room, players: [...room.players, player] } }
  }

  function leaveRoom() {
    setRoom((currentRoom) => {
      if (!currentRoom || !currentPlayerId) return currentRoom

      const remainingPlayers = currentRoom.players.filter(
        (player) => player.id !== currentPlayerId,
      )
      const nextHost = remainingPlayers[0]
      const players = remainingPlayers.map((player) => ({
        ...player,
        isHost: nextHost ? player.id === nextHost.id : false,
      }))

      return {
        ...currentRoom,
        hostId: nextHost?.id || '',
        players,
        currentPlayerIndex: Math.min(
          currentRoom.currentPlayerIndex,
          Math.max(players.length - 1, 0),
        ),
      }
    })
    setCurrentPlayerId(null)
  }

  function startGame() {
    if (!room || room.hostId !== currentPlayerId || room.players.length === 0) return false

    setRoom((currentRoom) => ({ ...currentRoom, gameStarted: true }))
    return true
  }

  function chooseTruthOrDare(choice) {
    if (!room || room.players[room.currentPlayerIndex]?.id !== currentPlayerId) return false
    if (!['truth', 'dare'].includes(choice)) return false

    setRoom((currentRoom) => ({
      ...currentRoom,
      currentChoice: choice,
      currentQuestion: '',
      questionSubmitted: false,
      questionAskerId: '',
      questionAskerName: '',
    }))
    return true
  }

  function generateRandomQuestion() {
    if (!room || !room.currentChoice || room.questionSubmitted || !currentPlayer) return ''

    const isSoloMode = room.players.length === 1
    const isActivePlayer = room.players[room.currentPlayerIndex]?.id === currentPlayerId
    if (!isSoloMode && isActivePlayer) return ''

    const questions = room.currentChoice === 'truth' ? truthQuestions : dareQuestions
    const previousQuestion = lastGeneratedQuestions.current[room.currentChoice]
    const availableQuestions = questions.filter((question) => question !== previousQuestion)
    const question = availableQuestions[Math.floor(Math.random() * availableQuestions.length)]

    lastGeneratedQuestions.current[room.currentChoice] = question
    return question
  }

  function submitQuestion(question) {
    if (
      !room ||
      !currentPlayer ||
      !room.currentChoice ||
      room.questionSubmitted ||
      !question.trim()
    ) return false

    const isSoloMode = room.players.length === 1
    const isActivePlayer = room.players[room.currentPlayerIndex]?.id === currentPlayerId
    if (!isSoloMode && isActivePlayer) return false

    let submitted = false
    setRoom((currentRoom) => {
      if (currentRoom.questionSubmitted) return currentRoom

      submitted = true
      return {
        ...currentRoom,
        currentQuestion: question.trim(),
        questionSubmitted: true,
        questionAskerId: currentPlayer.id,
        questionAskerName: currentPlayer.name,
      }
    })
    return submitted
  }

  function completeTurn(response = '') {
    if (
      !room ||
      room.players[room.currentPlayerIndex]?.id !== currentPlayerId ||
      !room.currentChoice ||
      !room.currentQuestion ||
      !room.questionSubmitted
    ) return false

    const currentPlayer = room.players[room.currentPlayerIndex]
    const historyEntry = {
      playerName: currentPlayer.name,
      choice: room.currentChoice,
      question: room.currentQuestion,
      askerName: room.questionAskerName,
      answer: room.currentChoice === 'truth' ? response.trim() : '',
      response: room.currentChoice === 'dare' ? response.trim() : '',
      completionStatus: 'completed',
      timestamp: new Date().toISOString(),
    }

    setRoom((currentRoom) => ({
      ...currentRoom,
      currentPlayerIndex: (currentRoom.currentPlayerIndex + 1) % currentRoom.players.length,
      currentQuestion: '',
      currentChoice: '',
      questionSubmitted: false,
      questionAskerId: '',
      questionAskerName: '',
      gameHistory: [...currentRoom.gameHistory, historyEntry],
    }))
    return true
  }

  function sendChatMessage(message) {
    const trimmedMessage = message.trim()
    if (!room || !currentPlayer || !trimmedMessage) return false

    const chatMessage = {
      id: createId('message'),
      playerName: currentPlayer.name,
      message: trimmedMessage,
      timestamp: new Date().toISOString(),
    }

    setRoom((currentRoom) => ({
      ...currentRoom,
      chatMessages: [...currentRoom.chatMessages, chatMessage],
    }))
    return true
  }

  function endGame() {
    if (!room || room.hostId !== currentPlayerId) return false

    setRoom(null)
    setCurrentPlayerId(null)
    return true
  }

  const currentPlayer = room?.players.find((player) => player.id === currentPlayerId) || null
  const activePlayer = room?.players[room.currentPlayerIndex] || null

  return (
    <GameContext.Provider
      value={{
        room,
        currentPlayer,
        activePlayer,
        createRoom,
        joinRoom,
        leaveRoom,
        startGame,
        chooseTruthOrDare,
        generateRandomQuestion,
        submitQuestion,
        completeTurn,
        sendChatMessage,
        endGame,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}