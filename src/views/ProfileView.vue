<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { currentUser } from '../store.js'; 

const router = useRouter();
const isEditing = ref(false);

// Variables para los datos de texto
const name = ref('');
const email = ref('');
const location = ref('');
const address = ref('');
const birthdate = ref('');
const gender = ref('Masculino');
const phoneNumber = ref('');
const newPassword = ref('');
const confirmPassword = ref('');

// Variables para las imágenes
const selectedAvatar = ref(null);
const avatarPreview = ref(null);
const selectedBanner = ref(null);
const bannerPreview = ref(null);

onMounted(() => {
  if (currentUser.value) {
    name.value = currentUser.value.name || '';
    email.value = currentUser.value.email || '';
    location.value = currentUser.value.location || '';
    address.value = currentUser.value.address || '';
    birthdate.value = currentUser.value.birthdate || '';
    gender.value = currentUser.value.gender || 'Masculino';
    phoneNumber.value = currentUser.value.phoneNumber || '';
    
    // Cargamos las imágenes si ya tiene guardadas, sino dejamos null
    avatarPreview.value = currentUser.value.avatar || null;
    bannerPreview.value = currentUser.value.banner || null;
  }
});

const startEdit = () => { isEditing.value = true; };

const cancelEdit = () => {
  isEditing.value = false;
  newPassword.value = '';
  confirmPassword.value = '';
  selectedAvatar.value = null;
  selectedBanner.value = null;
  // Regresamos la vista previa a lo que está en la base de datos
  avatarPreview.value = currentUser.value.avatar || null;
  bannerPreview.value = currentUser.value.banner || null;
};

// Funciones para previsualizar las fotos antes de subirlas
const onAvatarSelected = (event) => {
  const file = event.target.files[0];
  if (file) {
    selectedAvatar.value = file;
    avatarPreview.value = URL.createObjectURL(file);
  }
};

const onBannerSelected = (event) => {
  const file = event.target.files[0];
  if (file) {
    selectedBanner.value = file;
    bannerPreview.value = URL.createObjectURL(file);
  }
};

const updateProfile = async () => {
  if (newPassword.value && newPassword.value !== confirmPassword.value) {
    alert('Las contraseñas nuevas no coinciden.');
    return;
  }

  // URLs por defecto (las que ya tenía el usuario)
  let finalAvatarUrl = currentUser.value.avatar || '';
  let finalBannerUrl = currentUser.value.banner || '';

  try {
    // 1. Subir la foto de Avatar si seleccionó una nueva
    if (selectedAvatar.value) {
      const fd = new FormData();
      fd.append('image', selectedAvatar.value);
      const res = await fetch('http://localhost:3000/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      finalAvatarUrl = data.imageUrl;
    }

    // 2. Subir la foto de Portada (Banner) si seleccionó una nueva
    if (selectedBanner.value) {
      const fd = new FormData();
      fd.append('image', selectedBanner.value);
      const res = await fetch('http://localhost:3000/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      finalBannerUrl = data.imageUrl;
    }

    // 3. Preparar todos los datos para mandarlos a Node
    const updatedData = {
      name: name.value,
      email: email.value,
      location: location.value,
      address: address.value,
      birthdate: birthdate.value,
      gender: gender.value,
      phoneNumber: phoneNumber.value,
      avatar: finalAvatarUrl,
      banner: finalBannerUrl,
      password: newPassword.value
    };

    // 4. Actualizar en el servidor
    const response = await fetch(`http://localhost:3000/api/users/${currentUser.value.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    });

    if (response.ok) {
      const data = await response.json();
      
      // Actualizamos los datos locales en el navegador
      currentUser.value = { ...currentUser.value, ...data.user };
      
      newPassword.value = '';
      confirmPassword.value = '';
      isEditing.value = false;
      alert('¡Tu perfil y fotos se han actualizado correctamente! ✨');
    } else {
      alert('Hubo un problema al actualizar tu perfil.');
    }
  } catch (error) {
    console.error(error);
    alert('Error de conexión con el servidor.');
  }
};
</script>

<template>
  <div class="profile-container">
    <div class="header">
      <h2>⚙️ Mi Perfil</h2>
      <p>Actualiza tu información personal o cambia tu contraseña.</p>
    </div>

    <div class="profile-hero-section">
      <div class="banner-area">
        <img v-if="bannerPreview" :src="bannerPreview" class="banner-img" />
        
        <label v-if="isEditing" class="photo-upload-btn banner-upload">
          📷 Cambiar Portada
          <input type="file" @change="onBannerSelected" accept="image/*" hidden />
        </label>
      </div>

      <div class="avatar-row">
        <div class="avatar-circle">
          <img v-if="avatarPreview" :src="avatarPreview" class="avatar-img" />
          <span v-else>👤</span>
          
          <label v-if="isEditing" class="photo-upload-btn avatar-upload">
            📷
            <input type="file" @change="onAvatarSelected" accept="image/*" hidden />
          </label>
        </div>

        <div class="user-info-block">
          <h3>{{ currentUser?.name }}</h3>
          <p>{{ currentUser?.role }}</p>
        </div>
        <div class="action-buttons-group">
          <button v-if="!isEditing" @click="startEdit" class="btn-primary">Editar perfil</button>
        </div>
      </div>
    </div>

    <div class="profile-card">
      <h4 class="section-divider">Datos Personales</h4>
      <p v-if="isEditing" class="hint">Modifica los campos que necesites.</p>
      
      <div v-if="!isEditing" class="view-state">
        <div class="personal-data-item"><span class="icon">📍</span> <span class="label">Ubicación:</span> <strong>{{ currentUser?.location || 'No registrado' }}</strong></div>
        <div class="personal-data-item"><span class="icon">🏠</span> <span class="label">Dirección:</span> <strong>{{ currentUser?.address || 'No registrado' }}</strong></div>
        <div class="personal-data-item"><span class="icon">📅</span> <span class="label">Nacimiento:</span> <strong>{{ currentUser?.birthdate || 'No registrado' }}</strong></div>
        <div class="personal-data-item"><span class="icon">⚧️</span> <span class="label">Género:</span> <strong>{{ currentUser?.gender || 'No registrado' }}</strong></div>
        <div class="personal-data-item"><span class="icon">📞</span> <span class="label">Teléfono:</span> <strong>{{ currentUser?.phoneNumber || 'No registrado' }}</strong></div>
        <div class="personal-data-item"><span class="icon">✉️</span> <span class="label">Correo:</span> <strong>{{ currentUser?.email }}</strong></div>
      </div>

      <form v-else @submit.prevent="updateProfile" class="edit-state">
        
        <div class="input-row">
          <div class="input-group">
            <label>Nombre de usuario</label>
            <input type="text" v-model="name" required />
          </div>
          <div class="input-group">
            <label>Correo Electrónico</label>
            <input type="email" v-model="email" required />
          </div>
        </div>

        <div class="input-row">
          <div class="input-group">
            <label>Ubicación (Ciudad, Estado)</label>
            <input type="text" v-model="location" placeholder="Ej. Aguascalientes, Ags." />
          </div>
          <div class="input-group">
            <label>Dirección</label>
            <input type="text" v-model="address" placeholder="Calle y número" />
          </div>
        </div>

        <div class="input-row">
          <div class="input-group">
            <label>Fecha de Nacimiento</label>
            <input type="date" v-model="birthdate" />
          </div>
          <div class="input-group">
            <label>Género</label>
            <select v-model="gender">
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
              <option value="Prefiero no decir">Prefiero no decir</option>
            </select>
          </div>
        </div>

        <div class="input-group">
          <label>Número de Teléfono</label>
          <input type="tel" v-model="phoneNumber" placeholder="449-123-4567" />
        </div>

        <h4 class="section-divider">Seguridad (Opcional)</h4>
        <p class="hint">Deja estos campos en blanco si no deseas cambiar tu contraseña.</p>
        <div class="input-row">
          <div class="input-group">
            <label>Nueva Contraseña</label>
            <input type="password" v-model="newPassword" placeholder="Escribe una nueva contraseña..." />
          </div>
          <div class="input-group">
            <label>Confirmar Nueva Contraseña</label>
            <input type="password" v-model="confirmPassword" placeholder="Repite la contraseña..." />
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-save">Guardar Cambios</button>
          <button type="button" @click="cancelEdit" class="btn-cancel">Cancelar</button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.profile-container { 
  max-width: 800px; 
  margin: 0 auto; 
  width: 100%; 
  padding: 2rem; 
  color: white; 
  
  
  height: 100vh; 
  box-sizing: border-box;
  overflow-y: auto; 
  padding-bottom: 4rem; 
}


.profile-container::-webkit-scrollbar { width: 8px; }
.profile-container::-webkit-scrollbar-thumb { background: #555; border-radius: 10px; }
.profile-container::-webkit-scrollbar-track { background: #1a1a1a; }
.header { border-bottom: 1px solid #444; padding-bottom: 1.5rem; margin-bottom: 2rem; text-align: center; }
.profile-container { max-width: 800px; margin: 0 auto; width: 100%; padding: 2rem; color: white; }
.header { border-bottom: 1px solid #444; padding-bottom: 1.5rem; margin-bottom: 2rem; text-align: center; }
.header h2 { color: #6366f1; font-size: 2rem; margin-bottom: 0.5rem; }
.header p { color: #aaa; }

/* SECCIÓN DE FOTOS */
.profile-hero-section { position: relative; margin-bottom: 2rem; border-radius: 15px; overflow: hidden; background-color: #2a2a2a; border: 1px solid #333;}
.banner-area { width: 100%; height: 200px; background-color: #1a1a1a; position: relative; }
.banner-img { width: 100%; height: 100%; object-fit: cover; }

.avatar-row { display: flex; align-items: flex-end; gap: 2rem; padding: 0 2rem 1.5rem 2rem; margin-top: -60px; position: relative; z-index: 10; }
.avatar-circle { width: 120px; height: 120px; background-color: #2a2a2a; border-radius: 50%; border: 5px solid #2a2a2a; display: flex; justify-content: center; align-items: center; position: relative; overflow: hidden;}
.avatar-circle span { font-size: 4rem; }
.avatar-img { width: 100%; height: 100%; object-fit: cover; }

.user-info-block { flex: 1; margin-bottom: 10px;}
.user-info-block h3 { margin: 0; font-size: 1.5rem; text-shadow: 1px 1px 3px rgba(0,0,0,0.8); }
.user-info-block p { margin: 0; color: #42b883; font-weight: bold; font-size: 0.9rem; text-transform: uppercase; }

/* BOTONES DE CÁMARA (Para subir fotos) */
.photo-upload-btn { position: absolute; background: rgba(0, 0, 0, 0.7); color: white; font-size: 0.8rem; font-weight: bold; cursor: pointer; display: flex; justify-content: center; align-items: center; transition: all 0.2s; }
.photo-upload-btn:hover { background: rgba(99, 102, 241, 0.9); }
.banner-upload { top: 10px; right: 10px; padding: 0.5rem 1rem; border-radius: 8px; }
.avatar-upload { bottom: 0; left: 0; width: 100%; height: 35%; padding-bottom: 5px; }

/* TARJETA DE DATOS */
.profile-card { background-color: #2a2a2a; border-radius: 15px; padding: 2.5rem; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
.section-divider { color: #42b883; margin: 1.5rem 0 1rem 0; font-size: 0.9rem; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #333; padding-bottom: 5px; }
.hint { color: #888; font-size: 0.8rem; margin-bottom: 1rem; font-style: italic; }

.personal-data-item { margin-bottom: 1.2rem; font-size: 0.95rem; }
.personal-data-item .icon { margin-right: 0.8rem; }
.personal-data-item .label { color: #aaa; font-weight: 500; margin-right: 0.5rem;}
.personal-data-item strong { color: white; }

/* FORMULARIO DE EDICIÓN */
.input-row { display: flex; gap: 1rem; }
.input-group { display: flex; flex-direction: column; margin-bottom: 1.2rem; flex: 1; }
label { color: #bbb; font-size: 0.85rem; margin-bottom: 0.5rem; font-weight: bold; }
input, select { background-color: #1a1a1a; border: 1px solid #444; color: white; padding: 0.8rem; border-radius: 8px; transition: border-color 0.3s; width: 100%; box-sizing: border-box;}
input:focus, select:focus { outline: none; border-color: #6366f1; }

.form-actions { display: flex; gap: 1rem; margin-top: 2rem; }
.btn-save { flex: 2; background-color: #6366f1; color: white; border: none; padding: 1rem; border-radius: 8px; font-weight: bold; cursor: pointer; transition: background-color 0.3s; }
.btn-save:hover { background-color: #4f46e5; }
.btn-cancel { flex: 1; background-color: #444; color: white; border: none; padding: 1rem; border-radius: 8px; font-weight: bold; cursor: pointer; transition: background-color 0.3s; }
.btn-cancel:hover { background-color: #333; }
.btn-primary { background-color: #6366f1; color: white; border: none; padding: 0.7rem 1.5rem; border-radius: 8px; font-weight: bold; font-size: 0.9rem; cursor: pointer; transition: background-color 0.3s;}
.btn-primary:hover { background-color: #4f46e5; }
</style>