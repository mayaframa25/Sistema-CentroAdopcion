<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { currentUser } from '../store.js';

const route = useRoute();
const router = useRouter();

const petId = parseInt(route.params.id); // Sacamos el ID del perrito de la URL
const pet = ref(null);

// Datos del formulario de la entrevista
const form = ref({
  adopterName: '',
  phone: '',
  address: '',
  homeType: 'Casa con patio',
  otherPets: 'No',
  followUpAgreement: 'Sí',
  notes: ''
});

// Al cargar, buscamos los datos del perrito para mostrarlos arriba
onMounted(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/pets');
    const pets = await res.json();
    pet.value = pets.find(p => p.id === petId);
  } catch (error) {
    console.error(error);
  }
});

// Guardar el expediente
const saveAdoption = async () => {
  const expediente = {
    id: Date.now(),
    petId: petId,
    petName: pet.value.name,
    adminId: currentUser.value.id, // Quién hizo el trámite
    adminName: currentUser.value.name,
    date: new Date().toISOString(),
    ...form.value
  };

  try {
    const res = await fetch('http://localhost:3000/api/adoptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expediente)
    });
    
    if (res.ok) {
      alert(`¡Expediente de adopción creado! ${pet.value.name} tiene un nuevo hogar. 🏡`);
      router.push('/admin'); // Regresamos al panel de mascotas
    }
  } catch (error) {
    alert('Hubo un error al guardar el expediente.');
  }
};
</script>

<template>
  <div class="adoption-form-container">
    <div class="header">
      <h2>📝 Expediente de Adopción</h2>
      <button @click="router.push('/admin')" class="btn-back">⬅️ Volver</button>
    </div>

    <div v-if="pet" class="pet-summary">
      <img :src="pet.image" alt="Mascota" class="pet-img" />
      <div>
        <h3>Adoptando a: <span>{{ pet.name }}</span></h3>
        <p>Asegúrate de llenar todos los datos para el seguimiento.</p>
      </div>
    </div>

    <form @submit.prevent="saveAdoption" class="interview-form">
      
      <div class="input-row">
        <div class="input-group">
          <label>Nombre Completo del Adoptante</label>
          <input type="text" v-model="form.adopterName" required placeholder="Ej. Juan Pérez" />
        </div>
        <div class="input-group">
          <label>Teléfono de Contacto</label>
          <input type="tel" v-model="form.phone" required placeholder="Ej. 449-123-4567" />
        </div>
      </div>

      <div class="input-group full-width">
        <label>Dirección Completa (Donde vivirá la mascota)</label>
        <input type="text" v-model="form.address" required placeholder="Calle, Número, Colonia, Ciudad" />
      </div>

      <div class="input-row">
        <div class="input-group">
          <label>Tipo de Vivienda</label>
          <select v-model="form.homeType">
            <option value="Casa con patio">Casa con patio</option>
            <option value="Casa sin patio">Casa sin patio</option>
            <option value="Departamento">Departamento</option>
            <option value="Quinta/Rancho">Quinta / Rancho</option>
          </select>
        </div>
        <div class="input-group">
          <label>¿Tiene otras mascotas?</label>
          <select v-model="form.otherPets">
            <option value="Sí">Sí</option>
            <option value="No">No</option>
          </select>
        </div>
      </div>

      <div class="input-group full-width">
        <label>¿Acepta visitas de seguimiento en su domicilio?</label>
        <select v-model="form.followUpAgreement" class="highlight-select">
          <option value="Sí">Sí, acepto términos y condiciones</option>
          <option value="No">No (Adopción rechazada)</option>
        </select>
      </div>

      <div class="input-group full-width">
        <label>Notas de la entrevista (Opcional)</label>
        <textarea v-model="form.notes" rows="3" placeholder="Observaciones sobre la familia, ingresos, etc."></textarea>
      </div>

      <button type="submit" class="btn-submit" :disabled="form.followUpAgreement === 'No'">
        Aprobar Adopción y Generar Expediente
      </button>
      <p v-if="form.followUpAgreement === 'No'" class="warning-text">⚠️ No se puede aprobar la adopción sin visitas de seguimiento.</p>
    </form>
  </div>
</template>

<style scoped>
.adoption-form-container { max-width: 800px; margin: 0 auto; padding: 2rem; color: white; }
.header { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #444; padding-bottom: 1rem; margin-bottom: 2rem; }
.header h2 { color: #42b883; margin: 0; }
.btn-back { background: transparent; color: #aaa; border: 1px solid #555; padding: 0.5rem 1rem; border-radius: 8px; cursor: pointer; transition: all 0.3s;}
.btn-back:hover { background: #444; color: white; }

.pet-summary { display: flex; align-items: center; gap: 1.5rem; background: #1a1a1a; padding: 1.5rem; border-radius: 12px; border: 1px solid #333; margin-bottom: 2rem; }
.pet-img { width: 80px; height: 80px; object-fit: cover; border-radius: 50%; border: 3px solid #6366f1; }
.pet-summary h3 { margin: 0 0 0.5rem 0; }
.pet-summary h3 span { color: #6366f1; font-size: 1.5rem; }
.pet-summary p { color: #aaa; margin: 0; font-size: 0.9rem; }

/* Formulario */
.interview-form { background: #2a2a2a; padding: 2rem; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
.input-row { display: flex; gap: 1.5rem; }
.input-group { display: flex; flex-direction: column; flex: 1; margin-bottom: 1.5rem; }
.full-width { grid-column: span 2; }

label { color: #bbb; font-size: 0.85rem; font-weight: bold; margin-bottom: 0.5rem; text-transform: uppercase; letter-spacing: 0.5px; }
input, select, textarea { background-color: #1a1a1a; border: 1px solid #555; color: white; padding: 0.8rem; border-radius: 8px; font-size: 1rem; font-family: inherit; transition: border-color 0.3s; }
input:focus, select:focus, textarea:focus { outline: none; border-color: #42b883; }

.highlight-select { border-color: #6366f1; }

.btn-submit { width: 100%; background: #42b883; color: #1a1a1a; border: none; padding: 1.2rem; border-radius: 8px; font-weight: bold; font-size: 1.1rem; cursor: pointer; margin-top: 1rem; transition: background 0.3s; }
.btn-submit:hover:not(:disabled) { background: #369b6e; }
.btn-submit:disabled { background: #444; color: #888; cursor: not-allowed; }
.warning-text { color: #e74c3c; text-align: center; margin-top: 1rem; font-weight: bold; font-size: 0.9rem; }
</style>