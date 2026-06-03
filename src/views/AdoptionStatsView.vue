<script setup>
import { computed } from 'vue';
import { pets } from '../store.js';

// Métricas Globales calculadas en tiempo real
const totalPets = computed(() => pets.value.length);
const adoptedPets = computed(() => pets.value.filter(p => p.adopted).length);
const availablePets = computed(() => pets.value.filter(p => !p.adopted).length);

// Métricas por Especie
const totalDogs = computed(() => pets.value.filter(p => p.species === 'Perro').length);
const totalCats = computed(() => pets.value.filter(p => p.species === 'Gato').length);

// Tasa de éxito (Porcentaje)
const successRate = computed(() => {
  if (totalPets.value === 0) return 0;
  return Math.round((adoptedPets.value / totalPets.value) * 100);
});

// Los 5 animales más recientes para un historial rápido
const recentPets = computed(() => {
  // Copiamos el arreglo, lo invertimos y tomamos los primeros 5
  return [...pets.value].reverse().slice(0, 5);
});
</script>

<template>
  <div class="stats-container">
    <h2>📊 Rendimiento del Centro de Adopción</h2>

    <div class="kpi-grid">
      <div class="kpi-card highlight">
        <h3>Tasa de Adopción</h3>
        <p class="kpi-number">{{ successRate }}%</p>
        <div class="progress-bar-bg">
          <div class="progress-bar-fill" :style="{ width: successRate + '%' }"></div>
        </div>
      </div>

      <div class="kpi-card">
        <h3>Total Rescatados</h3>
        <p class="kpi-number">{{ totalPets }}</p>
        <span class="sub-text">Historicos</span>
      </div>

      <div class="kpi-card success">
        <h3>Hogares Encontrados</h3>
        <p class="kpi-number">{{ adoptedPets }}</p>
        <span class="sub-text">¡Misión cumplida!</span>
      </div>

      <div class="kpi-card warning">
        <h3>Buscando Familia</h3>
        <p class="kpi-number">{{ availablePets }}</p>
        <span class="sub-text">Disponibles ahora</span>
      </div>
    </div>

    <div class="bottom-grid">
      <div class="chart-card">
        <h3>Desglose por Especie</h3>
        <div class="species-stat">
          <span class="icon">🐶 Perros:</span>
          <strong>{{ totalDogs }}</strong>
        </div>
        <div class="species-stat">
          <span class="icon">🐱 Gatos:</span>
          <strong>{{ totalCats }}</strong>
        </div>
        <div class="species-stat">
          <span class="icon">🐾 Otros:</span>
          <strong>{{ totalPets - (totalDogs + totalCats) }}</strong>
        </div>
      </div>

      <div class="history-card">
        <h3>Últimos Ingresos al Sistema</h3>
        <ul class="recent-list">
          <li v-for="pet in recentPets" :key="pet.id">
            <strong>{{ pet.name }}</strong> ({{ pet.species }})
            <span :class="['badge', pet.adopted ? 'badge-adopted' : 'badge-avail']">
              {{ pet.adopted ? 'Adoptado' : 'Esperando' }}
            </span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stats-container {
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
}

h2 {
  color: #42b883;
  margin-bottom: 2rem;
  border-bottom: 1px solid #444;
  padding-bottom: 1rem;
}

/* Grilla Superior (KPIs) */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.kpi-card {
  background-color: #2a2a2a;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.3);
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.kpi-card.highlight { border-top: 4px solid #f39c12; }
.kpi-card.success { border-top: 4px solid #2ecc71; }
.kpi-card.warning { border-top: 4px solid #e74c3c; }

.kpi-card h3 {
  color: #aaa;
  font-size: 0.9rem;
  text-transform: uppercase;
  margin-bottom: 0.5rem;
}

.kpi-number {
  font-size: 2.5rem;
  font-weight: bold;
  color: white;
  margin-bottom: 0.5rem;
}

.sub-text {
  font-size: 0.8rem;
  color: #888;
}

/* Barra de progreso */
.progress-bar-bg {
  width: 100%;
  height: 8px;
  background-color: #444;
  border-radius: 4px;
  margin-top: 1rem;
  overflow: hidden;
}
.progress-bar-fill {
  height: 100%;
  background-color: #f39c12;
  transition: width 0.5s ease-in-out;
}

/* Grilla Inferior */
.bottom-grid {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1.5rem;
}

@media (max-width: 768px) {
  .bottom-grid { grid-template-columns: 1fr; }
}

.chart-card, .history-card {
  background-color: #2a2a2a;
  padding: 1.5rem;
  border-radius: 12px;
}

.chart-card h3, .history-card h3 {
  color: white;
  margin-bottom: 1.5rem;
}

.species-stat {
  display: flex;
  justify-content: space-between;
  padding: 1rem;
  background-color: #333;
  border-radius: 8px;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
}

.recent-list {
  list-style: none;
  padding: 0;
}

.recent-list li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem;
  border-bottom: 1px solid #444;
}

.badge {
  padding: 0.3rem 0.6rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: bold;
}
.badge-adopted { background-color: #2ecc71; color: #1a1a1a; }
.badge-avail { background-color: #e74c3c; color: white; }
</style>