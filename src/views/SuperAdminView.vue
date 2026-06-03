<script setup>
import { ref } from 'vue';
import { users } from '../store.js';

// ==========================================
// 1. ESTADO GLOBAL (Nuestra base de datos simulada)
// ==========================================
const availableRoles = ['Adoptante', 'Administrador', 'Jefe'];

// ==========================================
// 2. CREAR (Create)
// ==========================================
const newUser = ref({ name: '', email: '', password: '', role: 'Adoptante' });

const addUser = async () => {
  const userParaGuardar = {
    id: Date.now(),
    ...newUser.value
  };

  try {
    // Enviamos al Backend
    await fetch('http://localhost:3000/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userParaGuardar)
    });

    // Si el servidor responde bien, actualizamos la vista
    users.value.push(userParaGuardar);
    newUser.value = { name: '', email: '', password: '', role: 'Adoptante' };
    alert('¡Usuario registrado permanentemente en el servidor!');
  } catch (error) {
    alert('Error al conectar con el servidor Node.js');
  }
};

// ==========================================
// 3. ACTUALIZAR (Update - Edición en línea)
// ==========================================
const editingId = ref(null); // Guarda el ID de la fila que se está editando
const editForm = ref({});    // Guarda los cambios temporales antes de guardar

const startEdit = (user) => {
  editingId.value = user.id;
  // Usamos el operador spread (...) para hacer una copia del usuario.
  // Así, si cancelamos, los datos originales no se alteran.
  editForm.value = { ...user }; 
};
const saveEdit = async () => {
  try {
    // Enviamos la copia editada al Backend
    await fetch('http://localhost:3000/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editForm.value)
    });

    // Buscamos la posición del usuario en nuestro arreglo local para actualizar la vista
    const index = users.value.findIndex(u => u.id === editingId.value);
    if (index !== -1) {
      users.value[index] = { ...editForm.value };
    }
    
    editingId.value = null; 
    alert('Cambios guardados en el servidor');
  } catch (error) {
    alert('No se pudieron guardar los cambios en el servidor');
  }
};

const cancelEdit = () => {
  editingId.value = null; // Simplemente salimos del modo edición sin guardar
};

// ==========================================
// 4. ELIMINAR (Delete)
// ==========================================
const deleteUser = async (id) => {
  if (confirm('¿Estás seguro de que deseas eliminar este usuario?')) {
    try {
      // Le pedimos al servidor que lo borre de database.json
      await fetch(`http://localhost:3000/api/users/${id}`, {
        method: 'DELETE'
      });

      // Lo quitamos de la pantalla
      users.value = users.value.filter(user => user.id !== id);
      alert('Usuario eliminado de la base de datos');
    } catch (error) {
      alert('Error al intentar eliminar el usuario');
    }
  }
};
</script>

<template>
  <div class="jefe-container">
    <h2>Panel de Jefatura - Gestión Total de Usuarios</h2>

    <div class="create-card">
      <h3>Registrar Nuevo Usuario</h3>
      <form @submit.prevent="addUser" class="create-form">
        <input type="text" v-model="newUser.name" placeholder="Nombre completo" required />
        <input type="email" v-model="newUser.email" placeholder="Correo" required />
        <input type="password" v-model="newUser.password" placeholder="Contraseña" required />
        <select v-model="newUser.role">
          <option v-for="role in availableRoles" :key="role" :value="role">{{ role }}</option>
        </select>
        <button type="submit" class="btn-create">Agregar</button>
      </form>
    </div>

    <div class="table-card">
      <table class="users-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Rol</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>#{{ user.id }}</td>

            <template v-if="editingId === user.id">
              <td><input type="text" v-model="editForm.name" class="edit-input" /></td>
              <td><input type="email" v-model="editForm.email" class="edit-input" /></td>
              
              <td>
                <select v-model="editForm.role" class="edit-input">
                  <option v-for="role in availableRoles" :key="role" :value="role">{{ role }}</option>
                </select>
              </td>
              <td class="action-buttons">
                <button @click="saveEdit" class="btn-save">Guardar</button>
                <button @click="cancelEdit" class="btn-cancel">Cancelar</button>
              </td>
            </template>

            <template v-else>
              <td><strong>{{ user.name }}</strong></td>
              <td>{{ user.email }}</td>
              
              <td>
                <span :class="['role-badge', user.role.toLowerCase()]">{{ user.role }}</span>
              </td>
              <td class="action-buttons">
                <button @click="startEdit(user)" class="btn-edit">Editar</button>
                <button @click="deleteUser(user.id)" class="btn-delete">Eliminar</button>
              </td>
            </template>
          </tr>
          
          <tr v-if="users.length === 0">
            <td colspan="6" style="text-align: center; color: #aaa; padding: 2rem;">
              No hay usuarios registrados en el sistema.
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
  </div>
</template>

<style scoped>
.jefe-container {
  padding: 2rem;
  max-width: 1100px;
  margin: 0 auto;
  width: 100%;
  
  
  height: 100vh; /* Obliga a medir exactamente el monitor */
  box-sizing: border-box; /* Evita que el padding rompa la medida */
  display: flex;
  flex-direction: column; /* Apila todo hacia abajo */
}

h2 {
  text-align: center;
  margin-bottom: 2rem;
  color: #42b883;
  flex-shrink: 0; /* Evita que el título se apachurre */
}

/* Tarjeta de Crear */
.create-card {
  background-color: #2a2a2a;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 2rem;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
  flex-shrink: 0; /* Evita que el formulario se encoja */
}

.create-card h3 {
  margin-bottom: 1rem;
  color: white;
  border-bottom: 1px solid #444;
  padding-bottom: 0.5rem;
}

.create-form {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.create-form input, .create-form select {
  flex: 1;
  min-width: 150px;
  padding: 0.6rem;
  border: 1px solid #444;
  border-radius: 6px;
  background-color: #333;
  color: white;
}

/* Tarjeta de Tabla (AQUÍ VA EL SCROLL) */
.table-card {
  background-color: #2a2a2a;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
  
  /* 👇 EL SCROLL PERFECTO DE LA TABLA 👇 */
  flex: 1; /* Toma todo el espacio sobrante hacia abajo */
  min-height: 0; /* Truco para que la tabla no rompa el contenedor */
  overflow-y: auto; /* Activa la barra vertical */
  overflow-x: auto; /* Mantiene el scroll horizontal por si la pantalla es chica */
}

/* La barrita bonita para la tabla */
.table-card::-webkit-scrollbar { width: 8px; height: 8px; }
.table-card::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }
.table-card::-webkit-scrollbar-corner { background: transparent; }

.users-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.users-table th, .users-table td {
  padding: 1rem;
  border-bottom: 1px solid #444;
  vertical-align: middle;
}

.users-table th {
  color: #aaa;
  font-weight: normal;
  text-transform: uppercase;
  font-size: 0.85rem;
  position: sticky; /* Hace que los encabezados (ID, Nombre, etc) se queden fijos al bajar */
  top: 0;
  background-color: #2a2a2a; /* Fondo para que no se traslapen las letras */
  z-index: 1;
}

/* Inputs en modo edición */
.edit-input {
  width: 100%;
  padding: 0.4rem;
  border: 1px solid #42b883;
  border-radius: 4px;
  background-color: #1a1a1a;
  color: white;
}

/* Badges de Roles */
.role-badge {
  padding: 0.3rem 0.6rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
  color: white;
}
.role-badge.jefe { background-color: #9b59b6; }
.role-badge.administrador { background-color: #3498db; }
.role-badge.adoptante { background-color: #2ecc71; }

/* Botones */
.action-buttons {
  display: flex;
  gap: 0.5rem;
}

button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  transition: opacity 0.2s;
  color: white;
}

button:hover {
  opacity: 0.8;
}

.btn-create { background-color: #42b883; color: #1a1a1a; }
.btn-edit { background-color: #f39c12; }
.btn-delete { background-color: #e74c3c; }
.btn-save { background-color: #2ecc71; color: #1a1a1a; }
.btn-cancel { background-color: #95a5a6; }
</style>