<script setup>
import { computed } from 'vue';
import { visits, users } from '../store.js';

// Buscamos el nombre del humano
const getUserName = (userId) => {
  const user = users.value.find(u => u.id === userId);
  return user ? user.name : 'Usuario Desconocido';
};

// 🗂️ Filtramos las visitas en dos listas
const visitasPendientes = computed(() => {
  return visits.value.filter(v => v.status === 'Programada');
});

const visitasHistorial = computed(() => {
  return visits.value.filter(v => v.status === 'Cancelada' || v.status === 'Completada');
});

// Función para marcar como completada
const completeVisit = async (visit) => {
  if (confirm(`¿Marcar la visita de ${getUserName(visit.userId)} para ver a ${visit.petName} como COMPLETADA?`)) {
    try {
      await fetch(`http://localhost:3000/api/visits/${visit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Completada' })
      });

      // Actualizamos la lista local en Vue
      const index = visits.value.findIndex(v => v.id === visit.id);
      if (index !== -1) {
        visits.value[index].status = 'Completada';
      }
      
    } catch (error) {
      alert('Error al conectar con el servidor.');
      console.error(error);
    }
  }
};
</script>

<template>
  <div class="agenda-container">
    <h2>📅 Control de Agenda y Citas</h2>
    <p class="subtitle">Administra las visitas programadas al centro de adopción Umizumi.</p>

    <div class="agenda-grid">
      
      <div class="agenda-column">
        <div class="column-header pending-header">
          <h3>⏳ Próximas Visitas ({{ visitasPendientes.length }})</h3>
        </div>
        
        <div class="cards-list">
          <div v-if="visitasPendientes.length === 0" class="empty-state">
            No hay citas programadas por ahora. 😴
          </div>

          <div v-for="v in visitasPendientes" :key="v.id" class="visit-card pending-card">
            <div class="visit-info">
              <h4>🐶 Peludito: <span>{{ v.petName }}</span></h4>
              <p>👤 Visitante: <strong>{{ getUserName(v.userId) }}</strong></p>
              <p>📆 Fecha: {{ v.day }} a las {{ v.time }} hrs</p>
            </div>
            <div class="visit-actions">
              <button @click="completeVisit(v)" class="btn-complete">✔ Marcar como Asistida</button>
            </div>
          </div>
        </div>
      </div>

      <div class="agenda-column">
        <div class="column-header history-header">
          <h3>🗄️ Historial de Visitas ({{ visitasHistorial.length }})</h3>
        </div>
        
        <div class="cards-list">
          <div v-if="visitasHistorial.length === 0" class="empty-state">
            El historial está vacío.
          </div>

          <div v-for="v in visitasHistorial" :key="v.id" class="visit-card" :class="v.status === 'Cancelada' ? 'canceled-card' : 'completed-card'">
            <div class="visit-info">
              <h4>{{ v.petSpecies === 'Gato' ? '🐱' : '🐶' }} Peludito: <span>{{ v.petName }}</span></h4>
              <p>👤 Visitante: <strong>{{ getUserName(v.userId) }}</strong></p>
              <p>📆 Fecha programada: {{ v.day }}</p>
            </div>
            
            <div class="status-badge-container">
              <span v-if="v.status === 'Cancelada'" class="badge badge-canceled">🚫 Cancelada por el usuario</span>
              <span v-if="v.status === 'Completada'" class="badge badge-completed">✅ Visita Completada</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.agenda-container {
  padding: 2rem;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  color: white;
  height: 100vh;
  box-sizing: border-box;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}
.agenda-container::-webkit-scrollbar { width: 8px; }
.agenda-container::-webkit-scrollbar-thumb { background: #555; border-radius: 10px; }

h2 { text-align: center; color: #42b883; margin: 0; }
.subtitle { text-align: center; color: #aaa; margin-bottom: 2rem; }

/* Grid de dos columnas */
.agenda-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  flex: 1;
}

.agenda-column {
  background: #2a2a2a;
  border-radius: 15px;
  border: 1px solid #333;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 8px 20px rgba(0,0,0,0.3);
}

.column-header {
  padding: 1rem 1.5rem;
  text-align: center;
  border-bottom: 2px solid #1a1a1a;
}
.pending-header { background: rgba(52, 152, 219, 0.1); color: #3498db; }
.history-header { background: rgba(149, 165, 166, 0.1); color: #95a5a6; }
.column-header h3 { margin: 0; font-size: 1.2rem; }

.cards-list {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  overflow-y: auto;
  flex: 1;
}
.cards-list::-webkit-scrollbar { width: 6px; }
.cards-list::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }

/* Tarjetas de Visitas */
.visit-card {
  padding: 1.2rem;
  border-radius: 12px;
  background: #1a1a1a;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.pending-card { border-left: 5px solid #3498db; }
.completed-card { border-left: 5px solid #2ecc71; opacity: 0.8; }
.canceled-card { border-left: 5px solid #e74c3c; opacity: 0.7; }

.visit-info h4 { margin: 0 0 0.5rem 0; color: #ddd; font-weight: normal; }
.visit-info h4 span { font-weight: bold; color: white; font-size: 1.1rem; }
.visit-info p { margin: 0.3rem 0; color: #aaa; font-size: 0.9rem; }
.visit-info strong { color: #ccc; }

.visit-actions { display: flex; justify-content: flex-end; }

.btn-complete {
  background-color: rgba(46, 204, 113, 0.15); 
  color: #2ecc71; 
  border: 1px solid #2ecc71;
  padding: 0.6rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.2s ease;
  width: 100%;
}
.btn-complete:hover {
  background-color: #2ecc71;
  color: #1a1a1a; 
}

.status-badge-container { display: flex; justify-content: flex-end; }
.badge { padding: 0.4rem 0.8rem; border-radius: 6px; font-size: 0.8rem; font-weight: bold; }
.badge-canceled { background: rgba(231, 76, 60, 0.1); color: #e74c3c; border: 1px solid rgba(231, 76, 60, 0.3); }
.badge-completed { background: rgba(46, 204, 113, 0.1); color: #2ecc71; border: 1px solid rgba(46, 204, 113, 0.3); }

.empty-state { text-align: center; color: #888; padding: 2rem 0; font-style: italic; }
</style>