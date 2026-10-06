// This is where React starts.
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

//to provide the redux store to the entire app
import { Provider } from 'react-redux' 
import { store } from './redux/store.js'

//  creates the root React app using createRoot
createRoot(document.getElementById('root')).render(
// It wraps everything inside Provider so that the entire app has access to the Redux store
<Provider store={ store }>
  <App />
</Provider>
)


// React app starts here
// Then it says: “I want my app to have access to Redux store”
// the whole app can access the Redux global state
// any component can do useSelector and useDispatch
// Then it renders the main component tree


// Redux -> The state-management library.
// Redux Toolkit : The official recommended way of writing Redux code.
// This app has shared state that many components need:
// current user
// conversation list
// selected conversation
// messages
// loading state
// generated artifacts
// Instead of passing data manually from parent to child through many props, Redux creates one central store.
