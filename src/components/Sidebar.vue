<script setup>
import { useRouter } from 'vue-router';
import { currentUser } from '../store.js';

const router = useRouter();

const logout = () => {
  currentUser.value = null; 
  router.push('/login');
};
</script>

<template>
  <aside v-if="currentUser" class="sidebar">
    
    <div class="sidebar-header">
      <h2>🐾 Adopciones</h2>
    </div>

    <div class="user-profile">
      <img v-if="currentUser.avatar" :src="currentUser.avatar" class="avatar-image" alt="Perfil" />
      <div v-else class="avatar">{{ currentUser.name.charAt(0).toUpperCase() }}</div>
      
      <div class="user-info">
        <span class="user-name">{{ currentUser.name }}</span>
        <span class="user-role">{{ currentUser.role }}</span>
      </div>
    </div>
    
    <ul class="nav-links">
      <template v-if="currentUser.role === 'Jefe'">
        <li><router-link to="/jefe">👥 Usuarios</router-link></li>
        <li><router-link to="/dashboard">📊 Dashboard RRHH</router-link></li>
        <li><router-link to="/estadisticas">📈 Estadísticas Adopción</router-link></li>
        <li><router-link to="/reportes">📊 Reportes y Finanzas</router-link></li>
        <li><router-link to="/perfil">⚙️ Mi Perfil</router-link></li>
      </template>

      <template v-if="currentUser.role === 'Administrador'">
        <li><router-link to="/admin">🐶 Mascotas</router-link></li>
        <li><router-link to="/agenda-visitas">📅 Agenda de Visitas</router-link></li>
        <li><router-link to="/expedientes">📅 Expedientes</router-link></li>
        <li><router-link to="/admin-productos">📦 Inventario Tienda</router-link></li>
        <li><router-link to="/admin-pedidos">🚚 Pedidos Tienda</router-link></li>
        <li><router-link to="/reportes">📊 Reportes y Finanzas</router-link></li>
        <li><router-link to="/perfil">⚙️ Mi Perfil</router-link></li>
      </template>

      <template v-if="currentUser.role === 'Adoptante'">
        <li><router-link to="/catalogo">🐾 Catálogo</router-link></li>
        <li><router-link to="/mis-visitas">📅 Mis Visitas</router-link></li>
        <li><router-link to="/tienda">🛒 Tienda</router-link></li>
        <li><router-link to="/mis-compras">📦 Mis Compras</router-link></li>
        <li><router-link to="/perfil">⚙️ Mi Perfil</router-link></li>
      </template>
    </ul>

    <div class="sidebar-footer">
      <button @click="logout" class="logout-btn">Cerrar Sesión</button>
    </div>

  </aside>
</template>

<style scoped>
.sidebar {
  width: 260px;
  background-color: #2a2a2a;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  box-shadow: 4px 0 15px rgba(0,0,0,0.5);
  position: sticky;
  top: 0;
}

.sidebar-header {
  padding: 1.5rem;
  text-align: center;
  border-bottom: 1px solid #444;
}

.sidebar-header h2 {
  color: #42b883;
  font-size: 1.2rem;
  margin: 0;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  border-bottom: 1px solid #444;
}

/* Estilo para cuando NO hay foto */
.avatar {
  width: 40px;
  height: 40px;
  min-width: 40px;
  background-color: #42b883;
  color: #1a1a1a;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  font-size: 1.2rem;
}

/* Estilo para cuando SÍ hay foto */
.avatar-image {
  width: 40px;
  height: 40px;
  min-width: 40px;
  border-radius: 50%;
  object-fit: cover; /* Para que la foto no se apachurre */
  border: 2px solid #42b883; /* Un bordecito bonito para resaltar */
}

.user-info {
  display: flex;
  flex-direction: column;
}

.user-name {
  color: white;
  font-weight: bold;
  font-size: 1rem;
}

.user-role {
  color: #aaa;
  font-size: 0.8rem;
  text-transform: uppercase;
  margin-top: 0.2rem;
}

.nav-links {
  list-style: none;
  padding: 1rem 0;
  margin: 0;
  flex: 1; /* Esto empuja el footer hacia abajo */
}

.nav-links li {
  margin-bottom: 0.5rem;
}

.nav-links a {
  display: block;
  padding: 0.8rem 1.5rem;
  color: #aaa;
  text-decoration: none;
  font-weight: bold;
  transition: all 0.3s;
  border-left: 4px solid transparent;
}

.nav-links a:hover {
  background-color: #333;
  color: white;
}

.nav-links a.router-link-active {
  background-color: #333;
  color: #42b883;
  border-left: 4px solid #42b883;
}

.sidebar-footer {
  padding: 1.5rem;
  border-top: 1px solid #444;
}

.logout-btn {
  width: 100%;
  background-color: transparent;
  color: #ff4757;
  border: 1px solid #ff4757;
  padding: 0.6rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.3s;
}

.logout-btn:hover {
  background-color: #ff4757;
  color: white;
}
</style>