<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
// 👇 IMPORTANTE: Asegúrate de importar "pets" para tener la lista de perritos
import { currentUser, cart, pets } from '../store.js';

const router = useRouter();

// Medida de seguridad
if (cart.value.length === 0) {
  router.push('/tienda');
}

// Variables originales
const shippingAddress = ref(currentUser.value?.address || '');
const cardNumber = ref('');
const expiry = ref('');
const cvv = ref('');


const isSponsoring = ref(false); // ¿Está activado el modo donación?
const selectedPetId = ref('');   // ¿Qué perrito escogió?
const availablePets = computed(() => {
  return pets.value.filter(pet => pet.adopted === false);
});

const cartTotal = computed(() => {
  return cart.value.reduce((total, item) => total + (item.price * item.quantity), 0);
});

const processPayment = async () => {
  let finalAddress = shippingAddress.value;

  // 1. LÓGICA DE APADRINAMIENTO
  if (isSponsoring.value) {
    if (!selectedPetId.value) {
      alert('🐾 ¡Por favor, selecciona a un peludito para hacerle la donación!');
      return;
    }
    // Buscamos el nombre del perrito que eligió
    const petName = pets.value.find(p => p.id === selectedPetId.value)?.name || 'un peludito';
    // Sobreescribimos la dirección normal por el texto de donación
    finalAddress = `🎁 Centro Umizumi - Donación para: ${petName}`;
  } else {
    // Si no está apadrinando, verificamos que sí haya puesto su dirección
    if (!finalAddress) {
      alert('📍 Por favor, ingresa tu dirección de entrega.');
      return;
    }
  }

  // 2. Armamos el recibo
  const orderData = {
    id: Date.now(),
    userId: currentUser.value.id,
    userName: currentUser.value.name,
    address: finalAddress, // Usamos la dirección mágica
    items: cart.value,
    total: cartTotal.value,
    date: new Date().toISOString(),
    status: 'Pendiente'
  };

  try {
    const response = await fetch('http://localhost:3000/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderData)
    });

    if (response.ok) {
      if (isSponsoring.value) {
        alert('💖 ¡Muchísimas gracias! Tu donación ha sido registrada. A nombre del centro de adopción, ¡te lo agradecemos de corazón!');
      } else {
        alert('¡Pago exitoso! 🐶 Tu pedido está siendo preparado para enviarse.');
      }
      cart.value = []; 
      router.push('/tienda'); 
    } else {
      alert('Hubo un problema procesando tu pago.');
    }
  } catch (error) {
    console.error(error);
    alert('Error de conexión con el servidor.');
  }
};
</script>

<template>
  <div class="checkout-container">
    <h2>Finalizar Compra 💳</h2>
    
    <div class="checkout-grid">
      <div class="checkout-form">
        <form @submit.prevent="processPayment">
          
          <h3 class="section-title">📍 Datos de Envío</h3>

          <!-- 👇 CAJA MAGICA DE APADRINAMIENTO 👇 -->
          <div class="sponsor-box">
            <label class="toggle-switch">
              <input type="checkbox" v-model="isSponsoring">
              <span class="slider"></span>
            </label>
            <div class="sponsor-text">
              <strong>Quiero apadrinar a un peludito 💖</strong>
              <p>Donar mi carrito directamente al centro de adopciones.</p>
            </div>
          </div>

          <!-- Si NO está apadrinando, pedimos su dirección normal -->
          <div v-if="!isSponsoring" class="input-group fade-in">
            <label>Dirección de entrega</label>
            <input type="text" v-model="shippingAddress" placeholder="Ej. Calle Benito Juárez #123" />
          </div>

          <!-- Si SÍ está apadrinando, mostramos la lista de perritos DISPONIBLES -->
<div v-else class="input-group sponsor-group fade-in">
  <label>¿A quién le enviaremos este regalo? 🎁</label>
  <select v-model="selectedPetId" class="pet-select" required>
    <option value="" disabled>Selecciona un peludito...</option>
    
    <!-- 👇 AQUÍ CAMBIAMOS "pets" por "availablePets" 👇 -->
    <option v-for="pet in availablePets" :key="pet.id" :value="pet.id">
      {{ pet.species === 'Perro' ? '🐶' : '🐱' }} {{ pet.name }}
    </option>
    
  </select>
</div>

          <h3 class="section-title">💳 Método de Pago (Simulado)</h3>
          <div class="input-group">
            <label>Número de Tarjeta</label>
            <input type="text" v-model="cardNumber" placeholder="0000 0000 0000 0000" maxlength="16" required />
          </div>
          
          <div class="input-row">
            <div class="input-group">
              <label>Vencimiento</label>
              <input type="text" v-model="expiry" placeholder="MM/AA" maxlength="5" required />
            </div>
            <div class="input-group">
              <label>CVV</label>
              <input type="password" v-model="cvv" placeholder="123" maxlength="3" required />
            </div>
          </div>

          <button type="submit" class="btn-pay">
            {{ isSponsoring ? '❤️ Donar' : 'Pagar' }} ${{ cartTotal.toFixed(2) }}
          </button>
        </form>
      </div>

      <div class="checkout-summary">
        <h3 class="section-title">📦 Resumen de tu pedido</h3>
        
        <div class="summary-items">
          <div v-for="item in cart" :key="item.id" class="summary-item">
            <span class="qty">{{ item.quantity }}x</span>
            <span class="name">{{ item.name }}</span>
            <span class="price">${{ (item.price * item.quantity).toFixed(2) }}</span>
          </div>
        </div>
        
        <div class="summary-total">
          <span>Total a pagar:</span>
          <span class="total-price">${{ cartTotal.toFixed(2) }}</span>
        </div>
        
        <button class="btn-cancel" @click="router.push('/tienda')">Regresar a la tienda</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.checkout-container { max-width: 1000px; margin: 0 auto; padding: 2rem; color: white; }
h2 { color: #42b883; text-align: center; margin-bottom: 2rem; font-size: 2rem; }

.checkout-grid { display: grid; grid-template-columns: 3fr 2fr; gap: 2rem; align-items: start; }

.checkout-form { background: #2a2a2a; padding: 2rem; border-radius: 12px; border: 1px solid #444; box-shadow: 0 10px 20px rgba(0,0,0,0.3); }
.checkout-summary { background: #1a1a1a; padding: 2rem; border-radius: 12px; border: 1px solid #444; position: sticky; top: 20px; }

.section-title { color: #6366f1; font-size: 1.2rem; margin-bottom: 1.5rem; border-bottom: 1px solid #333; padding-bottom: 0.5rem; margin-top: 1rem;}

.input-row { display: flex; gap: 1rem; }
.input-group { display: flex; flex-direction: column; margin-bottom: 1.2rem; flex: 1; }
label { color: #bbb; font-size: 0.85rem; margin-bottom: 0.5rem; font-weight: bold; }
input { background-color: #1a1a1a; border: 1px solid #444; color: white; padding: 0.8rem; border-radius: 8px; font-size: 1rem; transition: border-color 0.3s; }
input:focus { outline: none; border-color: #6366f1; }

.btn-pay { width: 100%; background: #2ecc71; color: #1a1a1a; border: none; padding: 1.2rem; border-radius: 8px; font-weight: bold; font-size: 1.2rem; cursor: pointer; margin-top: 1rem; transition: background 0.3s; }
.btn-pay:hover { background: #27ae60; }

.btn-cancel { width: 100%; background: transparent; color: #aaa; border: 1px solid #555; padding: 0.8rem; border-radius: 8px; font-weight: bold; cursor: pointer; margin-top: 1rem; transition: all 0.3s; }
.btn-cancel:hover { background: #444; color: white; }

/* Estilos del resumen */
.summary-items { margin-bottom: 1.5rem; }
.summary-item { display: flex; align-items: center; justify-content: space-between; padding: 0.8rem 0; border-bottom: 1px dashed #333; }
.qty { color: #42b883; font-weight: bold; margin-right: 0.5rem; }
.name { flex: 1; color: #ddd; }
.price { font-weight: bold; }
.summary-total { display: flex; justify-content: space-between; font-size: 1.3rem; font-weight: bold; color: #42b883; padding-top: 1rem; border-top: 2px solid #333; }

/* 👇 ESTILOS NUEVOS PARA EL APADRINAMIENTO 👇 */
.sponsor-box {
  display: flex;
  align-items: center;
  gap: 1rem;
  background: rgba(233, 30, 99, 0.1);
  border: 1px solid rgba(233, 30, 99, 0.3);
  padding: 1rem;
  border-radius: 10px;
  margin-bottom: 1.5rem;
}

.sponsor-text strong { color: #e91e63; font-size: 1rem; display: block; }
.sponsor-text p { color: #aaa; font-size: 0.85rem; margin: 0; }

/* El Switch (Botón de encendido) */
.toggle-switch { position: relative; display: inline-block; width: 50px; height: 26px; }
.toggle-switch input { opacity: 0; width: 0; height: 0; }
.slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #444; transition: .4s; border-radius: 34px; }
.slider:before { position: absolute; content: ""; height: 18px; width: 18px; left: 4px; bottom: 4px; background-color: white; transition: .4s; border-radius: 50%; }
input:checked + .slider { background-color: #e91e63; }
input:checked + .slider:before { transform: translateX(24px); }

/* Select de perritos */
.pet-select { 
  background-color: #1a1a1a; 
  border: 1px solid #e91e63; 
  color: white; 
  padding: 0.8rem; 
  border-radius: 8px; 
  font-size: 1rem; 
  cursor: pointer;
}
.pet-select:focus { outline: none; box-shadow: 0 0 5px rgba(233, 30, 99, 0.5); }

/* Animación de aparecer */
.fade-in { animation: fadeIn 0.4s ease-in-out; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(-5px); } to { opacity: 1; transform: translateY(0); } }
</style>