<script setup>
import { ref, onMounted } from 'vue';

const adoptions = ref([]);

// Cargar todas las adopciones desde la base de datos
onMounted(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/adoptions');
    const data = await res.json();
    // Invertimos el arreglo para que las adopciones más recientes salgan primero
    adoptions.value = data.reverse(); 
  } catch (error) {
    console.error("Error al cargar el registro de adopciones:", error);
  }
});

// Función para poner la fecha bonita (Día/Mes/Año)
const formatDate = (dateString) => {
  if (!dateString) return 'Fecha no registrada';
  const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('es-MX', options);
};
</script>

<template>
  <div class="admin-container">
    <h2>🐾 Expedientes de Adopción</h2>
    <p class="subtitle">Registro oficial de peluditos que encontraron su hogar para siempre.</p>

    <div v-if="adoptions.length === 0" class="empty-state">
      <span class="empty-icon">🏡</span>
      <h3>Aún no hay adopciones registradas.</h3>
      <p>¡Pronto un peludito encontrará a su familia ideal!</p>
    </div>

    <div v-else class="adoptions-list">
      <div v-for="(record, index) in adoptions" :key="index" class="adoption-card">
        
        <div class="card-header">
          <span class="badge-success">✔ Adopción Aprobada</span>
          <span class="date-text">📅 {{ formatDate(record.date) }}</span>
        </div>

        <div class="card-body">
          <!-- Columna del Adoptante -->
          <div class="info-section human-section">
            <h4 class="section-title">👤 Datos del Adoptante</h4>
            <div class="data-group">
              <!-- 👇 AQUÍ CORREGIMOS EL NOMBRE 👇 -->
              <p><strong>Nombre:</strong> {{ record.adopterName || 'No especificado' }}</p>
              <p v-if="record.phone"><strong>Teléfono:</strong> {{ record.phone }}</p>
              <p v-if="record.address"><strong>Dirección:</strong> {{ record.address }}</p>
              
              <!-- 👇 AGREGAMOS LOS DATOS EXTRA QUE VI EN TU JSON 👇 -->
              <p v-if="record.housingType"><strong>Vivienda:</strong> {{ record.housingType }}</p>
              <p v-if="record.hasOtherPets"><strong>Otras mascotas:</strong> {{ record.hasOtherPets }}</p>
            </div>
          </div>

          <!-- Divisor visual -->
          <div class="divider"></div>

          <!-- Columna del Peludito -->
          <div class="info-section pet-section">
            <h4 class="section-title">🐶 Datos del Peludito</h4>
            <div class="data-group">
              <p><strong>Nombre:</strong> <span class="highlight">{{ record.petName || 'Mascota' }}</span></p>
              <p><strong>ID de Mascota:</strong> #{{ record.petId }}</p>
            </div>
          </div>
        </div>

        <!-- 👇 AQUÍ CORREGIMOS LAS NOTAS 👇 -->
        <div class="card-footer" v-if="record.notes">
          <h4>📝 Notas de la Entrevista y Evaluación:</h4>
          <p class="notes-text">{{ record.notes }}</p>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-container { 
  padding: 2rem; 
  max-width: 1000px; 
  width: 100%; 
  margin: 0 auto; 
  color: white; 
  height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

h2 { text-align: center; color: #42b883; margin: 0; flex-shrink: 0; }
.subtitle { text-align: center; color: #aaa; margin-bottom: 2rem; flex-shrink: 0; }

.empty-state { text-align: center; color: #888; padding: 4rem; background: #2a2a2a; border-radius: 15px; border: 1px dashed #444; }
.empty-icon { font-size: 4rem; display: block; margin-bottom: 1rem; }

/* Scroll exclusivo para la lista de adopciones */
.adoptions-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding-right: 10px;
  padding-bottom: 2rem;
}
.adoptions-list::-webkit-scrollbar { width: 8px; }
.adoptions-list::-webkit-scrollbar-thumb { background: #42b883; border-radius: 10px; }

/* Tarjeta de Expediente */
.adoption-card {
  background: #2a2a2a;
  border-radius: 15px;
  border: 1px solid #444;
  overflow: hidden;
  box-shadow: 0 8px 20px rgba(0,0,0,0.3);
  flex-shrink: 0;
}

.card-header {
  background: #1a1a1a;
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #333;
}

.badge-success {
  background: rgba(46, 204, 113, 0.2);
  color: #2ecc71;
  padding: 0.4rem 0.8rem;
  border-radius: 20px;
  font-weight: bold;
  font-size: 0.85rem;
  text-transform: uppercase;
  border: 1px solid rgba(46, 204, 113, 0.5);
}

.date-text { color: #888; font-size: 0.9rem; }

.card-body {
  display: flex;
  padding: 1.5rem;
  gap: 1.5rem;
}

.info-section { flex: 1; }

.divider { width: 2px; background: #444; border-radius: 2px; }

.section-title { color: #aaa; font-size: 0.9rem; text-transform: uppercase; margin-top: 0; margin-bottom: 1rem; border-bottom: 1px dashed #444; padding-bottom: 0.5rem; }

.data-group p { margin: 0 0 0.8rem 0; color: #ddd; font-size: 0.95rem; }
.data-group strong { color: #fff; }

.highlight { color: #42b883; font-weight: bold; font-size: 1.1rem; }

.card-footer {
  background: #222;
  padding: 1.5rem;
  border-top: 1px dashed #444;
}
.card-footer h4 { margin: 0 0 0.5rem 0; color: #f39c12; font-size: 0.9rem; text-transform: uppercase; }
.notes-text { color: #bbb; font-size: 0.9rem; margin: 0; line-height: 1.5; font-style: italic; }
</style>