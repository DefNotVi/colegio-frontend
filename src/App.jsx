import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar'; 
import Inicio from './pages/Inicio';
import Anotaciones from './pages/Anotaciones';
import Asistencias from './pages/Asistencias';
import Evaluaciones from './pages/Evaluaciones';
import { AlumnoProvider } from './context/AlumnoContext';


function App() {
  return (
    <AlumnoProvider>
      <Router>
        <Navbar />
        <div className="container">
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/asistencias" element={<Asistencias />} />
            <Route path="/anotaciones" element={<Anotaciones />} />
            <Route path="/evaluaciones" element={<Evaluaciones />} />
          </Routes>
        </div>
      </Router>
    </AlumnoProvider>
  );
}
export default App;