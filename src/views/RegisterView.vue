<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { users } from '../store.js'; 

const router = useRouter();
const name = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');

const handleRegister = async () => {
  // Validación 1: Contraseñas iguales
  if (password.value !== confirmPassword.value) {
    alert('Las contraseñas no coinciden');
    return;
  }

  // Validación 2: Que el correo no exista ya
  const userExists = users.value.find(u => u.email === email.value);
  if (userExists) {
    alert('Ese correo ya está registrado. Intenta iniciar sesión.');
    return;
  }

  // Preparamos el usuario
  const newUser = {
    id: Date.now(),
    name: name.value,
    email: email.value,
    password: password.value, // Node.js la va a encriptar
    role: 'Adoptante'
  };

  try {
    // Mandamos al servidor
    const response = await fetch('http://localhost:3000/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser)
    });

    if (response.ok) {
      users.value.push(newUser);
      alert(`¡Cuenta creada para ${name.value}! Ahora inicia sesión.`);
      router.push('/login'); 
    } else {
      alert('Hubo un error en el servidor al intentar registrarte.');
    }
  } catch (error) {
    console.error("Error en el registro:", error);
    alert('No se pudo conectar con el servidor. ¿Está encendido tu backend?');
  }
};
</script>

<template>
  <div class="auth-container">
    <div class="auth-box">
      <h2>Crear Cuenta</h2>
      <form @submit.prevent="handleRegister">
        <div class="input-group">
          <label>Nombre</label>
          <input type="text" v-model="name" required />
        </div>
        <div class="input-group">
          <label>Correo electrónico</label>
          <input type="email" v-model="email" required />
        </div>
        <div class="input-group">
          <label>Contraseña</label>
          <input type="password" v-model="password" required />
        </div>
        <div class="input-group">
          <label>Confirmar Contraseña</label>
          <input type="password" v-model="confirmPassword" required />
        </div>
        <button type="submit" class="btn-submit">Registrarse</button>
        <p class="toggle-text">
          ¿Ya tienes cuenta? 
          <router-link to="/login" class="toggle-link">Inicia sesión</router-link>
        </p>
      </form>
    </div>
  </div>
</template>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 80vh;
}

.auth-box {
  background-color: #2a2a2a;
  padding: 2.5rem;
  border-radius: 15px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
  border: 1px solid #333;
}

h2 {
  color: #42b883;
  text-align: center;
  margin-bottom: 1.5rem;
}

.input-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 1.2rem;
}

label {
  color: #aaa;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

input {
  background-color: #1a1a1a;
  border: 1px solid #444;
  color: white;
  padding: 0.8rem;
  border-radius: 8px;
  transition: border-color 0.3s;
}

input:focus {
  outline: none;
  border-color: #6366f1;
}

.btn-submit {
  width: 100%;
  background-color: #6366f1;
  color: white;
  border: none;
  padding: 1rem;
  border-radius: 8px;
  font-weight: bold;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
  transition: background-color 0.3s;
}

.btn-submit:hover {
  background-color: #4f46e5;
}

.toggle-text {
  text-align: center;
  margin-top: 1.5rem;
  color: #888;
  font-size: 0.9rem;
}

.toggle-link {
  color: #42b883;
  text-decoration: none;
  font-weight: bold;
}

.toggle-link:hover {
  text-decoration: underline;
}
</style>