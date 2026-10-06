import { createSlice } from '@reduxjs/toolkit'

const initialState = { // when the user is logged in, we will store the user data in this state 
  userData:null
}

export const userSlice = createSlice({
  name: 'user', // name of the slice
  initialState, // The initial state of the user slice

  reducers: { // The reducers means the actions that can be performed on the state

    // only one action is needed for the user slice, which is to set the user data in the state
    // this action is used to set the user data in the state
    // when the user logs in, we will dispatch this action to set the user data in the state
    setUserData:( state, action )=>{ //dispatch(setUserData(data.user))
        state.userData = action.payload 
    }

  },

})

// Action creators are generated for each case reducer function
export const {setUserData} = userSlice.actions

export default userSlice.reducer