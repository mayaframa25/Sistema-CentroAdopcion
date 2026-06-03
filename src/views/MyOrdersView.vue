<script setup>
import { ref, onMounted } from 'vue';
import { currentUser } from '../store.js';

const myOrders = ref([]);

onMounted(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/orders');
    const allOrders = await res.json();
    
    // Filtramos para que solo vea SUS propias compras, ordenadas de la más nueva a la más vieja
    myOrders.value = allOrders
      .filter(order => order.userId === currentUser.value.id)
      .reverse(); 
      
  } catch (error) {
    console.error("Error al cargar el historial:", error);
  }
});

// Función para poner la fecha bonita (Día/Mes/Año)
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('es-MX', options);
};
</script>

<template>
  <div class="orders-container">
    <div class="header">
      <h2>📦 Mi Historial de Compras</h2>
      <p>Revisa tus recibos y el estado de tus pedidos.</p>
    </div>

    <div v-if="myOrders.length === 0" class="empty-state">
      <span class="empty-icon">🛍️</span>
      <h3>Aún no has realizado ninguna compra.</h3>
      <p>¡Visita la tienda para consentir a tu nuevo mejor amigo!</p>
      <router-link to="/tienda" class="btn-store">Ir a la tienda</router-link>
    </div>

    <div v-else class="orders-list">
      <div v-for="order in myOrders" :key="order.id" class="order-card">
        
        <div class="order-header">
          <div class="order-info">
            <span class="order-date">📅 {{ formatDate(order.date) }}</span>
            <span class="order-id">Folio: #{{ order.id }}</span>
          </div>
          <div class="order-status">
            <!-- 👇 MAGIA APLICADA: La clase cambia según la palabra (pendiente o enviado) 👇 -->
            <span :class="['status-badge', order.status.toLowerCase()]">{{ order.status }}</span>
          </div>
        </div>

        <div class="order-items">
          <div v-for="(item, index) in order.items" :key="index" class="item-row">
            <div class="item-details">
              <span class="item-qty">{{ item.quantity }}x</span>
              <span class="item-name">{{ item.name }}</span>
            </div>
            <span class="item-price">${{ (item.price * item.quantity).toFixed(2) }}</span>
          </div>
        </div>

        <div class="order-footer">
          <div class="delivery-address">
            <strong>📍 Entregar en:</strong> {{ order.address }}
          </div>
          <div class="order-total">
            Total pagado: <span>${{ order.total.toFixed(2) }}</span>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
/* 1. LAYOUT PRINCIPAL */
.orders-container { 
  max-width: 900px; 
  margin: 0 auto; 
  padding: 2rem; 
  color: white; 
  
  /* Fijamos la altura a la pantalla */
  height: 100vh;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

/* 2. ENCABEZADO (No se encoge) */
.header { 
  margin-bottom: 2rem; 
  border-bottom: 1px solid #444; 
  padding-bottom: 1rem; 
  flex-shrink: 0; 
}
.header h2 { color: #42b883; font-size: 2rem; margin-bottom: 0.5rem; }
.header p { color: #aaa; }

/* Estado vacío */
.empty-state { background: #2a2a2a; border-radius: 12px; padding: 4rem 2rem; text-align: center; border: 1px dashed #555; }
.empty-icon { font-size: 4rem; display: block; margin-bottom: 1rem; }
.empty-state h3 { margin-bottom: 0.5rem; }
.empty-state p { color: #aaa; margin-bottom: 2rem; }
.btn-store { background: #6366f1; color: white; text-decoration: none; padding: 0.8rem 1.5rem; border-radius: 8px; font-weight: bold; transition: background 0.3s; }
.btn-store:hover { background: #4f46e5; }

/* 👇 3. SCROLL DE LA LISTA DE PEDIDOS 👇 */
.orders-list { 
  display: flex; 
  flex-direction: column; 
  gap: 1.5rem; 
  
  /* Toma el espacio restante y activa el scroll */
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-right: 10px;
  padding-bottom: 2rem;
}
/* Barrita bonita */
.orders-list::-webkit-scrollbar { width: 6px; }
.orders-list::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }

/* Tarjetas de Pedidos */
.order-card { background: #2a2a2a; border-radius: 12px; border: 1px solid #444; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.2); flex-shrink: 0; }

.order-header { background: #1a1a1a; padding: 1rem 1.5rem; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #333; }
.order-info { display: flex; flex-direction: column; gap: 0.3rem; }
.order-date { font-weight: bold; color: #ddd; }
.order-id { font-size: 0.85rem; color: #888; }

/* 👇 ETIQUETAS DINÁMICAS 👇 */
.status-badge { 
  padding: 0.3rem 0.8rem; 
  border-radius: 20px; 
  font-size: 0.85rem; 
  font-weight: bold; 
  text-transform: uppercase; 
}
/* Color para cuando Luis David aún no lo envía */
.status-badge.pendiente { 
  background: #f39c12; 
  color: #1a1a1a; 
}
/* Color para cuando ya va en camino */
.status-badge.enviado { 
  background: #2ecc71; 
  color: #1a1a1a; 
}

.order-items { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.8rem; border-bottom: 1px dashed #444; }
.item-row { display: flex; justify-content: space-between; align-items: center; }
.item-details { display: flex; gap: 1rem; }
.item-qty { color: #42b883; font-weight: bold; }
.item-price { color: #aaa; }

.order-footer { padding: 1rem 1.5rem; background: #222; display: flex; justify-content: space-between; align-items: center; }
.delivery-address { font-size: 0.9rem; color: #bbb; max-width: 60%; }
.order-total { font-size: 1.2rem; color: white; }
.order-total span { color: #42b883; font-weight: bold; margin-left: 0.5rem; }
</style>