import React from 'react';
import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav style={styles.nav}>
      <div style={styles.logo}>🏫 Colegio O'Higgins</div>
      <div style={styles.links}>
        <Link to="/" style={styles.link}>Inicio</Link>
        <Link to="/asistencias" style={styles.link}>Asistencias</Link>
        <Link to="/anotaciones" style={styles.link}>Anotaciones</Link>
        <Link to="/evaluaciones" style={styles.link}>Evaluaciones</Link>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 20px',
    background: '#2c3e50',
    color: 'white',
    height: '60px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
  },
  logo: {
    fontSize: '1.2rem',
    fontWeight: 'bold'
  },
  links: {
    display: 'flex',
    gap: '20px'
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    fontSize: '1rem',
    transition: 'color 0.3s'
  }
};

export default Navbar;