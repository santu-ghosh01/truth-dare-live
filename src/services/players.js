import { supabase } from './supabase.js'

const pendingJoins = new Map()

export function roomPlayerStorageKey(roomId) {
  return `truth-dare-player:${roomId}`
}

export function insertRoomPlayer(roomId, name) {
  if (pendingJoins.has(roomId)) return pendingJoins.get(roomId)

  const joinPromise = (async () => {
    const storageKey = roomPlayerStorageKey(roomId)
    const savedPlayerId = localStorage.getItem(storageKey)

    if (savedPlayerId) {
      const { data: savedPlayer, error: lookupError } = await supabase
        .from('players')
        .select('*')
        .eq('id', savedPlayerId)
        .eq('room_id', roomId)
        .maybeSingle()

      if (lookupError) return { data: null, error: lookupError }
      if (savedPlayer) return { data: savedPlayer, error: null }

      localStorage.removeItem(storageKey)
    }

    const result = await supabase
      .from('players')
      .insert({
        room_id: roomId,
        name: name.trim(),
        is_host: false,
      })
      .select()
      .single()

    if (!result.error) {
      localStorage.setItem(storageKey, String(result.data.id))
    }

    return result
  })()

  pendingJoins.set(roomId, joinPromise)
  return joinPromise.finally(() => pendingJoins.delete(roomId))
}
