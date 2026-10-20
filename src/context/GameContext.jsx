import { useCallback, useEffect, useRef, useState } from 'react'
import { GameContext } from './GameContextInstance.jsx'
import { dareQuestions, truthQuestions } from '../data/questions.js'
import { supabase } from '../services/supabase.js'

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
  const roomChannel = useRef(null)

  useEffect(() => {
    if (!room?.roomId) return undefined

    const channel = supabase.channel(`truth-dare-room:${room.roomId}`)
    channel
      .on('broadcast', { event: 'game-state' }, ({ payload }) => {
        if (!payload || payload.roomId !== room.roomId) return

        setRoom((currentRoom) => {
          if (!currentRoom || currentRoom.roomId !== payload.roomId) return currentRoom

          if (payload.type === 'choice') {
            return {
              ...currentRoom,
              currentChoice: payload.choice,
              currentQuestion: '',
              questionSubmitted: false,
              questionAskerId: '',
              questionAskerName: '',
            }
          }

          if (payload.type === 'question') {
            return {
              ...currentRoom,
              currentQuestion: payload.question,
              questionSubmitted: true,
              questionAskerId: payload.questionAskerId,
              questionAskerName: payload.questionAskerName,
            }
          }

          if (payload.type === 'turn-complete') {
            return {
              ...currentRoom,
              currentPlayerIndex: payload.currentPlayerIndex,
              currentChoice: '',
              currentQuestion: '',
              questionSubmitted: false,
              questionAskerId: '',
              questionAskerName: '',
            }
          }

          return currentRoom
        })
      })
      .subscribe()
    roomChannel.current = channel

    return () => {
      roomChannel.current = null
      void supabase.removeChannel(channel)
    }
  }, [room?.roomId])

  function broadcastGameState(payload) {
    if (!roomChannel.current || !room?.roomId) return

    void roomChannel.current.send({
      type: 'broadcast',
      event: 'game-state',
      payload: { ...payload, roomId: room.roomId },
    })
  }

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

  const loadRoom = useCallback(async (roomId) => {
    const { data: roomData, error: roomError } = await supabase
      .from('rooms')
      .select('*')
      .eq('id', roomId)
      .maybeSingle()

    if (roomError) return { error: roomError }
    if (!roomData) return { notFound: true }

    const { data: playerRows, error: playersError } = await supabase
      .from('players')
      .select('*')
      .eq('room_id', roomData.id)

    if (playersError) return { error: playersError }

    const players = (playerRows || []).map((player) => ({
      id: String(player.id),
      name: player.name,
      isHost: Boolean(player.is_host),
    })).sort((firstPlayer, secondPlayer) => Number(secondPlayer.isHost) - Number(firstPlayer.isHost))
    const storageKey = `truth-dare-player:${roomData.id}`
    let storedPlayerId = localStorage.getItem(storageKey)
    if (storedPlayerId && !players.some((player) => player.id === storedPlayerId)) {
      localStorage.removeItem(storageKey)
      storedPlayerId = null
    }

    if (!storedPlayerId) {
      const legacyPlayerId = localStorage.getItem('playerId')
      if (players.some((player) => player.id === legacyPlayerId)) {
        storedPlayerId = legacyPlayerId
        localStorage.setItem(storageKey, legacyPlayerId)
      }
    }

    const currentPlayer = players.find((player) => player.id === storedPlayerId) || null
    const host = players.find((player) => player.isHost) || null
    const hostIndex = Math.max(players.findIndex((player) => player.isHost), 0)
    const loadedRoom = {
      ...createEmptyRoom(
        String(roomData.id),
        roomData.room_name || `Room ${roomData.room_code || ''}`.trim(),
        host || { id: '', name: '', isHost: false },
      ),
      roomCode: roomData.room_code,
      hostId: host?.id || '',
      players,
      currentPlayerIndex: hostIndex,
      gameStarted: roomData.status === 'playing',
    }

    setRoom((previousRoom) => {
      if (!previousRoom || previousRoom.roomId !== loadedRoom.roomId) return loadedRoom

      const previousTurnPlayer = previousRoom.players[previousRoom.currentPlayerIndex]
      const preservedTurnIndex = players.findIndex((player) => player.id === previousTurnPlayer?.id)
      return {
        ...previousRoom,
        ...loadedRoom,
        currentPlayerIndex: preservedTurnIndex >= 0 ? preservedTurnIndex : hostIndex,
      }
    })
    setCurrentPlayerId(currentPlayer?.id || null)
    return { room: loadedRoom }
  }, [])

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

  async function startGame() {
    if (!room || room.gameStarted || room.hostId !== currentPlayerId || room.players.length < 1) return false

    const { error } = await supabase
      .from('rooms')
      .update({ status: 'playing' })
      .eq('id', room.roomId)

    if (error) {
      console.error(error)
      return false
    }

    setRoom((currentRoom) => ({
      ...currentRoom,
      gameStarted: true,
      currentPlayerIndex: Math.max(currentRoom.players.findIndex((player) => player.isHost), 0),
    }))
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
    broadcastGameState({ type: 'choice', choice })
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
    broadcastGameState({
      type: 'question',
      question: question.trim(),
      questionAskerId: currentPlayer.id,
      questionAskerName: currentPlayer.name,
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
    broadcastGameState({
      type: 'turn-complete',
      currentPlayerIndex: (room.currentPlayerIndex + 1) % room.players.length,
    })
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
        loadRoom,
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