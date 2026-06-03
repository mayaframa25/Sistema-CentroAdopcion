<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { pets } from '../store.js';

const route = useRoute();
const router = useRouter();

// Sacamos el ID del peludito desde la URL
const currentPetId = parseInt(route.params.id);
const pet = ref(null);

// Variables del formulario de entrevista
const record = ref({
  id: Date.now(),
  petId: currentPetId,
  petName: '',
  adopterName: '',
  phone: '',
  address: '',
  housingType: 'Casa propia',
  hasOtherPets: 'No',
  notes: '',
  date: new Date().toISOString()
});

onMounted(() => {
  // Buscamos los datos del perrito para mostrar su nombre y foto
  const foundPet = pets.value.find(p => p.id === currentPetId);
  if (foundPet) {
    pet.value = foundPet;
    record.value.petName = foundPet.name;
  } else {
    alert('Mascota no encontrada');
    router.push('/admin');
  }
});

const submitAdoption = async () => {
  if (confirm(`¿Estás seguro de concretar la adopción de ${pet.value.name}?`)) {
    try {
      const response = await fetch('http://localhost:3000/api/adoptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record.value)
      });

      if (response.ok) {
        // Actualizamos localmente para no tener que recargar la página
        pet.value.adopted = true;
        
        alert(`🎉 ¡Expediente guardado! ${pet.value.name} ha sido adoptado oficialmente.`);
        router.push('/admin'); // Regresamos al panel
      }
    } catch (error) {
      alert('Hubo un error al guardar el expediente.');
      console.error(error);
    }
  }
};
</script>

<template>
  <div class="interview-container">
    <button class="btn-back" @click="router.push('/admin')">⬅ Regresar al panel</button>

    <div class="interview-card" v-if="pet">
      <div class="pet-summary">
        <img :src="pet.image || 'https://via.placeholder.com/100'" alt="Mascota" />
        <div class="pet-info">
          <h2>Expediente de Adopción</h2>
          <p>Estás a punto de registrar el nuevo hogar de: <strong>{{ pet.name }}</strong></p>
        </div>
      </div>

      <form @submit.prevent="submitAdoption" class="interview-form">
        <h4 class="section-title">👤 Datos del Adoptante</h4>
        
        <div class="input-row">
          <div class="input-group">
            <label>Nombre Completo (INE)</label>
            <input type="text" v-model="record.adopterName" required placeholder="Ej. Juan Pérez" />
          </div>
          <div class="input-group">
            <label>Teléfono de Contacto</label>
            <input type="tel" v-model="record.phone" required placeholder="Ej. 449-123-4567" />
          </div>
        </div>

        <div class="input-group">
          <label>Dirección Completa (Lugar donde vivirá la mascota)</label>
          <input type="text" v-model="record.address" required placeholder="Calle, número, colonia, ciudad" />
        </div>

        <h4 class="section-title">🏡 Condiciones del Hogar</h4>
        
        <div class="input-row">
          <div class="input-group">
            <label>Tipo de Vivienda</label>
            <select v-model="record.housingType">
              <option value="Casa propia">Casa propia</option>
              <option value="Casa rentada">Casa rentada</option>
              <option value="Departamento">Departamento</option>
              <option value="Rancho/Quinta">Rancho / Quinta</option>
            </select>
          </div>
          <div class="input-group">
            <label>¿Tiene otras mascotas?</label>
            <select v-model="record.hasOtherPets">
              <option value="Sí, perros">Sí, perros</option>
              <option value="Sí, gatos">Sí, gatos</option>
              <option value="Sí, otros">Sí, otros</option>
              <option value="No">No, será el único</option>
            </select>
          </div>
        </div>

        <div class="input-group">
          <label>Notas Adicionales de la Entrevista</label>
          <textarea v-model="record.notes" rows="3" placeholder="Observaciones sobre la familia, compromisos adquiridos, etc..."></textarea>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-confirm">Firmar y Concretar Adopción 🐾</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.interview-container { max-width: 800px; margin: 0 auto; padding: 2rem; color: white; }
.btn-back { background: transparent; color: #aaa; border: none; font-size: 1rem; cursor: pointer; margin-bottom: 1rem; transition: color 0.3s; }
.btn-back:hover { color: #42b883; }

.interview-card { background: #2a2a2a; border-radius: 12px; padding: 2rem; border: 1px solid #444; box-shadow: 0 10px 25px rgba(0,0,0,0.5); }

.pet-summary { display: flex; align-items: center; gap: 1.5rem; margin-bottom: 2rem; padding-bottom: 1.5rem; border-bottom: 1px dashed #555; }
.pet-summary img { width: 90px; height: 90px; object-fit: cover; border-radius: 50%; border: 3px solid #42b883; }
.pet-info h2 { color: #42b883; margin: 0 0 0.5rem 0; }
.pet-info p { margin: 0; color: #ddd; font-size: 1.1rem; }

.section-title { color: #6366f1; border-bottom: 1px solid #333; padding-bottom: 0.5rem; margin: 1.5rem 0 1rem 0; text-transform: uppercase; font-size: 0.9rem; }

.input-row { display: flex; gap: 1rem; }
.input-group { display: flex; flex-direction: column; flex: 1; margin-bottom: 1.2rem; }
label { color: #bbb; font-size: 0.85rem; margin-bottom: 0.5rem; font-weight: bold; }
input, select, textarea { background: #1a1a1a; border: 1px solid #555; color: white; padding: 0.8rem; border-radius: 8px; font-size: 1rem; transition: border-color 0.3s; }
input:focus, select:focus, textarea:focus { outline: none; border-color: #42b883; }

.form-actions { margin-top: 2rem; }
.btn-confirm { width: 100%; background: #42b883; color: #1a1a1a; border: none; padding: 1.2rem; border-radius: 8px; font-weight: bold; font-size: 1.2rem; cursor: pointer; transition: background 0.3s; }
.btn-confirm:hover { background: #369b6e; }
</style>