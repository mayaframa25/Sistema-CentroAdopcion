<script setup>
import { ref, onMounted, computed } from 'vue';

const allOrders = ref([]);
const allProducts = ref([]); // NUEVO: Guardamos los productos aquí

onMounted(async () => {
  try {
    // Cargamos pedidos
    const resOrders = await fetch('http://localhost:3000/api/orders');
    allOrders.value = await resOrders.json();

    // NUEVO: Cargamos productos para el inventario
    const resProducts = await fetch('http://localhost:3000/api/products');
    allProducts.value = await resProducts.json();
  } catch (error) {
    console.error("Error al cargar los datos:", error);
  }
});

// 📊 1. CÁLCULO DE DINERO Y PEDIDOS
const totalIngresos = computed(() => allOrders.value.reduce((suma, order) => suma + order.total, 0));
const totalPedidos = computed(() => allOrders.value.length);
const totalProductosSalidos = computed(() => {
  let contador = 0;
  allOrders.value.forEach(order => { order.items.forEach(item => { contador += item.quantity; }); });
  return contador;
});

// 🚨 NUEVO: FILTRO DE STOCK BAJO (Menos de 10 unidades)
const lowStockAlerts = computed(() => {
  return allProducts.value.filter(product => product.stock < 10);
});

// 🥇 2. LOS PRODUCTOS MÁS VENDIDOS
const productosRanking = computed(() => {
  const ranking = {};
  allOrders.value.forEach(order => {
    order.items.forEach(item => {
      if (!ranking[item.name]) { ranking[item.name] = { name: item.name, cantidadVendida: 0, dineroGenerado: 0 }; }
      ranking[item.name].cantidadVendida += item.quantity;
      ranking[item.name].dineroGenerado += (item.price * item.quantity);
    });
  });
  return Object.values(ranking).sort((a, b) => b.cantidadVendida - a.cantidadVendida).slice(0, 5);
});

const calcularPorcentaje = (cantidadVendida) => {
  if (totalProductosSalidos.value === 0) return 0;
  return Math.round((cantidadVendida / totalProductosSalidos.value) * 100);
};
</script>

<template>
  <div class="admin-container">
    <h2>📊 Reportes y Finanzas</h2>
    <p class="subtitle">Visión general del rendimiento de la tienda.</p>

    <!-- TARJETAS DE RESUMEN (KPIs) -->
    <div class="kpi-grid">
      <div class="kpi-card money">
        <span class="kpi-icon">💰</span>
        <div class="kpi-info"><h3>Ingresos Totales</h3><p class="kpi-value">${{ totalIngresos.toFixed(2) }}</p></div>
      </div>
      <div class="kpi-card items">
        <span class="kpi-icon">📦</span>
        <div class="kpi-info"><h3>Productos Vendidos</h3><p class="kpi-value">{{ totalProductosSalidos }}</p></div>
      </div>
      <div class="kpi-card orders">
        <span class="kpi-icon">🧾</span>
        <div class="kpi-info"><h3>Pedidos Realizados</h3><p class="kpi-value">{{ totalPedidos }}</p></div>
      </div>
    </div>

    <div class="dashboard-grid">
      <!-- 🏆 SECCIÓN IZQUIERDA: MÁS VENDIDOS -->
      <div class="ranking-section">
        <h3>🏆 Top 5 Más Vendidos</h3>
        <div v-if="productosRanking.length === 0" class="empty-state">Aún no hay suficientes ventas.</div>
        <div v-else class="ranking-list">
          <div v-for="(prod, index) in productosRanking" :key="index" class="ranking-item">
            <div class="ranking-header">
              <span class="rank-number">#{{ index + 1 }}</span>
              <span class="rank-name">{{ prod.name }}</span>
              <span class="rank-stats"><strong>{{ prod.cantidadVendida }}</strong> uds. (${{ prod.dineroGenerado.toFixed(2) }})</span>
            </div>
            <div class="progress-bar-bg"><div class="progress-bar-fill" :style="{ width: calcularPorcentaje(prod.cantidadVendida) + '%' }"></div></div>
          </div>
        </div>
      </div>

      <!-- 🚨 SECCIÓN DERECHA: ALERTAS DE INVENTARIO -->
      <div class="alerts-section">
        <h3 class="alerts-title">⚠️ Alertas de Inventario</h3>
        <p class="alerts-desc">Productos próximos a agotarse (menos de 10 uds).</p>
        
        <div v-if="lowStockAlerts.length === 0" class="alerts-ok">
          ✅ Todo en orden. Tienes buen stock.
        </div>
        
        <div v-else class="alerts-list">
          <div v-for="item in lowStockAlerts" :key="item.id" class="alert-card">
            <div class="alert-info">
              <strong>{{ item.name }}</strong>
              <span class="alert-category">{{ item.category }}</span>
            </div>
            <!-- Si el stock es 0, se pone rojo, si es menor a 10, amarillo -->
            <div :class="['alert-stock', { 'out-of-stock': item.stock === 0 }]">
              Quedan: {{ item.stock }}
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.admin-container { padding: 2rem; max-width: 1100px; width: 100%; margin: 0 auto; color: white; height: 100vh; overflow-y: auto; box-sizing: border-box; }
.admin-container::-webkit-scrollbar { width: 8px; }
.admin-container::-webkit-scrollbar-thumb { background: #555; border-radius: 10px; }
h2 { text-align: center; color: #42b883; margin: 0; }
.subtitle { text-align: center; color: #aaa; margin-bottom: 2.5rem; }

/* KPIs */
.kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
.kpi-card { background: #2a2a2a; border-radius: 15px; padding: 1.5rem; display: flex; align-items: center; gap: 1.5rem; border-left: 5px solid; box-shadow: 0 8px 15px rgba(0,0,0,0.2); }
.kpi-card.money { border-left-color: #2ecc71; }
.kpi-card.items { border-left-color: #3498db; }
.kpi-card.orders { border-left-color: #f39c12; }
.kpi-icon { font-size: 3rem; }
.kpi-info h3 { margin: 0 0 0.5rem 0; color: #aaa; font-size: 0.9rem; text-transform: uppercase; }
.kpi-value { margin: 0; font-size: 2rem; font-weight: bold; color: white; }

/* GRID PARA DIVIDIR RANKING Y ALERTAS */
.dashboard-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; }

/* Ranking (Izquierda) */
.ranking-section { background: #2a2a2a; padding: 1.5rem; border-radius: 15px; border: 1px solid #333; }
.ranking-section h3 { margin-top: 0; margin-bottom: 1.5rem; color: #42b883; border-bottom: 1px solid #444; padding-bottom: 1rem; }
.ranking-list { display: flex; flex-direction: column; gap: 1.5rem; }
.ranking-item { display: flex; flex-direction: column; gap: 0.5rem; }
.ranking-header { display: flex; align-items: center; justify-content: space-between; }
.rank-number { font-size: 1.2rem; font-weight: bold; color: #6366f1; width: 30px; }
.rank-name { flex: 1; font-weight: bold; font-size: 1.1rem; }
.rank-stats { color: #ddd; font-size: 0.95rem; }
.progress-bar-bg { width: 100%; height: 10px; background-color: #1a1a1a; border-radius: 10px; overflow: hidden; }
.progress-bar-fill { height: 100%; background: linear-gradient(90deg, #6366f1, #a855f7); border-radius: 10px; transition: width 0.5s; }

/* Alertas de Stock (Derecha) */
.alerts-section { background: rgba(231, 76, 60, 0.05); padding: 1.5rem; border-radius: 15px; border: 1px solid rgba(231, 76, 60, 0.3); }
.alerts-title { margin-top: 0; margin-bottom: 0.5rem; color: #e74c3c; }
.alerts-desc { color: #aaa; font-size: 0.85rem; margin-bottom: 1.5rem; border-bottom: 1px solid rgba(231, 76, 60, 0.2); padding-bottom: 1rem; }
.alerts-ok { color: #2ecc71; font-weight: bold; text-align: center; padding: 1rem; background: rgba(46, 204, 113, 0.1); border-radius: 8px; }
.alerts-list { display: flex; flex-direction: column; gap: 0.8rem; }
.alert-card { background: #1a1a1a; padding: 1rem; border-radius: 10px; display: flex; justify-content: space-between; align-items: center; border-left: 4px solid #f39c12; }
.alert-info { display: flex; flex-direction: column; gap: 0.3rem; }
.alert-info strong { color: white; font-size: 0.95rem; }
.alert-category { color: #888; font-size: 0.75rem; text-transform: uppercase; }
.alert-stock { background: rgba(243, 156, 18, 0.2); color: #f39c12; padding: 0.3rem 0.6rem; border-radius: 6px; font-weight: bold; font-size: 0.85rem; }
.alert-stock.out-of-stock { background: rgba(231, 76, 60, 0.2); color: #e74c3c; }
</style>