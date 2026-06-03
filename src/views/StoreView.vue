<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { cart } from '../store.js';

const router = useRouter();

const products = ref([]);
const categoryFilter = ref('Todos');


// 1. Cargar los productos desde la base de datos
onMounted(async () => {
  try {
    const res = await fetch('http://localhost:3000/api/products');
    products.value = await res.json();
  } catch (error) {
    console.error("Error cargando la tienda:", error);
  }
});

// 2. Filtro de categorías
const filteredProducts = computed(() => {
  if (categoryFilter.value === 'Todos') return products.value;
  return products.value.filter(p => p.category === categoryFilter.value);
});

// ==========================================
// 🛒 LÓGICA DEL CARRITO DE COMPRAS
// ==========================================

// Añadir al carrito
const addToCart = (product) => {
  if (product.stock > 0) {
    // Buscamos si el producto ya está en el carrito
    const itemInCart = cart.value.find(item => item.id === product.id);
    
    if (itemInCart) {
      itemInCart.quantity++; // Si ya está, solo sumamos 1 a la cantidad
    } else {
      // Si no está, lo agregamos con cantidad 1 y guardamos la referencia al producto original
      cart.value.push({ 
        id: product.id, 
        name: product.name, 
        price: product.price, 
        quantity: 1, 
        originalProduct: product 
      });
    }
    product.stock--; // Restamos del stock visual de la tienda
  }
};

// Sumar 1 a la cantidad desde el carrito
const increaseQuantity = (cartItem) => {
  if (cartItem.originalProduct.stock > 0) {
    cartItem.quantity++;
    cartItem.originalProduct.stock--;
  }
};

// Restar 1 a la cantidad desde el carrito
const decreaseQuantity = (cartItem) => {
  if (cartItem.quantity > 1) {
    cartItem.quantity--;
    cartItem.originalProduct.stock++;
  } else {
    // Si llega a cero, lo eliminamos por completo
    removeFromCart(cartItem);
  }
};

// Eliminar un producto completo del carrito
const removeFromCart = (cartItem) => {
  // Le devolvemos todo el stock que habíamos apartado a la tienda
  cartItem.originalProduct.stock += cartItem.quantity;
  // Lo filtramos para sacarlo del arreglo del carrito
  cart.value = cart.value.filter(item => item.id !== cartItem.id);
};

// Vaciar absolutamente todo el carrito
const emptyCart = () => {
  if (confirm('¿Estás seguro de que deseas vaciar todo tu carrito?')) {
    // Le devolvemos el stock a todos los productos
    cart.value.forEach(cartItem => {
      cartItem.originalProduct.stock += cartItem.quantity;
    });
    // Limpiamos el arreglo
    cart.value = [];
  }
};

// Calcular el total a pagar (Precio x Cantidad)
const cartTotal = computed(() => {
  return cart.value.reduce((total, item) => total + (item.price * item.quantity), 0);
});

const goToCheckout = () => {
  if (cart.value.length > 0) {
    router.push('/pago');
  }
};
</script>

<template>
  <div class="store-layout">
    
    <div class="store-container">
      <div class="store-header">
        <h2>🛍️ Tienda de Mascotas</h2>
        <p>Todo lo que tu nuevo mejor amigo necesita.</p>
      </div>

      <div class="filters">
        <button :class="{ active: categoryFilter === 'Todos' }" @click="categoryFilter = 'Todos'">Todos</button>
        <button :class="{ active: categoryFilter === 'Comida' }" @click="categoryFilter = 'Comida'">Comida</button>
        <button :class="{ active: categoryFilter === 'Juguetes' }" @click="categoryFilter = 'Juguetes'">Juguetes</button>
        <button :class="{ active: categoryFilter === 'Accesorios' }" @click="categoryFilter = 'Accesorios'">Accesorios</button>
      </div>

      <div class="products-grid">
        <div v-for="p in filteredProducts" :key="p.id" class="product-card">
          <img :src="p.image || 'https://via.placeholder.com/150'" class="p-img" alt="Producto" />
          <div class="card-content">
            <h4>{{ p.name }}</h4>
            <p class="price">${{ p.price.toFixed(2) }}</p>
            <p class="stock">Disponibles: {{ p.stock }}</p>
            
            <button class="btn-buy" :disabled="p.stock <= 0" @click="addToCart(p)">
              {{ p.stock > 0 ? 'Añadir al carrito 🛒' : 'Agotado ❌' }}
            </button>
          </div>
        </div>
        
        <div v-if="filteredProducts.length === 0" class="empty-state">
          No hay productos en esta categoría por ahora.
        </div>
      </div>
    </div>

    <div class="cart-sidebar">
      <div class="cart-header">
        <h3>Tu Carrito 🛒</h3>
        <button v-if="cart.length > 0" @click="emptyCart" class="btn-empty" title="Vaciar carrito">🗑️ Vaciar</button>
      </div>
      
      <div v-if="cart.length === 0" class="empty-cart">
        Tu carrito está vacío.
      </div>
      
      <div v-else class="cart-items">
        <div v-for="item in cart" :key="item.id" class="cart-item">
          
          <div class="cart-item-info">
            <span class="cart-item-name">{{ item.name }}</span>
            <span class="cart-item-price">${{ (item.price * item.quantity).toFixed(2) }}</span>
          </div>
          
          <div class="cart-item-controls">
            <div class="quantity-controls">
              <button @click="decreaseQuantity(item)">-</button>
              <span>{{ item.quantity }}</span>
              <button @click="increaseQuantity(item)" :disabled="item.originalProduct.stock <= 0">+</button>
            </div>
            
            <button @click="removeFromCart(item)" class="btn-remove" title="Eliminar producto">❌</button>
          </div>
          
        </div>
        
        <div class="cart-total">
          <span>Total:</span>
          <span>${{ cartTotal.toFixed(2) }}</span>
        </div>
        
        <button class="btn-checkout" @click="goToCheckout">
          Proceder al pago
        </button>
      </div>
    </div>
    
  </div>
</template>

<style scoped>
/* 1. LAYOUT PRINCIPAL (Sin forzar alturas raras) */
.store-layout { 
  display: flex; 
  gap: 2rem; 
  padding: 2rem; 
  max-width: 1200px; 
  margin: 0 auto; 
  color: white; 
  
  /* Esto evita que Vite centre todo de forma extraña */
  align-items: flex-start; 
  width: 100%;
}

.store-container { flex: 1; }

/* 2. ENCABEZADO Y FILTROS (Centraditos como los quieres) */
.store-header { 
  margin-bottom: 1.5rem; 
  text-align: center; 
}
.store-header h2 { 
  color: #42b883; 
  font-size: 2rem; 
  margin-bottom: 0.5rem; 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  gap: 10px;
}

.filters { 
  display: flex; 
  flex-direction: row; 
  gap: 1rem; 
  margin-bottom: 2rem; 
  flex-wrap: wrap; 
  justify-content: center; /* Centra los botones */
}
.filters button { 
  width: auto; 
  background-color: #2a2a2a; color: white; border: 1px solid #444; padding: 0.5rem 1.5rem; border-radius: 20px; cursor: pointer; transition: all 0.3s; 
}
.filters button:hover { background-color: #333; }
.filters button.active { background-color: #6366f1; border-color: #6366f1; font-weight: bold; }

/* 👇 3. LA MAGIA DEL SCROLL INFALIBLE PARA LOS PRODUCTOS 👇 */
.products-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); 
  gap: 1.5rem; 
  align-content: start;
  
  /* El truco de oro: Tope de altura estricto (55% de tu pantalla) */
  max-height: 55vh; 
  overflow-y: auto; /* Activa la barra de scroll de los productos */
  padding-right: 10px;
  padding-bottom: 1rem;
}
.products-grid::-webkit-scrollbar { width: 6px; }
.products-grid::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }

/* Tarjetas */
.product-card { background: #2a2a2a; border-radius: 12px; overflow: hidden; border: 1px solid #444; display: flex; flex-direction: column; transition: transform 0.2s; }
.product-card:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.4); }
.p-img { width: 100%; height: 180px; object-fit: cover; border-bottom: 1px solid #444; }
.card-content { padding: 1rem; display: flex; flex-direction: column; flex: 1; }
.card-content h4 { margin: 0 0 0.5rem 0; font-size: 1.1rem; color: white;}
.price { color: #42b883; font-weight: bold; font-size: 1.3rem; margin: 0 0 0.5rem 0; }
.stock { color: #aaa; font-size: 0.85rem; margin: 0 0 1rem 0; }
.btn-buy { margin-top: auto; width: 100%; background: #6366f1; color: white; border: none; padding: 0.8rem; border-radius: 8px; font-weight: bold; cursor: pointer; transition: background 0.3s; }
.btn-buy:hover:not(:disabled) { background: #4f46e5; }
.btn-buy:disabled { background: #444; color: #888; cursor: not-allowed; }

/* 👇 4. CARRITO FIJO Y CON SU PROPIO SCROLL 👇 */
.cart-sidebar { 
  width: 320px; 
  background-color: #2a2a2a; 
  border-radius: 12px; 
  padding: 1.5rem; 
  border: 1px solid #444; 
  
  /* Hace que el carrito se quede pegado si bajas un poco la página principal */
  position: sticky;
  top: 2rem;
  
  display: flex;
  flex-direction: column;
  max-height: 80vh; /* Tope de altura para el carrito */
  overflow-y: auto; /* Scroll del carrito */
}
.cart-sidebar::-webkit-scrollbar { width: 6px; }
.cart-sidebar::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }

.cart-header { flex-shrink: 0; display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem; border-bottom: 1px solid #444; padding-bottom: 0.5rem; }
.cart-header h3 { color: #42b883; margin: 0; }
.btn-empty { background: transparent; border: none; color: #e74c3c; cursor: pointer; font-size: 0.9rem; transition: transform 0.2s; }
.btn-empty:hover { transform: scale(1.1); }
.empty-cart { color: #888; text-align: center; font-style: italic; margin-top: 1rem;}

/* Items del carrito */
.cart-item { background-color: #1a1a1a; padding: 0.8rem; border-radius: 8px; margin-bottom: 1rem; border: 1px solid #333; flex-shrink: 0; }
.cart-item-info { display: flex; justify-content: space-between; margin-bottom: 0.8rem; }
.cart-item-name { font-weight: bold; font-size: 0.95rem; }
.cart-item-price { color: #42b883; font-weight: bold; }
.cart-item-controls { display: flex; justify-content: space-between; align-items: center; }

/* Botones de + y - */
.quantity-controls { display: flex; align-items: center; gap: 0.8rem; background-color: #2a2a2a; border-radius: 6px; padding: 0.2rem; }
.quantity-controls button { background-color: #444; color: white; border: none; width: 24px; height: 24px; border-radius: 4px; cursor: pointer; display: flex; justify-content: center; align-items: center; font-weight: bold; transition: background 0.2s; }
.quantity-controls button:hover:not(:disabled) { background-color: #6366f1; }
.quantity-controls button:disabled { opacity: 0.5; cursor: not-allowed; }
.quantity-controls span { font-weight: bold; min-width: 15px; text-align: center; }

.btn-remove { background: transparent; border: none; cursor: pointer; transition: transform 0.2s; }
.btn-remove:hover { transform: scale(1.2); }

/* Total y Pagar */
.cart-total { flex-shrink: 0; display: flex; justify-content: space-between; margin-top: 1.5rem; font-size: 1.2rem; font-weight: bold; color: #42b883; padding-top: 1rem; border-top: 2px solid #444; }
.btn-checkout { flex-shrink: 0; width: 100%; background-color: #2ecc71; color: #1a1a1a; border: none; padding: 1rem; border-radius: 8px; font-weight: bold; font-size: 1.1rem; cursor: pointer; margin-top: 1.5rem; transition: background 0.3s; }
.btn-checkout:hover { background-color: #27ae60; }
</style>