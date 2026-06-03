<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
// Solo necesitamos currentUser para guardar quién entró
import { currentUser } from '../store.js'; 

const router = useRouter();
const email = ref('');
const password = ref('');

const handleLogin = async () => {
  try {
    // 1. 🚀 ¡LE MANDAMOS EL PAQUETE AL SERVIDOR NODE.JS!
    const response = await fetch('http://localhost:3000/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value, password: password.value })
    });

    // 2. Node.js usa bcrypt y nos dice si pasó o no
    if (response.ok) {
      const data = await response.json(); // Sacamos los datos que nos mandó Node

      // 3. Guardamos al usuario como el activo
      currentUser.value = data.user;
      alert(`¡Bienvenid@, ${data.user.name}!`);

      // 4. Redirigimos según su poder
      if (data.user.role === 'Jefe') {
        router.push('/jefe');
      } else if (data.user.role === 'Administrador') {
        router.push('/admin');
      } else {
        router.push('/catalogo'); 
      }
    } else {
      // Si Node.js dijo que no (Error 401)
      alert('Correo o contraseña incorrectos. Inténtalo de nuevo.');
    }
  } catch (error) {
    console.error("Error al iniciar sesión:", error);
    alert('No se pudo conectar con el servidor. ¿Está encendido tu backend?');
  }
};
</script>

<template>
  <div class="auth-box">
    <h2>Iniciar Sesión</h2>
    <form @submit.prevent="handleLogin">
      <div class="input-group">
        <label>Correo electrónico</label>
        <input type="email" v-model="email" required />
      </div>
      <div class="input-group">
        <label>Contraseña</label>
        <input type="password" v-model="password" required />
      </div>
      <button type="submit">Entrar</button>
      <p class="toggle-text">
        ¿No tienes cuenta? 
        <router-link to="/registro" class="toggle-link">Regístrate aquí</router-link>
      </p>
    </form>
  </div>
</template>