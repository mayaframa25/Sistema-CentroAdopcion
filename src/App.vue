<script setup>
// Importamos nuestro nuevo panel lateral
import Sidebar from './components/Sidebar.vue';
</script>

<template>
  <div class="app-layout">
    <Sidebar />
    
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<style>
/* Estilos globales para que el Sidebar y el Contenido vivan juntos */
.app-layout {
  display: flex; /* Esto pone al Sidebar a la izquierda y al resto a la derecha */
  min-height: 100vh;
  background-color: #1a1a1a;
}

.main-content {
  flex: 1; /* Esto hace que el panel de Admin o Catálogo use todo el espacio restante */
  overflow-y: auto;
  display: flex;
  justify-content: center; /* Centra el AdminView */
}
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: #1a1a1a;
  color: white;
  font-family: sans-serif;
}

.app-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: row; /* LA MAGIA: Esto pone las cosas de izquierda a derecha */
}

.main-content {
  flex: 1; /* Toma todo el ancho que sobra después de los 260px del sidebar */
  display: flex;
  flex-direction: column;
  padding: 2rem; /* Le damos un poco de respiro al contenido */
  height: 100vh;
  overflow-y: auto; /* Si el contenido es muy largo, solo esta parte hace scroll */
}

/* (El resto de tus estilos globales para el login déjalos aquí tal cual los tenías) */
.auth-box {
  background-color: #2a2a2a;
  padding: 2rem 3rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
  width: 100%;
  max-width: 350px;
  margin: auto; 
}
.auth-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #1a1a1a;
  color: white;
  font-family: sans-serif;
}

.auth-box {
  background-color: #2a2a2a;
  padding: 2rem 3rem;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.5);
  width: 100%;
  max-width: 350px;
}

h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #42b883;
}

.input-group {
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
}

label {
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

input {
  padding: 0.8rem;
  border: 1px solid #444;
  border-radius: 6px;
  background-color: #333;
  color: white;
  font-size: 1rem;
}

input:focus {
  outline: none;
  border-color: #42b883;
}

button {
  width: 100%;
  padding: 0.8rem;
  margin-top: 1rem;
  background-color: #42b883;
  color: #1a1a1a;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: bold;
  cursor: pointer;
}

.toggle-text {
  text-align: center;
  margin-top: 1.5rem;
  font-size: 0.9rem;
  color: #aaa;
}

.toggle-link {
  color: #42b883;
  cursor: pointer;
  font-weight: bold;
  text-decoration: none;
}
</style>