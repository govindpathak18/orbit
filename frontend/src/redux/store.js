import { configureStore } from '@reduxjs/toolkit'
import userSlice from './user.slice.js'
import conversationSlice from './conversationSlice.js'
import messageSlice from './messageSlice.js'


// This file is like the central warehouse.
// combine all the slices into one store and expose it to the entire app.
export const store = configureStore({
  reducer: {
    user: userSlice,
    conversation: conversationSlice,
    message: messageSlice,
  },
})

// state : 
// The state is the single source of truth for the entire app.
// It is a JavaScript object that holds all the data that the app needs to function.
// The state is immutable, meaning that it cannot be changed directly.
// Instead, actions are dispatched to the store, which then updates the state based on the action type and payload.
// We have 3 slices of state: user, conversation, and message. Each slice has its own reducer and actions.

// useDispatch and useSelector hooks are used to access the store in the components.
// useDispatch is used to dispatch actions to the store 
// useSelector is used to select/read data from the store.