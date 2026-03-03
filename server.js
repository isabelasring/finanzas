const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Rutas para archivos de datos
const usersFile = path.join(__dirname, 'data', 'users.json');
const dataDir = path.join(__dirname, 'data');

// Asegurar que el directorio data existe
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// Función para leer usuarios
function readUsers() {
  try {
    if (fs.existsSync(usersFile)) {
      const data = fs.readFileSync(usersFile, 'utf8');
      return JSON.parse(data);
    }
    return {};
  } catch (error) {
    console.error('Error leyendo usuarios:', error);
    return {};
  }
}

// Función para guardar usuarios
function saveUsers(users) {
  try {
    fs.writeFileSync(usersFile, JSON.stringify(users, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error guardando usuarios:', error);
    return false;
  }
}

// Función para obtener archivo de datos de un usuario
function getUserDataFile(userId) {
  return path.join(dataDir, `user_${userId}.json`);
}

// Función para leer datos de un usuario
function readUserData(userId) {
  try {
    const userFile = getUserDataFile(userId);
    if (fs.existsSync(userFile)) {
      const data = fs.readFileSync(userFile, 'utf8');
      return JSON.parse(data);
    }
    return {
      salarioMensual: 0,
      porcentajes: {
        necesidades: 50,
        ocio: 30,
        ahorro: 20
      },
      gastos: []
    };
  } catch (error) {
    console.error('Error leyendo datos del usuario:', error);
    return {
      salarioMensual: 0,
      porcentajes: {
        necesidades: 50,
        ocio: 30,
        ahorro: 20
      },
      gastos: []
    };
  }
}

// Función para guardar datos de un usuario
function saveUserData(userId, data) {
  try {
    const userFile = getUserDataFile(userId);
    fs.writeFileSync(userFile, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('Error guardando datos del usuario:', error);
    return false;
  }
}

// Middleware para verificar usuario autenticado
function requireAuth(req, res, next) {
  const userId = req.headers['user-id'];
  if (!userId) {
    return res.status(401).json({ success: false, message: 'Usuario no autenticado' });
  }
  req.userId = userId;
  next();
}

// Endpoints de autenticación

// Registrar nuevo usuario
app.post('/api/register', (req, res) => {
  const { nombre, celular, password } = req.body;
  
  if (!nombre || !celular || !password) {
    return res.status(400).json({ success: false, message: 'Todos los campos son requeridos' });
  }

  // Validar formato de celular (solo números, mínimo 10 dígitos)
  const celularLimpio = celular.replace(/\D/g, ''); // Remover caracteres no numéricos
  if (celularLimpio.length < 10) {
    return res.status(400).json({ success: false, message: 'El número de celular debe tener al menos 10 dígitos' });
  }

  const users = readUsers();
  
  // Verificar si el celular ya existe
  if (users[celularLimpio]) {
    return res.status(400).json({ success: false, message: 'Este número de celular ya está registrado' });
  }

  // Crear nuevo usuario
  const userId = Date.now().toString();
  users[celularLimpio] = {
    id: userId,
    nombre,
    celular: celularLimpio,
    password, // En producción, esto debería estar hasheado
    fechaCreacion: new Date().toISOString()
  };

  saveUsers(users);

  // Crear datos iniciales para el usuario
  const initialData = {
    salarioMensual: 0,
    porcentajes: {
      necesidades: 50,
      ocio: 30,
      ahorro: 20
    },
    gastos: []
  };
  saveUserData(userId, initialData);

  res.json({ success: true, userId, nombre, celular: celularLimpio });
});

// Iniciar sesión
app.post('/api/login', (req, res) => {
  const { celular, password } = req.body;
  
  if (!celular || !password) {
    return res.status(400).json({ success: false, message: 'Número de celular y contraseña son requeridos' });
  }

  // Limpiar el número de celular
  const celularLimpio = celular.replace(/\D/g, '');

  const users = readUsers();
  const user = users[celularLimpio];

  if (!user || user.password !== password) {
    return res.status(401).json({ success: false, message: 'Credenciales inválidas' });
  }

  res.json({ 
    success: true, 
    userId: user.id, 
    nombre: user.nombre, 
    celular: user.celular 
  });
});

// Endpoints de finanzas (requieren autenticación)

// Obtener todos los datos del usuario
app.get('/api/finanzas', requireAuth, (req, res) => {
  const data = readUserData(req.userId);
  res.json(data);
});

// Actualizar salario mensual
app.post('/api/salario', requireAuth, (req, res) => {
  const { salarioMensual } = req.body;
  const data = readUserData(req.userId);
  data.salarioMensual = parseFloat(salarioMensual) || 0;
  saveUserData(req.userId, data);
  res.json({ success: true, data });
});

// Actualizar porcentajes de presupuesto
app.post('/api/porcentajes', requireAuth, (req, res) => {
  const { necesidades, ocio, ahorro } = req.body;
  const data = readUserData(req.userId);
  data.porcentajes = {
    necesidades: parseFloat(necesidades) || 50,
    ocio: parseFloat(ocio) || 30,
    ahorro: parseFloat(ahorro) || 20
  };
  saveUserData(req.userId, data);
  res.json({ success: true, data });
});

// Agregar gasto
app.post('/api/gastos', requireAuth, (req, res) => {
  const { concepto, pago, observaciones, pagado, categoria, mes } = req.body;
  const data = readUserData(req.userId);
  const nuevoGasto = {
    id: Date.now().toString(),
    concepto,
    pago: parseFloat(pago) || 0,
    observaciones: observaciones || '',
    pagado: pagado || false,
    categoria: categoria || 'necesidades',
    mes: mes || new Date().toISOString().substring(0, 7), // Formato YYYY-MM
    fecha: new Date().toISOString() // Mantener fecha para compatibilidad
  };
  data.gastos.push(nuevoGasto);
  saveUserData(req.userId, data);
  res.json({ success: true, data });
});

// Actualizar gasto
app.put('/api/gastos/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const { concepto, pago, observaciones, pagado, categoria, mes } = req.body;
  const data = readUserData(req.userId);
  const gastoIndex = data.gastos.findIndex(g => g.id === id);
  
  if (gastoIndex !== -1) {
    data.gastos[gastoIndex] = {
      ...data.gastos[gastoIndex],
      concepto,
      pago: parseFloat(pago) || 0,
      observaciones: observaciones || '',
      pagado: pagado !== undefined ? pagado : data.gastos[gastoIndex].pagado,
      categoria: categoria || data.gastos[gastoIndex].categoria,
      mes: mes || data.gastos[gastoIndex].mes || new Date().toISOString().substring(0, 7)
    };
    saveUserData(req.userId, data);
    res.json({ success: true, data });
  } else {
    res.status(404).json({ success: false, message: 'Gasto no encontrado' });
  }
});

// Eliminar gasto
app.delete('/api/gastos/:id', requireAuth, (req, res) => {
  const { id } = req.params;
  const data = readUserData(req.userId);
  data.gastos = data.gastos.filter(g => g.id !== id);
  saveUserData(req.userId, data);
  res.json({ success: true, data });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
