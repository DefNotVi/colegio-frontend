# Guía de Backend para Sistema de Autenticación JWT

Este documento describe los endpoints y la estructura necesaria en el backend para que funcione el sistema de autenticación del frontend.

## Endpoints Requeridos

### 1. POST /api/auth/login
Endpoint para autenticar al usuario.

**Solicitud:**
```json
{
  "email": "usuario@colegio.com",
  "password": "password123"
}
```

**Respuesta (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "usuario@colegio.com",
    "rol": "alumno"
  }
}
```

**Errores:**
- 401: Credenciales inválidas
- 400: Parámetros faltantes

---

### 2. POST /api/auth/register
Endpoint para registrar un nuevo usuario.

**Solicitud:**
```json
{
  "nombre": "María García",
  "email": "maria@colegio.com",
  "password": "password123",
  "rol": "alumno"
}
```

**Respuesta (201 Created):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 2,
    "nombre": "María García",
    "email": "maria@colegio.com",
    "rol": "alumno"
  }
}
```

**Errores:**
- 400: Email ya existe o parámetros inválidos
- 422: Validación fallida

---

### 3. GET /api/auth/validate
Endpoint para validar un token JWT existente.

**Headers:**
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Respuesta (200 OK):**
```json
{
  "user": {
    "id": 1,
    "nombre": "Juan Pérez",
    "email": "usuario@colegio.com",
    "rol": "alumno"
  }
}
```

**Errores:**
- 401: Token inválido o expirado
- 400: Token no proporcionado

---

## Estructura del JWT Token

**Header:**
```json
{
  "alg": "HS256",
  "typ": "JWT"
}
```

**Payload:**
```json
{
  "sub": "usuario@colegio.com",
  "id": 1,
  "nombre": "Juan Pérez",
  "rol": "alumno",
  "email": "usuario@colegio.com",
  "iat": 1234567890,
  "exp": 1234567890000
}
```

**Configuración recomendada:**
- Algoritmo: HS256
- Secret: Una clave secreta fuerte (mínimo 32 caracteres)
- Expiración: 24 horas (86400 segundos)
- Refresh Token: Opcional, 7 días

---

## Estructura de Usuario en Base de Datos

```sql
CREATE TABLE usuarios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL (bcrypt hash),
  rol ENUM('admin', 'profesor', 'apoderado', 'alumno') NOT NULL,
  activo BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

---

## Ejemplo en Node.js/Express

```javascript
// Dependencias requeridas
// npm install jsonwebtoken bcryptjs express

const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const app = express();
const SECRET = process.env.JWT_SECRET || 'tu-clave-secreta-muy-segura';

// Middleware para verificar token
const verifyToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  
  if (!token) {
    return res.status(400).json({ message: 'Token no proporcionado' });
  }

  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: 'Token inválido o expirado' });
    }
    req.user = decoded;
    next();
  });
};

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  // Buscar usuario en base de datos
  const user = await Usuario.findOne({ email });
  
  if (!user) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }

  // Verificar contraseña
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) {
    return res.status(401).json({ message: 'Credenciales inválidas' });
  }

  // Generar token JWT
  const token = jwt.sign(
    {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol
    },
    SECRET,
    { expiresIn: '24h' }
  );

  res.json({
    token,
    user: {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol
    }
  });
});

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  const { nombre, email, password, rol } = req.body;

  // Validar entrada
  if (!nombre || !email || !password || !rol) {
    return res.status(400).json({ message: 'Parámetros incompletos' });
  }

  // Verificar si el usuario ya existe
  const existingUser = await Usuario.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: 'Email ya registrado' });
  }

  // Hashear contraseña
  const hashedPassword = await bcrypt.hash(password, 10);

  // Crear usuario
  const user = await Usuario.create({
    nombre,
    email,
    password: hashedPassword,
    rol
  });

  // Generar token JWT
  const token = jwt.sign(
    {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol
    },
    SECRET,
    { expiresIn: '24h' }
  );

  res.status(201).json({
    token,
    user: {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol
    }
  });
});

// GET /api/auth/validate
app.get('/api/auth/validate', verifyToken, (req, res) => {
  res.json({ user: req.user });
});

// Ejemplo de ruta protegida
app.get('/api/admin', verifyToken, (req, res) => {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ message: 'Acceso denegado' });
  }
  
  res.json({ message: 'Acceso de administrador permitido' });
});
```

---

## Ejemplo en Python/Flask

```python
from flask import Flask, request, jsonify
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
import datetime

app = Flask(__name__)
app.config['JWT_SECRET_KEY'] = 'tu-clave-secreta-muy-segura'
jwt = JWTManager(app)

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    # Buscar usuario en base de datos
    user = Usuario.query.filter_by(email=email).first()
    
    if not user or not check_password_hash(user.password, password):
        return jsonify({'message': 'Credenciales inválidas'}), 401
    
    # Generar token
    token = create_access_token(
        identity=user.id,
        expires_delta=datetime.timedelta(hours=24)
    )
    
    return jsonify({
        'token': token,
        'user': {
            'id': user.id,
            'nombre': user.nombre,
            'email': user.email,
            'rol': user.rol
        }
    }), 200

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    
    if Usuario.query.filter_by(email=data['email']).first():
        return jsonify({'message': 'Email ya registrado'}), 400
    
    user = Usuario(
        nombre=data['nombre'],
        email=data['email'],
        password=generate_password_hash(data['password']),
        rol=data['rol']
    )
    
    db.session.add(user)
    db.session.commit()
    
    token = create_access_token(identity=user.id)
    
    return jsonify({
        'token': token,
        'user': {
            'id': user.id,
            'nombre': user.nombre,
            'email': user.email,
            'rol': user.rol
        }
    }), 201

@app.route('/api/auth/validate', methods=['GET'])
@jwt_required()
def validate():
    user_id = get_jwt_identity()
    user = Usuario.query.get(user_id)
    
    return jsonify({
        'user': {
            'id': user.id,
            'nombre': user.nombre,
            'email': user.email,
            'rol': user.rol
        }
    }), 200
```

---

## CORS Configuration

Asegúrate de configurar CORS correctamente en el backend:

**Express:**
```javascript
const cors = require('cors');

app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true
}));
```

**Flask:**
```python
from flask_cors import CORS

CORS(app, origins=['http://localhost:5173', 'http://localhost:3000'])
```

---

## Seguridad - Recomendaciones

1. **Usar HTTPS** en producción
2. **Almacenar JWT_SECRET** en variables de entorno
3. **Hashear contraseñas** con bcrypt o Argon2
4. **Validar entrada** en todos los endpoints
5. **Implementar rate limiting** para login
6. **Usar tokens cortos** (1-24 horas)
7. **Implementar refresh tokens** si es necesario
8. **Loguear intentos de login** fallidos
9. **Proteger endpoints** con validación de rol
10. **Usar HTTPS solo** para transmitir tokens

---

## Testing con cURL

```bash
# Login
curl -X POST http://localhost:9000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"usuario@colegio.com","password":"password123"}'

# Validar token
curl -X GET http://localhost:9000/api/auth/validate \
  -H "Authorization: Bearer TOKEN_AQUI"

# Registro
curl -X POST http://localhost:9000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Nuevo Usuario","email":"nuevo@colegio.com","password":"pass123","rol":"alumno"}'
```
