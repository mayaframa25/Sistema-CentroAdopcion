<script setup>
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { pets, currentUser, visits } from '../store.js'; 

const route = useRoute();
const router = useRouter();

const petId = Number(route.params.id);
const pet = computed(() => pets.value.find(p => p.id === petId));

const activeTab = ref('Historial médico');
const tabs = ['Historial médico', 'Descripción', 'Comportamiento'];

// ==========================================
// LÓGICA DEL MODAL Y CALENDARIO REAL
// ==========================================
const showModal = ref(false);
const selectedDay = ref(null);
const selectedTime = ref('');

// 📅 VARIABLES DEL CALENDARIO DINÁMICO
const fechaActual = new Date();
const currentMonth = ref(fechaActual.getMonth());
const currentYear = ref(fechaActual.getFullYear());

const monthNames = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];
const daysOfWeek = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

// Nombre del mes actual para el título (ej: "Mayo 2026")
const currentMonthName = computed(() => `${monthNames[currentMonth.value]} ${currentYear.value}`);

// Calcula cuántos días tiene el mes actual (ej: Febrero tiene 28, Mayo 31)
const daysInMonth = computed(() => {
  return new Date(currentYear.value, currentMonth.value + 1, 0).getDate();
});

// Calcula qué día de la semana cae el día 1 para dejar espacios vacíos al inicio
const firstDayOffset = computed(() => {
  let day = new Date(currentYear.value, currentMonth.value, 1).getDay();
  // getDay() dice que Domingo es 0, Lunes es 1. Lo ajustamos para que Lunes sea 0.
  return day === 0 ? 6 : day - 1;
});

// Funciones para cambiar de mes
const nextMonth = () => {
  if (currentMonth.value === 11) {
    currentMonth.value = 0;
    currentYear.value++;
  } else {
    currentMonth.value++;
  }
  selectedDay.value = null; // Limpiamos el día al cambiar de mes
};

const prevMonth = () => {
  if (currentMonth.value === 0) {
    currentMonth.value = 11;
    currentYear.value--;
  } else {
    currentMonth.value--;
  }
  selectedDay.value = null; // Limpiamos el día al cambiar de mes
};

// Filtra las visitas programadas solo para este perrito
const getOccupiedSlots = computed(() => {
  return visits.value.filter(v => v.petId === petId && v.status === 'Programada');
});

const openScheduleModal = () => {
  showModal.value = true;
};

const closeScheduleModal = () => {
  showModal.value = false;
  selectedDay.value = null;
  selectedTime.value = '';
  // Regresamos el calendario al mes actual al cerrar
  currentMonth.value = fechaActual.getMonth();
  currentYear.value = fechaActual.getFullYear();
};

const confirmVisit = async () => {
  if (!selectedDay.value || !selectedTime.value) {
    alert('Por favor selecciona un día del calendario y un horario antes de continuar.');
    return;
  }
  
  // Formateamos la fecha bonita para guardarla en la base de datos
  const fechaBonita = `${selectedDay.value} de ${monthNames[currentMonth.value]} de ${currentYear.value}`;

  // Creamos el objeto de la visita
  const nuevaVisita = {
    id: Date.now(),
    userId: currentUser.value.id,
    userName: currentUser.value.name,
    petId: pet.value.id,
    petName: pet.value.name,
    petSpecies: pet.value.species,
    day: fechaBonita, // Guardamos la fecha completa y real
    time: selectedTime.value,
    status: 'Programada'
  };

  try {
    // 🚚 ENVIAMOS AL BACKEND
    const response = await fetch('http://localhost:3000/api/visits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(nuevaVisita)
    });

    // 👇 ESCUCHAMOS LA REGLA DE NEGOCIO 👇
    if (!response.ok) {
      const errorData = await response.json();
      alert(`⚠️ Regla de Negocio: ${errorData.error}`);
      return; // Detenemos la función para que no se guarde en Vue
    }

    // Si todo sale bien, lo guardamos local y mostramos éxito
    visits.value.push(nuevaVisita);
    alert(`🎉 ¡Éxito! Has agendado una cita para conocer a ${pet.value.name}.\n\n📅 Fecha: ${fechaBonita}\n⏰ Horario: ${selectedTime.value}`);
    closeScheduleModal();
    
  } catch (error) {
    alert('Error al conectar con el servidor. ¿Está prendido tu backend?');
    console.error(error);
  }
};
</script>

<template>
  <div class="detail-container" v-if="pet">
    
    <button class="back-btn" @click="router.back()">
      <span class="arrow">‹</span> Volver al catálogo
    </button>

    <div class="detail-card">
      <div class="image-gallery">
        <div class="pet-hero-section">
          <img v-if="pet.image" :src="pet.image" class="hero-image" />
          <div v-else class="hero-placeholder">
            <span>{{ pet.species === 'Perro' ? '🐶' : '🐱' }}</span>
          </div>
        </div>
        <div class="gallery-dots">
          <span class="dot active"></span>
          <span class="dot"></span>
          <span class="dot"></span>
        </div>
      </div>

      <div class="pet-header">
        <h2>{{ pet.name }}</h2>
        <div class="rating">⭐ <span class="rating-number">{{ pet.rating }}</span></div>
        <h3 class="status-text">{{ pet.adopted ? 'Adoptado' : 'En adopción' }}</h3>
      </div>

      <div class="tabs-menu">
        <button 
          v-for="tab in tabs" :key="tab"
          @click="activeTab = tab"
          :class="['tab-btn', { active: activeTab === tab }]"
        >
          {{ tab }}
        </button>
      </div>

      <div class="tab-content">
        <div v-if="activeTab === 'Historial médico'" class="tab-pane">
          <template v-if="pet.medicalHistory">
            <ul class="bullet-list"><li v-for="item in pet.medicalHistory.basics" :key="item">{{ item }}</li></ul>
            <h4 class="sub-heading">Enfermedades que ha tenido:</h4>
            <ul class="bullet-list"><li v-for="item in pet.medicalHistory.illnesses" :key="item">{{ item }}</li></ul>
            <h4 class="sub-heading">Cuidados en especial:</h4>
            <ul class="bullet-list"><li v-for="item in pet.medicalHistory.care" :key="item">{{ item }}</li></ul>
          </template>
          <p v-else class="empty-data">Aún no hay historial médico registrado.</p>
        </div>

        <div v-if="activeTab === 'Descripción'" class="tab-pane">
          <p class="paragraph">{{ pet.description }}</p>
          <p class="paragraph"><strong>Género:</strong> {{ pet.gender === 'M' ? 'Macho' : 'Hembra' }}</p>
          <p class="paragraph"><strong>Edad:</strong> {{ pet.age }}</p>
        </div>

        <div v-if="activeTab === 'Comportamiento'" class="tab-pane">
          <template v-if="pet.behavior">
            <p class="paragraph">{{ pet.behavior.description }}</p>
            <h4 class="sub-heading">Gustos:</h4>
            <ul class="bullet-list"><li v-for="like in pet.behavior.likes" :key="like">{{ like }}</li></ul>
          </template>
          <p v-else class="empty-data">Aún no hay detalles de comportamiento registrados.</p>
        </div>
      </div>

      <button @click="openScheduleModal" class="cta-visit-btn">
        🛒 ¡Visítame!
      </button>

    </div>

    <div v-if="showModal" class="modal-overlay" @click.self="closeScheduleModal">
      <div class="modal-content">
        
        <div class="modal-header">
          <h3>¡Visítame! Soy {{ pet.name }}</h3>
          <button class="close-btn" @click="closeScheduleModal">✕</button>
        </div>

        <div class="location-box">
          <span class="loc-label">Ubicación</span>
          <strong>Centro de adopción Umizumi</strong>
        </div>

        <h2 class="modal-title">¿Cuándo vienes?</h2>

        <div class="occupied-slots">
          <h4 class="slots-title">📅 Horarios ya reservados:</h4>
          <div v-if="getOccupiedSlots.length > 0" class="slots-list">
            <span v-for="slot in getOccupiedSlots" :key="slot.id" class="slot-tag">
              {{ slot.day }} a las {{ slot.time }} hrs
            </span>
          </div>
          <p v-else class="no-slots">¡Este perrito no tiene visitas aún! Sé el primero.</p>
        </div>

        <div class="toggle-group">
          <button class="toggle-btn active">Elige tu fecha</button>
          <button class="toggle-btn disabled">Año</button>
        </div>

        <!-- 📅 CALENDARIO DINÁMICO 📅 -->
        <div class="calendar-wrapper">
          <div class="calendar-header">
            <h4>{{ currentMonthName }}</h4>
            <div class="calendar-nav">
              <span @click="prevMonth" title="Mes anterior">‹</span> 
              <span @click="nextMonth" title="Mes siguiente">›</span>
            </div>
          </div>
          
          <div class="calendar-grid">
            <span v-for="day in daysOfWeek" :key="day" class="day-name">{{ day }}</span>
            
            <!-- Espacios vacíos al inicio del mes -->
            <span v-for="empty in firstDayOffset" :key="'empty-'+empty"></span>
            
            <!-- Botones reales de los días -->
            <button 
              v-for="day in daysInMonth" :key="day"
              @click="selectedDay = day"
              :class="['day-btn', { selected: selectedDay === day }]"
            >
              {{ day }}
            </button>
          </div>
        </div>

        <div class="time-selector">
          <span>Horario</span>
          <input type="time" v-model="selectedTime" class="time-input" />
        </div>
        
        <div class="modal-footer">
          <button class="btn-clear" @click="selectedDay = null; selectedTime = ''">🗑 Limpiar</button>
          <button class="btn-confirm" @click="confirmVisit">🔍 Agéndame</button>
        </div>

      </div>
    </div>

  </div>
  
  <div v-else style="color: white; text-align: center; padding: 2rem;">
    <h2>Mascota no encontrada 😢</h2>
    <button @click="router.push('/catalogo')" style="padding: 1rem; cursor: pointer;">Volver al catálogo</button>
  </div>
</template>

<style scoped>
/* ESTILOS DE LA VISTA PRINCIPAL */
.detail-container { 
  max-width: 900px; 
  margin: 0 auto;
  padding: 2rem;
  width: 100%;
  background-color: #2a2a2a; 
  border-radius: 15px;
  margin-top: 2rem;

  max-height: 85vh; 
  overflow-y: auto; 
  padding-bottom: 4rem; 
}

.detail-container::-webkit-scrollbar { width: 8px; }
.detail-container::-webkit-scrollbar-track { background: #1a1a1a; border-radius: 10px; }
.detail-container::-webkit-scrollbar-thumb { background: #6366f1; border-radius: 10px; }

.back-btn { background: none; border: none; color: #aaa; font-size: 1rem; cursor: pointer; margin-bottom: 1rem; display: flex; align-items: center; transition: color 0.2s; }
.back-btn:hover { color: #6366f1; }
.arrow { font-size: 1.5rem; margin-right: 0.5rem; }
.detail-card { background-color: #2a2a2a; border-radius: 20px; padding: 2rem; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
.image-gallery { display: flex; flex-direction: column; align-items: center; margin-bottom: 1.5rem; }
.gallery-dots { display: flex; gap: 0.5rem; }
.dot { width: 8px; height: 8px; border-radius: 50%; background-color: #555; }
.dot.active { background-color: #f39c12; width: 16px; border-radius: 4px; }
.pet-header h2 { font-size: 2rem; color: white; margin: 0 0 0.5rem 0; }
.rating { color: #f39c12; margin-bottom: 0.5rem; }
.rating-number { color: #aaa; margin-left: 0.2rem; }
.status-text { color: #6366f1; font-size: 1.2rem; margin-bottom: 1.5rem; }
.tabs-menu { display: flex; border-bottom: 1px solid #444; margin-bottom: 1.5rem; }
.tab-btn { background: none; border: none; color: #888; padding: 0.8rem 1rem; font-size: 0.95rem; cursor: pointer; border-bottom: 3px solid transparent; transition: all 0.2s; flex: 1; }
.tab-btn.active { color: #6366f1; border-bottom-color: #6366f1; font-weight: bold; }
.tab-content { min-height: 200px; margin-bottom: 2rem; }
.paragraph { color: #aaa; line-height: 1.6; margin-bottom: 1rem; }
.sub-heading { color: white; margin: 1.5rem 0 0.5rem 0; font-size: 1rem; }
.bullet-list { color: #aaa; padding-left: 1.5rem; line-height: 1.6; }
.empty-data { color: #666; font-style: italic; }
.cta-visit-btn { width: 100%; background-color: #6366f1; color: white; border: none; padding: 1rem; border-radius: 12px; font-size: 1.1rem; font-weight: bold; cursor: pointer; transition: background-color 0.3s; }
.cta-visit-btn:hover { background-color: #4f46e5; }

/* ESTILOS DEL MODAL */
.modal-overlay {
  position: fixed;
  top: 0; left: 0; width: 100vw; height: 100vh;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content { 
  background-color: #1a1a1a;
  border-radius: 20px;
  width: 90%;
  max-width: 450px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 20px;
  position: relative;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
}

.modal-content::-webkit-scrollbar { width: 6px; }
.modal-content::-webkit-scrollbar-thumb { background: #42b883; border-radius: 10px; }
.modal-content::-webkit-scrollbar-track { background: #333; }

.modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; }
.modal-header h3 { color: white; font-size: 1.2rem; margin: 0; }
.close-btn { background: none; border: none; color: #888; font-size: 1.5rem; cursor: pointer; }
.close-btn:hover { color: white; }

.location-box { display: flex; justify-content: space-between; background-color: #1a1a1a; padding: 1rem; border-radius: 12px; border: 1px solid #333; margin-bottom: 1.5rem; }
.loc-label { color: #888; }
.location-box strong { color: white; }

.modal-title { color: white; font-size: 1.5rem; margin-bottom: 1.5rem; text-align: center;}

.occupied-slots { background: #1a1a1a; padding: 1rem; border-radius: 12px; margin-bottom: 1.5rem; border: 1px solid #444; }
.slots-title { color: #f39c12; font-size: 0.85rem; margin-bottom: 0.8rem; text-transform: uppercase; }
.slots-list { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.slot-tag { background: rgba(255, 71, 87, 0.2); color: #ff4757; padding: 0.3rem 0.6rem; border-radius: 6px; font-size: 0.8rem; font-weight: bold; border: 1px solid rgba(255, 71, 87, 0.3); }
.no-slots { color: #666; font-size: 0.85rem; font-style: italic; }

.toggle-group { display: flex; background-color: #1a1a1a; border-radius: 10px; padding: 0.3rem; margin-bottom: 1.5rem; }
.toggle-btn { flex: 1; padding: 0.8rem; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; color: #888; background: transparent; transition: all 0.3s; }
.toggle-btn.active { background-color: #6366f1; color: white; }
.toggle-btn.disabled { cursor: not-allowed; }

.calendar-wrapper { margin-bottom: 1.5rem; }
.calendar-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; color: white; }
.calendar-header h4 { font-size: 1.2rem; margin: 0; text-transform: capitalize; }
.calendar-nav span { cursor: pointer; margin-left: 1rem; font-size: 1.2rem; color: #888; user-select: none; }
.calendar-nav span:hover { color: white; }

.calendar-grid { display: grid; grid-template-columns: repeat(7, 1fr); gap: 0.5rem; text-align: center; }
.day-name { color: #6366f1; font-weight: bold; font-size: 0.9rem; margin-bottom: 0.5rem; }

.day-btn { background: transparent; border: none; color: white; padding: 0.5rem; border-radius: 50%; cursor: pointer; aspect-ratio: 1; transition: all 0.2s; font-size: 1rem; }
.day-btn:hover { background-color: #333; }
.day-btn.selected { background-color: #6366f1; color: white; font-weight: bold; transform: scale(1.1); }

.time-selector { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; color: white; padding: 0 0.5rem; }
.time-input { background-color: rgba(99, 102, 241, 0.1); border: 1px solid rgba(99, 102, 241, 0.3); color: #818cf8; padding: 0.6rem 1rem; border-radius: 12px; font-size: 1rem; font-weight: bold; }
.time-input:focus { outline: none; border-color: #6366f1; }
::-webkit-calendar-picker-indicator { filter: invert(0.5) sepia(1) saturate(5) hue-rotate(200deg); cursor: pointer; }

.modal-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #333; padding-top: 1rem; }
.btn-clear { background: transparent; border: none; color: #888; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; }
.btn-clear:hover { color: #ff4757; }
.btn-confirm { background-color: #6366f1; color: white; border: none; padding: 0.8rem 1.5rem; border-radius: 20px; font-weight: bold; cursor: pointer; transition: all 0.3s; }
.btn-confirm:hover { background-color: #4f46e5; transform: translateY(-2px); box-shadow: 0 4px 10px rgba(99, 102, 241, 0.4); }

.pet-hero-section { width: 100%; height: 400px; border-radius: 12px; overflow: hidden; margin-bottom: 2rem; background-color: #1a1a1a; display: flex; justify-content: center; align-items: center; }
.hero-image { width: 100%; height: 100%; object-fit: contain; }
.hero-placeholder span { font-size: 5rem; }
</style>