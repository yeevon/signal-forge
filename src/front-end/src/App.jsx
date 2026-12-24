import './App.css'
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom'
import Header from './components/header'
import FileUpload from './components/file-upload'

function App() {
  return (
    <Router>
      <div className='app-container'>
        <Header />
        <main className='app-body'>
          <FileUpload />
        </main>
      </div>
    </Router>
  )
}

export default App
