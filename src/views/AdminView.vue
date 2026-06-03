<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router'; // 👈 Agregamos esto
import { pets, visits, users } from '../store.js';

const router = useRouter(); // 👈 Inicializamos el router

// --- ESTADO Y REFERENCIAS ---
const isEditing = ref(false);
const editingId = ref(null);
const selectedFile = ref(null);
const imagePreview = ref(null);

const availableTags = [
  { text: 'Cachorro', color: 'blue' },
  { text: 'Adulto', color: 'purple' },
  { text: 'Viejito', color: 'orange' },
  { text: 'Amistoso', color: 'green' },
  { text: 'Rebelde', color: 'red' },
  { text: 'Triste', color: 'blue' },
  { text: 'Juguetón', color: 'blue' },
  { text: 'Tranquilo', color: 'purple' },
  { text: 'Protector', color: 'orange' },
  { text: 'Disponible', color: 'green' }
];

const form = ref({
  name: '', species: 'Perro', age: '', gender: 'M', rating: '5.0',
  description: '', medBasics: '', medIllnesses: '', medCare: '', behDesc: '', behLikes: '',
  tags: [] 
});

// --- FUNCIONES DE APOYO ---
const textToArray = (text) => text ? text.split('\n').map(s => s.trim()).filter(s => s !== '') : [];
const arrayToText = (arr) => arr ? arr.join('\n') : '';

const onFileSelected = (event) => {
  const file = event.target.files[0];
  if (file) {
    selectedFile.value = file;
    const reader = new FileReader();
    reader.onload = (e) => imagePreview.value = e.target.result;
    reader.readAsDataURL(file);
  }
};

const toggleTag = (tagText) => {
  if (form.value.tags.includes(tagText)) {
    form.value.tags = form.value.tags.filter(t => t !== tagText);
  } else {
    form.value.tags.push(tagText);
  }
};

// --- CRUD ---
const startEdit = (pet) => {
  isEditing.value = true;
  editingId.value = pet.id;
  imagePreview.value = pet.image || null;
  
  form.value = {
    name: pet.name,
    species: pet.species,
    age: pet.age,
    gender: pet.gender,
    rating: pet.rating,
    description: pet.description,
    medBasics: arrayToText(pet.medicalHistory?.basics),
    medIllnesses: arrayToText(pet.medicalHistory?.illnesses),
    medCare: arrayToText(pet.medicalHistory?.care),
    behDesc: pet.behavior?.description,
    behLikes: arrayToText(pet.behavior?.likes),
    tags: pet.tags ? pet.tags.map(t => t.text) : []
  };
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

const savePet = async () => {
  let finalImageUrl = isEditing.value ? pets.value.find(p => p.id === editingId.value).image : '';

  try {
    // 1. Subir imagen al servidor si se seleccionó una
    if (selectedFile.value) {
      const formData = new FormData();
      formData.append('image', selectedFile.value);
      const resImg = await fetch('http://localhost:3000/api/upload', {
        method: 'POST',
        body: formData
      });
      const dataImg = await resImg.json();
      finalImageUrl = dataImg.imageUrl;
    }

    const petData = {
      id: isEditing.value ? editingId.value : Date.now(),
      name: form.value.name,
      species: form.value.species,
      age: form.value.age,
      gender: form.value.gender,
      rating: form.value.rating,
      description: form.value.description,
      medicalHistory: {
        basics: textToArray(form.value.medBasics),
        illnesses: textToArray(form.value.medIllnesses),
        care: textToArray(form.value.medCare)
      },
      behavior: {
        description: form.value.behDesc,
        likes: textToArray(form.value.behLikes)
      },
      tags: form.value.tags.map(st => {
        const found = availableTags.find(t => t.text === st);
        return found ? found : { text: st, color: 'purple' };
      }),
      adopted: false,
      image: finalImageUrl
    };

    // 2. Guardar datos en el JSON
    await fetch('http://localhost:3000/api/pets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(petData)
    });

    // Actualización local
    if (isEditing.value) {
      const index = pets.value.findIndex(p => p.id === editingId.value);
      pets.value[index] = petData;
    } else {
      pets.value.push(petData);
    }

    cancelEdit();
    alert('¡Mascota guardada con éxito!');
  } catch (error) {
    alert('Error al conectar con el servidor.');
  }
};

const cancelEdit = () => {
  isEditing.value = false;
  editingId.value = null;
  selectedFile.value = null;
  imagePreview.value = null;
  form.value = {
    name: '', species: 'Perro', age: '', gender: 'M', rating: '5.0',
    description: '', medBasics: '', medIllnesses: '', medCare: '', behDesc: '', behLikes: '', 
    tags: [] 
  };
};

const toggleAdoption = async (pet) => {
  if (!pet.adopted) {
    // Si está libre, lo mandamos a la nueva página de entrevista pasando su ID
    router.push(`/entrevista-adopcion/${pet.id}`);
  } else {
    // Si ya está adoptado, confirmamos si lo quieren regresar al catálogo
    if (confirm(`¿Deseas cancelar la adopción de ${pet.name} y volver a ponerlo como Disponible?`)) {
      pet.adopted = false;
      try {
        await fetch('http://localhost:3000/api/pets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(pet) 
        });
      } catch (error) {
        pet.adopted = true; // Si falla, lo regresamos a como estaba
        alert('Error al actualizar estado en el servidor.');
      }
    }
  }
};

const deletePet = async (id) => {
  if (confirm('¿Estás seguro de borrar este peludito?')) {
    try {
      await fetch(`http://localhost:3000/api/pets/${id}`, { method: 'DELETE' });
      pets.value = pets.value.filter(p => p.id !== id);
    } catch (error) {
      alert('Error al borrar.');
    }
  }
};

const activeVisits = computed(() => visits.value.filter(v => v.status === 'Programada' || v.status === 'Cancelada'));
const getUserName = (userId) => {
  const user = users.value.find(u => u.id === userId);
  return user ? user.name : 'Cargando...';
};

// Función para marcar la visita como completada
const completeVisit = async (visit) => {
  if (confirm(`¿Marcar la visita con ${visit.petName} como Completada?`)) {
    try {
      // Le mandamos la petición PUT a Node
      await fetch(`http://localhost:3000/api/visits/${visit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Completada' }) // El nuevo estado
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
  <div class="admin-container">
    <h2>Panel de Administración de Mascotas</h2>

    <div class="admin-grid">
      <div class="card form-card">
        <h3>{{ isEditing ? `Editando a ${form.name}` : 'Registrar Nuevo Peludito' }}</h3>
        
        <form @submit.prevent="savePet">
          <div class="form-scroll-area">
            
            <h4 class="section-divider">Foto del Peludito</h4>
            <div class="input-group">
              <input type="file" @change="onFileSelected" accept="image/*" class="file-input" />
              <div v-if="imagePreview" class="preview-container">
                <img :src="imagePreview" class="img-preview" />
              </div>
            </div>

            <h4 class="section-divider">Datos Básicos</h4>
            <div class="input-row">
              <div class="input-group">
                <label>Nombre</label>
                <input type="text" v-model="form.name" required />
              </div>
              <div class="input-group">
                <label>Especie</label>
                <select v-model="form.species">
                  <option value="Perro">Perro</option>
                  <option value="Gato">Gato</option>
                </select>
              </div>
            </div>

            <div class="input-row">
              <div class="input-group">
                <label>Edad</label>
                <input type="text" v-model="form.age" required />
              </div>
              <div class="input-group">
                <label>Género</label>
                <select v-model="form.gender">
                  <option value="M">Macho</option>
                  <option value="H">Hembra</option>
                </select>
              </div>
              <div class="input-group">
                <label>Calificación</label>
                <input type="number" step="0.1" v-model="form.rating" />
              </div>
            </div>

            <div class="input-group">
              <label>Etiquetas</label>
              <div class="tag-selector">
                <button v-for="tag in availableTags" :key="tag.text" type="button"
                  @click="toggleTag(tag.text)"
                  :class="['interactive-tag-btn', `tag-color-${tag.color}`, { 'is-selected': form.tags.includes(tag.text) }]">
                  {{ tag.text }}
                </button>
              </div>
            </div>

            <h4 class="section-divider">Descripción</h4>
            <div class="input-group">
              <textarea v-model="form.description" rows="2" placeholder="Cachorro mestizo..."></textarea>
            </div>

            <h4 class="section-divider">Historial Médico</h4>
            <div class="input-group">
              <label>Cuidados Básicos / Vacunas (Una por línea)</label>
              <textarea v-model="form.medBasics" rows="2" placeholder="Desparasitado&#10;Vacunas al día"></textarea>
            </div>
            <div class="input-group">
              <label>Enfermedades Previas (Una por línea)</label>
              <textarea v-model="form.medIllnesses" rows="2" placeholder="Infección curada..."></textarea>
            </div>
            <div class="input-group">
              <label>Cuidados Especiales</label>
              <textarea v-model="form.medCare" rows="2" placeholder="Dieta blanda..."></textarea>
            </div>

            <h4 class="section-divider">Comportamiento</h4>
            <div class="input-group">
              <label>Descripción del Comportamiento</label>
              <textarea v-model="form.behDesc" rows="2" placeholder="Muy juguetón con otros perros..."></textarea>
            </div>
            <div class="input-group">
              <label>Gustos (Uno por línea)</label>
              <textarea v-model="form.behLikes" rows="2" placeholder="Dormir al sol&#10;Comer pollito"></textarea>
            </div>
            <button type="submit" class="btn-action btn-adopt">{{ isEditing ? 'Guardar Cambios' : 'Agregar Mascota' }}</button>
            <button v-if="isEditing" type="button" class="btn-action btn-delete" @click="cancelEdit">Cancelar</button>
          </div>
        </form>
      </div>

      <div class="card list-card">
        <h3>Mascotas Registradas ({{ pets.length }})</h3>
        <ul class="pet-list">
          <li v-for="pet in pets" :key="pet.id" class="pet-item">
            <div class="pet-header">
              <div class="mini-thumb" v-if="pet.image">
                <img :src="pet.image" />
              </div>
              <strong>{{ pet.name }}</strong>
              <span :class="['status-badge', pet.adopted ? 'adopted' : 'available']">
                {{ pet.adopted ? 'Adoptado' : 'Disponible' }}
              </span>
            </div>
            
            <div class="pet-actions">
              <button @click="toggleAdoption(pet)" class="action-btn-small">Adoptado/Libre</button>
              <button @click="startEdit(pet)" class="action-btn-small btn-blue">Editar</button>
              <button @click="deletePet(pet.id)" class="action-btn-small btn-red">Borrar</button>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-container { 
  padding: 2rem; 
  max-width: 1200px; 
  width: 100%; 
  margin: 0 auto; 
  color: white; 
  
  /* El truco: Medir exactamente la pantalla y tener scroll interno general */
  height: 100vh; 
  box-sizing: border-box;
  overflow-y: auto; /* Este será tu nuevo scroll "del navegador" */
  display: flex;
  flex-direction: column;
}

/* Para que la barra de scroll principal también se vea oscura y bonita */
.admin-container::-webkit-scrollbar { width: 8px; }
.admin-container::-webkit-scrollbar-thumb { background: #555; border-radius: 10px; }

/* El título POR FIN a salvo */
h2 { 
  text-align: center; 
  color: #42b883; 
  margin-top: 0;
  margin-bottom: 2rem; 
  flex-shrink: 0; 
}

.btn-canceled {
  background-color: rgba(239, 68, 68, 0.15); 
  color: #ef4444; 
  border: 1px solid #ef4444;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  cursor: not-allowed;
  font-weight: bold;
  opacity: 0.8;
}

.admin-grid { 
  display: grid; 
  grid-template-columns: 1fr 1fr; 
  gap: 2rem; 
  margin-bottom: 2rem; 
  flex-shrink: 0; /* Evita que la cuadrícula se apachurre */
}

.card { 
  background: #2a2a2a; 
  padding: 1.5rem; 
  border-radius: 15px; 
  border: 1px solid #333; 
  box-shadow: 0 8px 20px rgba(0,0,0,0.3); 
}

.card h3 { margin-top: 0; margin-bottom: 1rem; color: white; }

/* Scroll del Formulario */
.form-scroll-area { 
  max-height: 400px; /* Altura fija para que no crezca infinito */
  overflow-y: auto; 
  padding-right: 10px; 
}

/* Scroll de Mascotas */
.pet-list { 
  list-style: none; 
  padding: 0; 
  max-height: 400px; /* Altura fija */
  overflow-y: auto; 
  padding-right: 10px; 
}

/* Barritas bonitas para todos los mini-scrolls */
.form-scroll-area::-webkit-scrollbar, .pet-list::-webkit-scrollbar, .table-container::-webkit-scrollbar { width: 6px; }
.form-scroll-area::-webkit-scrollbar-thumb, .pet-list::-webkit-scrollbar-thumb, .table-container::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }

/* Elementos internos del Formulario */
.section-divider { color: #42b883; font-size: 0.8rem; text-transform: uppercase; margin: 1.5rem 0 0.8rem 0; border-bottom: 1px solid #333; padding-bottom: 5px; }
.input-row { display: flex; gap: 1rem; margin-bottom: 1rem; }
.input-group { display: flex; flex-direction: column; flex: 1; margin-bottom: 1rem; }
label { font-size: 0.8rem; color: #aaa; margin-bottom: 5px; }
input, select, textarea { background: #1a1a1a; border: 1px solid #444; color: white; padding: 0.7rem; border-radius: 8px; }
.file-input { border: 1px dashed #42b883; cursor: pointer; }
.img-preview { width: 100px; height: 100px; object-fit: cover; border-radius: 10px; margin-top: 10px; border: 2px solid #42b883; }

/* Etiquetas */
.tag-selector { display: flex; flex-wrap: wrap; gap: 0.5rem; }
.interactive-tag-btn { background: #1a1a1a; border: 1px solid #444; color: #666; padding: 0.4rem 0.8rem; border-radius: 20px; cursor: pointer; font-size: 0.75rem; }
.interactive-tag-btn.is-selected { color: white; border-color: transparent; }
.tag-color-blue.is-selected { background: #3b82f6; }
.tag-color-purple.is-selected { background: #a855f7; }
.tag-color-orange.is-selected { background: #f97316; }
.tag-color-green.is-selected { background: #22c55e; }
.tag-color-red.is-selected { background: #ef4444; }

/* Botones */
.btn-action { width: 100%; padding: 0.8rem; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; margin-top: 10px; }
.btn-adopt { background: #42b883; color: #1a1a1a; }
.btn-delete { background: #444; color: white; }

/* Elementos internos de la lista de mascotas */
.pet-item { background: #1f1f1f; padding: 1rem; border-radius: 10px; margin-bottom: 1rem; border: 1px solid #333; }
.pet-header { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.mini-thumb img { width: 40px; height: 40px; border-radius: 5px; object-fit: cover; }
.status-badge { font-size: 0.7rem; padding: 2px 8px; border-radius: 5px; font-weight: bold; }
.available { background: rgba(34, 197, 94, 0.2); color: #4ade80; }
.adopted { background: rgba(239, 68, 68, 0.2); color: #f87171; }
.pet-actions { display: grid; grid-template-columns: 1fr 1fr 50px; gap: 5px; }
.action-btn-small { border: none; padding: 5px; border-radius: 5px; cursor: pointer; font-size: 0.75rem; background: #333; color: white; }
.btn-blue { background: #3b82f6; }
.btn-red { background: #ef4444; }


.table-container { 
  max-height: 350px; /* ¡AQUÍ ESTÁ EL SCROLL DE LAS VISITAS! */
  overflow-y: auto; 
  padding-right: 10px;
}

.agenda-table { width: 100%; border-collapse: collapse; }
.agenda-table th { text-align: left; color: #42b883; padding: 10px; border-bottom: 2px solid #333; position: sticky; top: 0; background-color: #2a2a2a; z-index: 1;}
.agenda-table td { padding: 10px; border-bottom: 1px solid #333; font-size: 0.85rem; }

.btn-complete {
  background-color: rgba(34, 197, 94, 0.15); 
  color: #4ade80; 
  border: 1px solid #4ade80;
  padding: 0.4rem 0.8rem;
  border-radius: 6px;
  cursor: pointer;
  font-weight: bold;
  transition: all 0.2s ease;
}
.btn-complete:hover {
  background-color: #4ade80;
  color: #1a1a1a; 
  transform: scale(1.05);
}
</style>