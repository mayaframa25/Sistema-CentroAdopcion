<script setup>
import { computed, ref } from 'vue';
import { onMounted } from 'vue';
import { cargarVisitas } from '../store.js';
import { pets, visits } from '../store.js';

onMounted(() => {
  cargarVisitas(); 
});

// Asegúrate de que tus filtros coincidan exactamente con los nombres de tus botones
const filters = ['Todos', 'Amistoso', 'Viejito', 'Cachorros'];
const currentFilter = ref('Todos');

const filteredPets = computed(() => {
  // 1. Siempre partimos de la lista de los que NO están adoptados
  let result = pets.value.filter(p => !p.adopted);

  // 2. Aplicamos la lógica dependiendo del botón presionado
  if (currentFilter.value === 'Cachorros') {
    // Es cachorro si su edad dice "meses" O si tiene la etiqueta "Cachorro"
    result = result.filter(p => 
      (p.age && p.age.toLowerCase().includes('meses')) || 
      (p.tags && p.tags.some(t => t.text === 'Cachorro'))
    );
  } 
  else if (currentFilter.value === 'Amistoso') {
    // Busca si entre sus etiquetas existe la palabra "Amistoso" o "Amigable"
    result = result.filter(p => 
      p.tags && p.tags.some(t => t.text === 'Amistoso' || t.text === 'Amigable')
    );
  } 
  else if (currentFilter.value === 'Viejito') {
    // Busca si tiene la etiqueta "Viejito"
    result = result.filter(p => 
      p.tags && p.tags.some(t => t.text === 'Viejito')
    );
  }

  return result;
});

const getVisitCount = (petId) => {
  return visits.value.filter(v => v.petId === petId && v.status === 'Programada').length;
};
</script>

<template>
  <div class="visily-catalog">
    
    <div class="header-section">
      <h2>Peluditos Disponibles</h2>
      <div class="filter-pills">
        <button 
          v-for="filter in filters" :key="filter"
          @click="currentFilter = filter"
          :class="['pill-btn', { active: currentFilter === filter }]"
        >
          {{ filter }}
        </button>
      </div>
    </div>

    <div class="list-container">
      <div v-for="pet in filteredPets" :key="pet.id" class="list-card" @click="$router.push(`/mascota/${pet.id}`)" style="cursor: pointer;">
        
        <div class="card-image-placeholder">
  <img v-if="pet.image" :src="pet.image" :alt="pet.name" class="catalog-img" />
  <span v-else class="emoji">{{ pet.species === 'Perro' ? '🐶' : '🐱' }}</span>
</div>

        <div class="card-content">
          <div class="card-header">
            <h3>{{ pet.name }}</h3>
            <div v-if="getVisitCount(pet.id) > 0" class="visit-badge">
              🔥 {{ getVisitCount(pet.id) }} visitas agendadas
            </div>
          </div>
          
          <p class="description">{{ pet.description }}</p>
          
          <div class="stats-row">
            <span>{{ pet.age }}</span> • 
            <span>{{ pet.rating }} ⭐</span> • 
            <span class="visit-info-text">
               {{ getVisitCount(pet.id) === 0 ? '¡Sé el primero en visitarlo!' : 'Varias citas esta semana' }}
            </span>
          </div>

          <div class="tags-row">
            <span v-for="tag in pet.tags" :key="tag.text" :class="['tag', `tag-${tag.color}`]">
              {{ tag.text }}
            </span>
          </div>
        </div>
      </div>
    </div>

    
    

    <div class="promo-banner">
      <h3>¡Adopta! ¡No compres!</h3>
      <div class="banner-dots">
        <span class="dot active"></span><span class="dot"></span><span class="dot"></span>
      </div>
    </div>

  </div>
</template>

<style scoped>
.list-container { 
  display: flex; 
  flex-direction: column; 
  gap: 1rem; 
  margin-bottom: 2rem; 
  
  max-height: 65vh; 
  overflow-y: auto; /* Activamos la barra de scroll vertical */
  padding-right: 10px; /* Espacio para que la barra no estorbe */
}

/* El estilo oscurito para la barra de scroll del catálogo */
.list-container::-webkit-scrollbar { width: 6px; }
.list-container::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }
.visily-catalog { max-width: 800px; margin: 0 auto; width: 100%; }
.header-section h2 { font-size: 1.8rem; margin-bottom: 1.5rem; color: white; }

.filter-pills { display: flex; gap: 0.8rem; margin-bottom: 2rem; }
.pill-btn { background-color: #2a2a2a; color: #aaa; border: none; padding: 0.6rem 1.2rem; border-radius: 20px; cursor: pointer; transition: all 0.3s; }
.pill-btn.active { background-color: #e0e7ff; color: #4f46e5; font-weight: bold; }

.list-container { display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem; }
.list-card { display: flex; background-color: #2a2a2a; border-radius: 12px; padding: 1rem; gap: 1.5rem; border: 1px solid #333; transition: transform 0.2s; }
.list-card:hover { transform: scale(1.01); border-color: #6366f1; }

.card-image-placeholder { width: 100px; height: 100px; background-color: #333; border-radius: 8px; display: flex; justify-content: center; align-items: center; font-size: 3rem; flex-shrink: 0; }

.card-content { flex: 1; display: flex; flex-direction: column; }
.card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.3rem; }
.card-header h3 { color: white; margin: 0; }

/* NUEVO: Badge de visitas */
.visit-badge {
  background-color: rgba(243, 156, 18, 0.15);
  color: #f39c12;
  padding: 0.2rem 0.6rem;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: bold;
}

.description { color: #999; font-size: 0.9rem; margin-bottom: 0.5rem; line-height: 1.4; }

.stats-row { color: #aaa; font-size: 0.85rem; margin-bottom: 0.8rem; }
.visit-info-text { color: #6366f1; font-weight: 500; }

.tags-row { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.tag { padding: 0.3rem 0.6rem; border-radius: 4px; font-size: 0.75rem; font-weight: 500; }
.tag-purple { background-color: rgba(168, 85, 247, 0.15); color: #c084fc; }
.tag-blue { background-color: rgba(59, 130, 246, 0.15); color: #60a5fa; }
.tag-green { background-color: rgba(34, 197, 94, 0.15); color: #4ade80; }
.tag-orange { background-color: rgba(249, 115, 22, 0.15); color: #fb923c; }

.view-all-btn { width: 100%; background-color: rgba(79, 70, 229, 0.1); color: #818cf8; border: none; padding: 1rem; border-radius: 8px; font-weight: bold; cursor: pointer; margin-bottom: 2rem; }
.promo-banner { background: linear-gradient(135deg, #e0e7ff 0%, #ffffff 100%); border-radius: 12px; padding: 2rem; text-align: center; color: #4f46e5; }
.catalog-img {
  width: 100%;
  height: 100%;
  object-fit: cover; 
  border-radius: 8px; 
}
</style>