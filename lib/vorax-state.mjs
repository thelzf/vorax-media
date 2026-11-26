export const initialState = { page:'home', playing:true, volume:70, driveMode:'NORMAL', frequency:102.7, settings:{ wifi:true, bluetooth:true, animations:true, navigationAudio:true } }
export function voraxReducer(state, action) {
  if (action.type==='navigate') return {...state,page:action.page}
  if (action.type==='togglePlayback') return {...state,playing:!state.playing}
  if (action.type==='setVolume') return {...state,volume:Math.max(0,Math.min(100,Number(action.value)))}
  if (action.type==='setDriveMode') return {...state,driveMode:action.mode}
  if (action.type==='setFrequency') return {...state,frequency:action.frequency}
  if (action.type==='toggleSetting') return {...state,settings:{...state.settings,[action.key]:!state.settings[action.key]}}
  return state
}
