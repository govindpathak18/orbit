// import React, { useEffect } from 'react'

// App.jsx is the main component of the application.
// 1. It sets up the routing for the app 
// 2. It initializes the current user state.

import {BrowserRouter, Route, Routes} from "react-router-dom"
import Home from './pages/Home'
import useCurrentUser from './hooks/useCurrentUser'

function App() {

  // custom hook to fetch and set the current user state when the app loads if the user is logged in
  useCurrentUser()
  
  return (
    // BrowserRouter is a component that enables routing in the app.
     // It wraps the entire application and allows for navigation between different pages.

   // Routes is a component that contains all the Route components for the app.
    // It defines the different routes and their corresponding components.
  
  // Route is a component that defines a single route in the app.
   // It specifies the path and the component to render when the path is matched.

   <BrowserRouter> 
    <Routes>
      <Route path='/' element={<Home/>}/>
    </Routes>
   </BrowserRouter>
  )
}

export default App

// Component Hierarchy
// App
// └── Home
//      ├── Sidebar
//      │     ├── ConversationList
//      │     │     └── ConversationItem
//      │     └── NewConversationModal
//      └── ChatWindow
//            ├── ChatHeader
//            ├── ChatMessages
//            │     └── ChatMessage
//            └── ChatInput

