import './App.css'
import {BrowserRouter as Router, Routes, Route} from 'react-router-dom'
import DisplayData from './components/display-test-data'
import FileUpload from './components/file-upload'
import Header from './components/header'

function App() {
  return (
    <Router>
      <div className='app-container'>
        <Header />
        <main className='app-body'>
          <FileUpload />
          <DisplayData />
        </main>
      </div>
    </Router>
  )
}

export default App
