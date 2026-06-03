<script setup>
import { computed } from 'vue';
import { users } from '../store.js';

// 1. "Parche" de seguridad: Asegurarnos de que todos los admins tengan los campos nuevos
users.value.forEach(u => {
  if (u.role === 'Administrador') {
    if (u.salary === undefined) u.salary = 10000; // Sueldo por defecto
    if (u.schedule === undefined) u.schedule = '09:00 AM - 05:00 PM';
    if (u.active === undefined) u.active = true;
  }
});

// 2. Propiedad Computada: Filtra automáticamente solo a los empleados
// Si agregas un nuevo Administrador en tu otra pantalla, esta lista se actualiza sola
const employees = computed(() => {
  return users.value.filter(user => user.role === 'Administrador');
});

// 3. Métricas rápidas para el dashboard
const totalEmployees = computed(() => employees.value.length);
const activeEmployees = computed(() => employees.value.filter(e => e.active).length);

// 4. Función para cambiar el estado
const toggleStatus = (employee) => {
  employee.active = !employee.active;
};
</script>

<template>
  <div class="dashboard-container">
    <h2>Dashboard de Recursos Humanos</h2>

    <div class="stats-grid">
      <div class="stat-card">
        <h3>Total de Empleados</h3>
        <p class="stat-number">{{ totalEmployees }}</p>
      </div>
      <div class="stat-card">
        <h3>Empleados Activos</h3>
        <p class="stat-number">{{ activeEmployees }}</p>
      </div>
      <div class="stat-card">
        <h3>Inactivos</h3>
        <p class="stat-number">{{ totalEmployees - activeEmployees }}</p>
      </div>
    </div>

    <div class="employee-section">
      <h3>Control de Personal</h3>
      
      <div class="employee-grid">
        <div v-for="emp in employees" :key="emp.id" :class="['employee-card', { 'is-inactive': !emp.active }]">
          
          <div class="card-header">
            <h4>{{ emp.name }}</h4>
            <span :class="['status-indicator', emp.active ? 'active' : 'inactive']">
              {{ emp.active ? 'Activo' : 'Inactivo' }}
            </span>
          </div>

          <p class="emp-email">{{ emp.email }}</p>

          <div class="input-group">
            <label>Horario Asignado:</label>
            <input type="text" v-model="emp.schedule" class="dash-input" placeholder="Ej: L-V 9am a 5pm" />
          </div>

          <div class="input-group">
            <label>Sueldo Mensual ($):</label>
            <input type="number" v-model="emp.salary" class="dash-input" />
          </div>

          <button @click="toggleStatus(emp)" :class="['toggle-btn', emp.active ? 'btn-danger' : 'btn-success']">
            {{ emp.active ? 'Desactivar Empleado' : 'Activar Empleado' }}
          </button>

        </div>
      </div>
      
      <p v-if="employees.length === 0" class="empty-msg">No tienes administradores registrados.</p>
    </div>
  </div>
</template>

<style scoped>
.dashboard-container {
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  
  /* 👇 1. FIJAMOS LA PANTALLA 👇 */
  height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

h2 {
  text-align: center;
  margin-bottom: 2rem;
  color: #42b883;
  flex-shrink: 0; /* Para que el título no se aplaste */
}

/* Grilla de Métricas */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
  flex-shrink: 0; /* Para que las cajas de arriba no se apachurren */
}

.stat-card {
  background-color: #2a2a2a;
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  border-top: 4px solid #42b883;
}

.stat-card h3 {
  color: #aaa;
  font-size: 1rem;
  margin-bottom: 0.5rem;
}

.stat-number {
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
}

/* Sección de Empleados (Contenedor que hace el truco del scroll) */
.employee-section {
  display: flex;
  flex-direction: column;
  flex: 1; /* Toma todo el espacio que sobra hacia abajo */
  min-height: 0; /* Evita que rompa el contenedor principal */
}

.employee-section h3 {
  color: white;
  margin-bottom: 1.5rem;
  border-bottom: 1px solid #444;
  padding-bottom: 0.5rem;
  flex-shrink: 0;
}

/* 👇 2. EL SCROLL SE APLICA SOLO A LA CUADRÍCULA DE EMPLEADOS 👇 */
.employee-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
  align-content: start;
  
  /* Activamos la barra de scroll aquí */
  overflow-y: auto;
  padding-right: 10px;
  padding-bottom: 2rem;
}

/* La barrita bonita para los empleados */
.employee-grid::-webkit-scrollbar { width: 8px; }
.employee-grid::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }

.employee-card {
  background-color: #2a2a2a;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);
  transition: transform 0.2s;
}

.employee-card.is-inactive {
  opacity: 0.7;
  border: 1px solid #ff4757;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.card-header h4 {
  font-size: 1.2rem;
  color: white;
}

.emp-email {
  color: #aaa;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
}

.status-indicator {
  padding: 0.3rem 0.6rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: bold;
  color: white;
}
.active { background-color: #2ed573; }
.inactive { background-color: #ff4757; }

/* Inputs del Dashboard */
.input-group {
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
}

.input-group label {
  font-size: 0.85rem;
  color: #aaa;
  margin-bottom: 0.3rem;
}

.dash-input {
  padding: 0.6rem;
  border: 1px solid #444;
  border-radius: 6px;
  background-color: #1a1a1a;
  color: white;
}
.dash-input:focus {
  outline: none;
  border-color: #42b883;
}

/* Botones */
.toggle-btn {
  width: 100%;
  padding: 0.8rem;
  margin-top: 1rem;
  border: none;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  color: white;
}
.btn-success { background-color: #2ed573; color: #1a1a1a; }
.btn-danger { background-color: #ff4757; }

.empty-msg { text-align: center; color: #666; padding: 2rem; font-style: italic;}
</style>