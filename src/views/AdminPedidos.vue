<script setup>
import { ref, onMounted, computed } from 'vue';

// Referencia para guardar todos los pedidos
const allOrders = ref([]);

// Cargar pedidos desde la base de datos
onMounted(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/orders');
    const data = await res.json();
    allOrders.value = data.reverse();
  } catch (error) {
    console.error("Error al cargar los pedidos:", error);
  }
});

// Separamos los pedidos
const pendingOrders = computed(() => {
  return allOrders.value.filter(order => order.status === 'Pendiente' || order.status === 'Procesando');
});

const sentOrders = computed(() => {
  return allOrders.value.filter(order => order.status === 'Enviado' || order.status === 'Entregado');
});

// Función para poner la fecha bonita
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('es-MX', options);
};

// 🚚 FUNCIÓN CORREGIDA: Marcar como enviado (Quirúrgicamente con PATCH)
const markAsSent = async (order) => {
  if (confirm(`¿Confirmas que el pedido #${order.id} ya fue entregado a paquetería? 📦`)) {
    try {
      // 1. Usamos PATCH para decirle a la base de datos: "Solo actualiza el status, no borres lo demás"
      const respuesta = await fetch(`http://localhost:3000/api/orders/${order.id}`, {
        method: 'PATCH', 
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Enviado' }) 
      });

      // 2. VERIFICACIÓN CRÍTICA: Si el servidor no respondió con un "OK", forzamos el error
      if (!respuesta.ok) {
        throw new Error(`El servidor rechazó el cambio. Código: ${respuesta.status}`);
      }

      // 3. SOLO SI el servidor lo guardó de verdad en el db.json, lo movemos en la pantalla
      const index = allOrders.value.findIndex(o => o.id === order.id);
      if (index !== -1) {
        allOrders.value[index].status = 'Enviado';
      }
      
    } catch (error) {
      alert('Hubo un error al intentar guardar el cambio en la base de datos.');
      console.error("Error real:", error);
    }
  }
};
</script>

<template>
  <div class="admin-container">
    <h2>🚚 Gestión de Envíos (Tienda)</h2>
    <p class="subtitle">Administra y despacha los productos comprados por los adoptantes.</p>

    <div class="admin-grid">
      
      <!-- COLUMNA IZQUIERDA: PENDIENTES -->
      <div class="orders-column">
        <h3>🔴 Pendientes por Enviar ({{ pendingOrders.length }})</h3>
        
        <div class="scroll-area">
          <div v-for="order in pendingOrders" :key="order.id" class="order-card pending">
            <div class="o-header">
              <span class="o-id">Folio: #{{ order.id }}</span>
              <span class="o-date">{{ formatDate(order.date) }}</span>
            </div>
            
            <div class="o-body">
              <div class="o-address">
                <strong>📍 Enviar a:</strong> {{ order.address }}
              </div>
              
              <div class="o-items">
                <strong>📦 Artículos:</strong>
                <ul>
                  <li v-for="(item, i) in order.items" :key="i">
                    {{ item.quantity }}x {{ item.name }}
                  </li>
                </ul>
              </div>
            </div>

            <div class="o-footer">
              <span class="o-total">Total pagado: ${{ order.total.toFixed(2) }}</span>
              <button @click="markAsSent(order)" class="btn-dispatch">Despachar Envío 🚚</button>
            </div>
          </div>

          <div v-if="pendingOrders.length === 0" class="empty-state">
            ¡Excelente trabajo! No hay pedidos pendientes.
          </div>
        </div>
      </div>

      <!-- COLUMNA DERECHA: ENVIADOS -->
      <div class="orders-column">
        <h3>🟢 Historial de Enviados ({{ sentOrders.length }})</h3>
        
        <div class="scroll-area">
          <div v-for="order in sentOrders" :key="order.id" class="order-card sent">
            <div class="o-header">
              <span class="o-id">Folio: #{{ order.id }}</span>
              <span class="status-badge">{{ order.status }}</span>
            </div>
            
            <div class="o-body">
              <div class="o-address">
                <strong>📍 Enviado a:</strong> {{ order.address }}
              </div>
              <div class="o-items-summary">
                {{ order.items.length }} artículo(s) enviados.
              </div>
            </div>

            <div class="o-footer">
              <span class="o-total">Total cobrado: ${{ order.total.toFixed(2) }}</span>
              <span class="o-date-small">Comprado el: {{ formatDate(order.date) }}</span>
            </div>
          </div>

          <div v-if="sentOrders.length === 0" class="empty-state">
            Aún no has realizado ningún envío.
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
/* 👇 LA BASE QUE YA DOMINAMOS (Sin cortes) 👇 */
.admin-container { 
  padding: 2rem; 
  max-width: 1200px; 
  width: 100%; 
  margin: 0 auto; 
  color: white; 
  
  height: 100vh; 
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

h2 { text-align: center; color: #42b883; margin: 0; flex-shrink: 0; }
.subtitle { text-align: center; color: #aaa; margin-bottom: 2rem; flex-shrink: 0;}

/* 👇 GRID DIVIDIDO EN 2 COLUMNAS 👇 */
.admin-grid { 
  display: grid; 
  grid-template-columns: 1fr 1fr; 
  gap: 2rem; 
  
  flex: 1; /* Toma todo el espacio hacia abajo */
  min-height: 0; /* TRUCO DE ORO DE FLEXBOX */
}

/* Contenedor de cada columna */
.orders-column { 
  background: #2a2a2a; 
  padding: 1.5rem; 
  border-radius: 15px; 
  border: 1px solid #333; 
  box-shadow: 0 8px 20px rgba(0,0,0,0.3); 
  
  display: flex;
  flex-direction: column;
}

.orders-column h3 { margin-top: 0; margin-bottom: 1rem; padding-bottom: 0.5rem; border-bottom: 1px solid #444; }

/* 👇 SCROLL INDEPENDIENTE PARA CADA LADO 👇 */
.scroll-area { 
  flex: 1; 
  overflow-y: auto; 
  padding-right: 10px; 
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.scroll-area::-webkit-scrollbar { width: 6px; }
.scroll-area::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }

/* --- Tarjetas de Pedido --- */
.order-card { 
  background: #1a1a1a; 
  border-radius: 10px; 
  padding: 1.2rem; 
  border-left: 5px solid; 
  flex-shrink: 0; 
}
.order-card.pending { border-left-color: #f39c12; }
.order-card.sent { border-left-color: #2ecc71; opacity: 0.8; }

.o-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.o-id { font-weight: bold; color: #fff; font-size: 1.1rem;}
.o-date { color: #888; font-size: 0.85rem; }

.o-body { display: flex; flex-direction: column; gap: 0.8rem; margin-bottom: 1rem; }
.o-address { font-size: 0.9rem; color: #ddd; background: #222; padding: 0.8rem; border-radius: 6px; }
.o-items strong { color: #42b883; display: block; margin-bottom: 0.4rem; }
.o-items ul { margin: 0; padding-left: 1.2rem; color: #bbb; font-size: 0.9rem; }
.o-items-summary { color: #888; font-style: italic; font-size: 0.9rem; }

.o-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #444; padding-top: 1rem; }
.o-total { font-weight: bold; color: #fff; }
.o-date-small { color: #666; font-size: 0.8rem; }

.status-badge { background: #2ecc71; color: #1a1a1a; padding: 0.3rem 0.6rem; border-radius: 20px; font-size: 0.75rem; font-weight: bold; text-transform: uppercase; }

/* Botón de envío */
.btn-dispatch { 
  background-color: #f39c12; 
  color: #1a1a1a; 
  border: none; 
  padding: 0.6rem 1rem; 
  border-radius: 8px; 
  font-weight: bold; 
  cursor: pointer; 
  transition: all 0.3s; 
}
.btn-dispatch:hover { background-color: #e67e22; transform: scale(1.05); }

.empty-state { text-align: center; color: #888; padding: 2rem; font-style: italic; }
</style>