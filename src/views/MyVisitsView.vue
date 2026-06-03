<script setup>
import { computed } from 'vue';
import { visits, currentUser, pets } from '../store.js';

// Filtramos la base de datos global para traer solo las visitas de este usuario
const myVisits = computed(() => {
  return visits.value
    .filter(v => v.userId === currentUser.value.id)
    .reverse(); 
});

// 🌟 NUEVA: Función para buscar la foto del perrito usando su ID
const getPetImage = (petId) => {
  const pet = pets.value.find(p => p.id === petId);
  return pet ? pet.image : null;
};


const cancelarVisita = async (visit) => {
  if (confirm('¿Estás seguro de que deseas cancelar esta visita?')) {
    try {
      // 🚚 1. LE AVISAMOS AL SERVIDOR (Para que lo guarde en el JSON)
      await fetch(`http://localhost:3000/api/visits/${visit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Cancelada' }) // Le mandamos el nuevo estado
      });

      // 💻 2. LO CAMBIAMOS LOCALMENTE (Para que la pantalla se actualice al instante)
      visit.status = 'Cancelada';
      alert('Visita cancelada correctamente.');
      
    } catch (error) {
      alert('Error al conectar con el servidor.');
      console.error(error);
    }
  }
};

</script>

<template>
  <div class="visits-container">
    <div class="header">
      <h2>📅 Mis Visitas Programadas</h2>
      <p>Aquí puedes llevar el control de los peluditos que vas a conocer.</p>
    </div>

    <div class="visits-list">
      <div v-for="visit in myVisits" :key="visit.id" :class="['visit-card', visit.status.toLowerCase()]">
        
        <div class="pet-icon">
          <img v-if="getPetImage(visit.petId)" :src="getPetImage(visit.petId)" class="visit-pet-img" />
          
          <span v-else>{{ visit.petSpecies === 'Perro' ? '🐶' : '🐱' }}</span>
        </div>
        
        <div class="visit-info">
          <h3>Cita con {{ visit.petName }}</h3>
          <div class="time-details">
            <span>📅 Día: <strong>{{ visit.day }} de Abril</strong></span>
            <span>⏰ Hora: <strong>{{ visit.time }} hrs</strong></span>
            <span>📍 Lugar: Centro Umizumi</span>
          </div>
        </div>

        <div class="visit-actions">
          <span :class="['status-badge', visit.status.toLowerCase()]">{{ visit.status }}</span>
          
          <button 
            v-if="visit.status === 'Programada'" 
            @click="cancelarVisita(visit)" 
            class="cancel-btn"
            >
            Cancelar Cita
</button>
        </div>

      </div>

      <div v-if="myVisits.length === 0" class="empty-state">
        <h3>Aún no has agendado ninguna visita.</h3>
        <p>Ve al catálogo y encuentra a tu nuevo mejor amigo.</p>
        <router-link to="/catalogo" class="btn-primary">Ir al catálogo</router-link>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 👇 1. CONTENEDOR PRINCIPAL FIJO 👇 */
.visits-container { 
  max-width: 800px; 
  margin: 0 auto; 
  width: 100%; 
  padding-top: 2rem; /* Un poquito de espacio arriba para que respire */
  
  /* Fijamos la altura a la pantalla */
  height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

/* 👇 2. ENCABEZADO (No se apachurra) 👇 */
.header { 
  border-bottom: 1px solid #444; 
  padding-bottom: 1.5rem; 
  margin-bottom: 2rem; 
  text-align: center; 
  flex-shrink: 0; /* Obliga al título a quedarse en su lugar */
}
.header h2 { color: #6366f1; font-size: 2rem; margin-bottom: 0.5rem; }
.header p { color: #aaa; }

/* 👇 3. SCROLL INDEPENDIENTE DE LAS CITAS 👇 */
.visits-list { 
  display: flex; 
  flex-direction: column; 
  gap: 1.5rem; 
  
  /* Toma el espacio restante y activa el scroll */
  flex: 1;
  min-height: 0; /* El truco de oro de Flexbox */
  overflow-y: auto;
  padding-right: 10px;
  padding-bottom: 2rem;
}
/* Barrita bonita */
.visits-list::-webkit-scrollbar { width: 6px; }
.visits-list::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }

/* Tarjetas de las Visitas */
.visit-card {
  display: flex;
  background-color: #2a2a2a;
  border-radius: 12px;
  padding: 1.5rem;
  gap: 1.5rem;
  border-left: 5px solid #6366f1;
  align-items: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  flex-shrink: 0; /* Evita que las tarjetas se deformen al haber muchas */
}

.visit-card.cancelada {
  border-left-color: #ff4757;
  opacity: 0.6;
}

.pet-icon {
  font-size: 3rem;
  background-color: #333;
  width: 80px; height: 80px;
  display: flex; justify-content: center; align-items: center;
  border-radius: 50%;
}

.visit-pet-img {
  width: 100%;
  height: 100%;
  object-fit: cover; /* Recorta la foto sin aplastarla */
  border-radius: 50%; /* La convierte en un círculo perfecto */
}

.visit-info { flex: 1; }
.visit-info h3 { color: white; margin: 0 0 0.8rem 0; font-size: 1.3rem; }
.time-details { display: flex; flex-direction: column; gap: 0.4rem; color: #bbb; font-size: 0.95rem; }
.time-details strong { color: white; }

.visit-actions { display: flex; flex-direction: column; align-items: flex-end; gap: 1rem; }

.status-badge {
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
}
.status-badge.programada { background-color: rgba(99, 102, 241, 0.2); color: #818cf8; }
.status-badge.cancelada { background-color: rgba(255, 71, 87, 0.2); color: #ff4757; }

.cancel-btn {
  background: transparent; border: 1px solid #ff4757; color: #ff4757;
  padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; font-weight: bold; transition: all 0.3s;
}
.cancel-btn:hover { background: #ff4757; color: white; }

/* Estado vacío */
.empty-state { text-align: center; padding: 3rem; background-color: #2a2a2a; border-radius: 12px; margin-top: 1rem; }
.empty-state h3 { color: white; margin-bottom: 0.5rem; }
.empty-state p { color: #aaa; margin-bottom: 1.5rem; }
.btn-primary { display: inline-block; background-color: #6366f1; color: white; padding: 0.8rem 1.5rem; border-radius: 8px; text-decoration: none; font-weight: bold; transition: background 0.3s; }
.btn-primary:hover { background-color: #4f46e5; }
</style>