const express = require('express');
const cors = require('cors');
const fs = require('fs');
const multer = require('multer');
const path = require('path');
const bcrypt = require('bcrypt');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// CONFIGURACIÓN DE CARPETA PÚBLICA PARA IMÁGENES
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// CONFIGURACIÓN DE MULTER (Subida de archivos)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage: storage });

// FUNCIÓN AUXILIAR PARA LEER LA DB
const readDB = () => {
  const data = fs.readFileSync('./database.json', 'utf-8');
  return JSON.parse(data);
};

// --- RUTA PARA SUBIR IMÁGENES ---
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No se subió imagen' });
  const imageUrl = `http://localhost:3000/uploads/${req.file.filename}`;
  res.json({ imageUrl });
});

// --- RUTAS DE MASCOTAS ---
app.get('/api/pets', (req, res) => {
  const db = readDB();
  res.json(db.pets || []);
});

app.post('/api/pets', (req, res) => {
  const db = readDB();
  const pet = req.body;
  const index = db.pets.findIndex(p => p.id === pet.id);
  if (index !== -1) db.pets[index] = pet;
  else db.pets.push(pet);
  fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
  res.json({ message: 'Mascota guardada' });
});

app.delete('/api/pets/:id', (req, res) => {
  const db = readDB();
  db.pets = db.pets.filter(p => p.id !== parseInt(req.params.id));
  fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
  res.json({ message: 'Mascota eliminada' });
});

// --- RUTAS DE USUARIOS ---
app.get('/api/users', (req, res) => {
  const db = readDB();
  res.json(db.users || []);
});

app.post('/api/users', async (req, res) => { 
  const db = readDB();
  const usuarioRecibido = req.body;
  
  // Hashear la contraseña si existe y no está hasheada
  if (usuarioRecibido.password && !usuarioRecibido.password.startsWith('$2b$')) {
    const saltRounds = 10; 
    usuarioRecibido.password = await bcrypt.hash(usuarioRecibido.password, saltRounds);
  }
  
  const index = db.users.findIndex(u => u.id === usuarioRecibido.id);
  
  if (index !== -1) {
    db.users[index] = usuarioRecibido;
  } else {
    db.users.push(usuarioRecibido);
  }

  fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
  res.status(200).json({ message: 'Usuario guardado de forma segura' });
});

// 3. Actualizar PERFIL de usuario (Cambiando datos sin romper el hash)
app.put('/api/users/:id', async (req, res) => {
  const db = readDB();
  const userId = parseInt(req.params.id);
  const index = db.users.findIndex(u => u.id === userId);

  if (index !== -1) {
    const userActual = db.users[index];
    const datosNuevos = req.body;

    // 👇 AQUÍ ESTÁ LA SOLUCIÓN: Le decimos a Node que guarde TODOS los textos 👇
    userActual.name = datosNuevos.name || userActual.name;
    userActual.email = datosNuevos.email || userActual.email;
    userActual.location = datosNuevos.location || userActual.location;
    userActual.address = datosNuevos.address || userActual.address;
    userActual.birthdate = datosNuevos.birthdate || userActual.birthdate;
    userActual.gender = datosNuevos.gender || userActual.gender;
    userActual.phoneNumber = datosNuevos.phoneNumber || userActual.phoneNumber;

    // 📸 Obligamos a Node a guardar las fotos
    if (datosNuevos.avatar !== '') {
      userActual.avatar = datosNuevos.avatar;
    }
    if (datosNuevos.banner !== '') {
      userActual.banner = datosNuevos.banner;
    }

    // 🔒 Hasheamos la contraseña solo si se escribió una nueva
    if (datosNuevos.password && datosNuevos.password.trim() !== '') {
      const saltRounds = 10;
      userActual.password = await bcrypt.hash(datosNuevos.password, saltRounds);
    }

    // Guardamos en el archivo
    fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
    
    const { password, ...usuarioSeguro } = userActual;
    res.json({ message: 'Perfil actualizado con éxito', user: usuarioSeguro });
  } else {
    res.status(404).json({ error: 'Usuario no encontrado' });
  }
});

app.delete('/api/users/:id', (req, res) => {
  const db = readDB();
  db.users = db.users.filter(u => u.id !== parseInt(req.params.id));
  fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
  res.json({ message: 'Usuario eliminado' });
});

// --- RUTA DE LOGIN (INICIO DE SESIÓN) ---
app.post('/api/login', async (req, res) => {
  const db = readDB();
  const { email, password } = req.body;

  // 1. Buscamos si el correo existe
  const user = db.users.find(u => u.email === email);

  if (!user) {
    return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
  }

  // 2. Comparamos la contraseña de texto plano con el Hash guardado
  const contrasenaValida = await bcrypt.compare(password, user.password);

  if (contrasenaValida) {
    res.json({ message: 'Login exitoso', user: user });
  } else {
    res.status(401).json({ error: 'Correo o contraseña incorrectos' });
  }
});

// --- RUTAS DE VISITAS ---
app.get('/api/visits', (req, res) => {
  const db = readDB();
  res.json(db.visits || []);
});

app.post('/api/visits', (req, res) => {
  const db = readDB();
  if (!db.visits) db.visits = [];

  // 👇 REGLA DE NEGOCIO 4: Límite de 2 visitas activas 👇
  // Buscamos cuántas visitas tiene este usuario que sigan "Programadas"
  const visitasDelUsuario = db.visits.filter(
    v => v.userId === req.body.userId && v.status === 'Programada'
  );

  // Si ya tiene 2 o más, bloqueamos la acción y mandamos un error 403 (Prohibido)
  if (visitasDelUsuario.length >= 2) {
    return res.status(403).json({ 
      error: 'Límite alcanzado. No puedes tener más de 2 visitas programadas al mismo tiempo para evitar saturación en la agenda.' 
    });
  }
  // 👆 FIN DE LA REGLA 👆

  // Si pasa la regla, lo guardamos normal
  db.visits.push(req.body);
  fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
  res.json({ message: 'Visita agendada' });
});

// 3. Actualizar el estado de una visita (Marcar como Completada)
app.put('/api/visits/:id', (req, res) => {
  const db = readDB();
  const visitId = parseInt(req.params.id);
  
  // Buscamos en qué posición del arreglo está esta visita
  const index = db.visits.findIndex(v => v.id === visitId);

  if (index !== -1) {
    // Si la encontramos, le cambiamos el estado por el que nos mande Vue
    db.visits[index].status = req.body.status;
    
    // Guardamos los cambios en el JSON
    fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
    res.json({ message: 'Estado de la visita actualizado' });
  } else {
    res.status(404).json({ error: 'Visita no encontrada' });
  }
});

// --- RUTAS DE PRODUCTOS (TIENDA) ---
app.get('/api/products', (req, res) => {
  const db = readDB();
  res.json(db.products || []);
});

app.post('/api/products', (req, res) => {
  const db = readDB();
  if (!db.products) db.products = [];
  const product = req.body;
  
  const index = db.products.findIndex(p => p.id === product.id);
  if (index !== -1) db.products[index] = product;
  else db.products.push(product);

  fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
  res.json({ message: 'Producto guardado con éxito' });
});

app.delete('/api/products/:id', (req, res) => {
  const db = readDB();
  db.products = db.products.filter(p => p.id !== parseInt(req.params.id));
  fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
  res.json({ message: 'Producto eliminado' });
});

// --- RUTA DE CHECKOUT (PROCESAR PAGO) ---
app.post('/api/checkout', (req, res) => {
  const db = readDB();
  const order = req.body;

  // 1. Guardar el pedido en un nuevo historial de ventas
  if (!db.orders) db.orders = [];
  db.orders.push(order);

  // 2. 📉 DESCONTAR EL STOCK REAL DE LA TIENDA
  order.items.forEach(cartItem => {
    const productIndex = db.products.findIndex(p => p.id === cartItem.id);
    if (productIndex !== -1) {
      // Restamos la cantidad comprada del stock original en la base de datos
      db.products[productIndex].stock -= cartItem.quantity;
    }
  });

  fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
  res.json({ message: 'Pago procesado y stock actualizado correctamente' });
});

//historial de compras. 
app.get('/api/orders', (req, res) => {
  const db = readDB();
  res.json(db.orders || []);
});

// --- ACTUALIZAR ESTADO DE UN PEDIDO (Despachar) ---
app.patch('/api/orders/:id', (req, res) => {
  const db = readDB();
  const orderId = parseInt(req.params.id); // Convertimos el ID de la URL a número
  
  // Buscamos en qué posición está el pedido
  const index = db.orders.findIndex(o => o.id === orderId);

  if (index !== -1) {
    // Si lo encuentra, le cambia el status por el que mandó Vue ('Enviado')
    db.orders[index].status = req.body.status;
    
    // Guardamos los cambios en el archivo
    fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
    res.json({ message: '¡Pedido actualizado y en camino!' });
  } else {
    // Si no lo encuentra, avisa del error
    res.status(404).json({ error: 'Pedido no encontrado' });
  }
});

// --- RUTA PARA REGISTRAR UNA ADOPCIÓN OFICIAL ---
app.post('/api/adoptions', (req, res) => {
  const db = readDB();
  const adoptionRecord = req.body;

  // 1. Guardamos el expediente de la entrevista
  if (!db.adoptions) db.adoptions = [];
  db.adoptions.push(adoptionRecord);

  // 2. Buscamos al perrito y le cambiamos el estado a "Adoptado" automáticamente
  const petIndex = db.pets.findIndex(p => p.id === adoptionRecord.petId);
  if (petIndex !== -1) {
    db.pets[petIndex].adopted = true;
  }

  fs.writeFileSync('./database.json', JSON.stringify(db, null, 2));
  res.json({ message: '¡Adopción registrada y mascota actualizada!' });
});

// --- RUTA PARA LEER EL HISTORIAL DE ADOPCIONES ---
app.get('/api/adoptions', (req, res) => {
  const db = readDB();
  res.json(db.adoptions || []);
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});