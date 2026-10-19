import { supabase } from './supabase.js'

export function insertRoomPlayer(roomId, name) {
  return supabase
    .from('players')
    .insert({
      room_id: roomId,
      name: name.trim(),
      is_host: false,
    })
    .select()
    .single()
}
