import { ref, watch } from 'vue';


export const users = ref([]);
export const cart = ref([]);

export const cargarUsuarios = async () => {
  try {
    const respuesta = await fetch('http://localhost:3000/api/users');
    users.value = await respuesta.json();
  } catch (error) {
    console.error("Error cargando usuarios:", error);
  }
};

// La llamamos de una vez
cargarUsuarios();
// 4. LA MAGIA: Le decimos a Vue que "vigile" (watch) el arreglo de usuarios.
// Si agregas, editas o eliminas un usuario, esta función se dispara sola y guarda los cambios al instante.
watch(users, (nuevosUsuarios) => {
  localStorage.setItem('adopcion_users', JSON.stringify(nuevosUsuarios));
}, { deep: true }); // deep: true le dice que vigile también los cambios dentro de cada objeto (como editar un nombre)

// Variable para saber quién está conectado en este momento
// Intentamos buscar si ya había alguien logueado en el navegador
// En src/store.js
const userGuardado = localStorage.getItem('adopcion_user');

export const currentUser = ref(
  userGuardado ? JSON.parse(userGuardado) : null
);

// Y asegúrate de tener el watch para que no se borre al recargar
watch(currentUser, (nuevoUsuario) => {
  if (nuevoUsuario) {
    localStorage.setItem('adopcion_user', JSON.stringify(nuevoUsuario));
  } else {
    localStorage.removeItem('adopcion_user');
  }
}, { deep: true });


// ==========================================
// SECCIÓN DE MASCOTAS (Conectada al Backend Real)
// ==========================================

// 1. Empezamos con la lista vacía (Vue reaccionará cuando lleguen los datos)
export const pets = ref([]); 

// 2. Creamos el "puente" para ir a buscar los datos a tu servidor Node.js
export const cargarMascotas = async () => {
  try {
    // Usamos 'fetch' para tocarle la puerta a tu servidor en el puerto 3000
    const respuesta = await fetch('http://localhost:3000/api/pets');
    const mascotasDelBackend = await respuesta.json();
    
    // Inyectamos los datos reales a nuestra variable de Vue
    pets.value = mascotasDelBackend;
  } catch (error) {
    console.error("¡Ups! El backend parece estar apagado:", error);
  }
};

// 3. Ejecutamos la función inmediatamente para que carguen al abrir la página
cargarMascotas();


// ==========================================
// SECCIÓN DE VISITAS / AGENDAS
// ==========================================
// En src/store.js
export const visits = ref([]);

export const cargarVisitas = async () => {
  try {
    const respuesta = await fetch('http://localhost:3000/api/visits');
    visits.value = await respuesta.json();
  } catch (error) {
    console.error("Error cargando visitas:", error);
  }
};

// Cárgalas al iniciar
cargarVisitas();