import { Route, Routes } from 'react-router';
import { Main } from './pages/main/Main.tsx';
import { NotFound } from './pages/notFound/NotFound.tsx';
import { Room } from './pages/room/Room.tsx';
function App() {
  return (
    <div>
      <Routes>
        <Route path="/room/:id" element={<Room  />} />
        <Route path="/" element={<Main />} />
        <Route path="*" element={<NotFound/>} />
      </Routes>
    </div>
  )
}

export default App
