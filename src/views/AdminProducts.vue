<script setup>
import { ref, onMounted } from 'vue';

const products = ref([]);
const newProduct = ref({ id: null, name: '', price: 0, category: 'Comida', description: '', stock: 0, image: '' });
const selectedFile = ref(null);
const isEditing = ref(false); 

// Función para cargar los productos desde Node.js
const fetchProducts = async () => {
  try {
    const res = await fetch('http://localhost:3000/api/products');
    products.value = await res.json();
  } catch (error) {
    console.error("Error al cargar productos:", error);
  }
};

// Guardar la imagen seleccionada temporalmente
const onFileSelected = (event) => {
  selectedFile.value = event.target.files[0];
};

// Guardar o Actualizar el producto
const saveProduct = async () => {
  let imageUrl = newProduct.value.image;

  try {
    // 1. Si seleccionó una foto nueva, la subimos
    if (selectedFile.value) {
      const fd = new FormData();
      fd.append('image', selectedFile.value);
      const res = await fetch('http://localhost:3000/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      imageUrl = data.imageUrl;
    }

    // 2. Preparamos el paquete
    const productData = { 
      ...newProduct.value, 
      id: newProduct.value.id || Date.now(), 
      image: imageUrl 
    };

    // 3. Lo mandamos a la base de datos (Node.js decide si es nuevo o si lo actualiza)
    await fetch('http://localhost:3000/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productData)
    });

    alert(isEditing.value ? '¡Producto actualizado con éxito! ✏️' : '¡Producto guardado en el inventario! 📦');
    
    // Limpiamos todo
    cancelEdit();
    fetchProducts();

  } catch (error) {
    alert('Hubo un error al procesar el producto.');
    console.error(error);
  }
};

// 🛠️ NUEVA FUNCIÓN: Preparar el formulario para Editar
const editProduct = (product) => {
  newProduct.value = { ...product }; // Copiamos los datos al formulario
  isEditing.value = true;
  window.scrollTo({ top: 0, behavior: 'smooth' }); // Subimos la pantalla para que vea el formulario
};

// 🛠️ NUEVA FUNCIÓN: Cancelar la edición
const cancelEdit = () => {
  newProduct.value = { id: null, name: '', price: 0, category: 'Comida', description: '', stock: 0, image: '' };
  selectedFile.value = null;
  isEditing.value = false;
  document.getElementById('productImageInput').value = ''; // Limpiamos el input de archivo
};

// 🛠️ NUEVA FUNCIÓN: Eliminar un producto
const deleteProduct = async (id) => {
  if (confirm('¿Estás seguro de que deseas eliminar este producto definitivamente? 🗑️')) {
    try {
      await fetch(`http://localhost:3000/api/products/${id}`, {
        method: 'DELETE'
      });
      alert('Producto eliminado correctamente.');
      fetchProducts();
    } catch (error) {
      alert('Error al intentar eliminar el producto.');
      console.error(error);
    }
  }
};

// Cargar la lista al entrar a la pantalla
onMounted(fetchProducts);
</script>

<template>
  <div class="admin-products-container">
    <h2>Gestión de Inventario (Tienda)</h2>

    <div class="admin-grid">
      <div class="card form-card">
        <h3>{{ isEditing ? `✏️ Editando: ${newProduct.name}` : '➕ Registrar Nuevo Producto' }}</h3>
        
        <form @submit.prevent="saveProduct">
          <div class="form-scroll-area">
            
            <div class="input-group">
              <label>Nombre del producto</label>
              <input type="text" v-model="newProduct.name" placeholder="Ej. Croquetas Premium" required />
            </div>

            <div class="input-row">
              <div class="input-group">
                <label>Precio ($)</label>
                <input type="number" v-model="newProduct.price" placeholder="0.00" required min="0" step="0.5" />
              </div>
              <div class="input-group">
                <label>Stock disponible</label>
                <input type="number" v-model="newProduct.stock" placeholder="Cantidad" required min="0" />
              </div>
            </div>

            <div class="input-group">
              <label>Categoría</label>
              <select v-model="newProduct.category">
                <option value="Comida">Comida</option>
                <option value="Juguetes">Juguetes</option>
                <option value="Accesorios">Accesorios</option>
                <option value="Otros">Otros</option>
              </select>
            </div>

            <div class="input-group">
              <label>Foto del producto</label>
              <input type="file" id="productImageInput" @change="onFileSelected" accept="image/*" class="file-input" />
            </div>

            <button type="submit" class="btn-action btn-save">
              {{ isEditing ? 'Guardar Cambios' : 'Agregar al Inventario' }}
            </button>
            <button v-if="isEditing" type="button" class="btn-action btn-cancel" @click="cancelEdit">
              Cancelar
            </button>
          </div>
        </form>
      </div>

      <div class="card list-card">
        <h3>Productos Registrados ({{ products.length }})</h3>
        <div class="product-scroll-area">
          <div v-for="p in products" :key="p.id" class="product-item">
            <div class="product-info">
              <img :src="p.image || 'https://via.placeholder.com/60'" alt="Producto" />
              <div class="details">
                <span class="p-name">{{ p.name }}</span>
                <span class="p-price">${{ p.price }}</span>
                <span class="p-stock">Stock: {{ p.stock }} | {{ p.category }}</span>
              </div>
            </div>
            <div class="product-actions">
              <button @click="editProduct(p)" class="action-btn edit">✏️</button>
              <button @click="deleteProduct(p.id)" class="action-btn delete">🗑️</button>
            </div>
          </div>
          
          <div v-if="products.length === 0" class="empty-msg">
            No hay productos registrados.
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-products-container { padding: 2rem; max-width: 1200px; margin: 0 auto; color: white; }
h2 { text-align: center; color: #42b883; margin-bottom: 2rem; }

/* La rejilla de 2 columnas */
.admin-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: start; }

.card { background: #2a2a2a; padding: 1.5rem; border-radius: 15px; border: 1px solid #333; box-shadow: 0 8px 20px rgba(0,0,0,0.3); }

/* Áreas de Scroll Independiente */
.form-scroll-area, .product-scroll-area { 
  max-height: 65vh; 
  overflow-y: auto; 
  padding-right: 10px; 
}

/* Personalización de la barrita de scroll */
.form-scroll-area::-webkit-scrollbar, .product-scroll-area::-webkit-scrollbar { width: 6px; }
.form-scroll-area::-webkit-scrollbar-thumb, .product-scroll-area::-webkit-scrollbar-thumb { background: #444; border-radius: 10px; }

/* Inputs y Formulario */
.input-row { display: flex; gap: 1rem; }
.input-group { display: flex; flex-direction: column; margin-bottom: 1.2rem; }
label { font-size: 0.8rem; color: #aaa; margin-bottom: 5px; text-transform: uppercase; font-weight: bold; }
input, select, textarea { background: #1a1a1a; border: 1px solid #444; color: white; padding: 0.8rem; border-radius: 8px; font-size: 1rem; }
input:focus { border-color: #6366f1; outline: none; }
.file-input { border: 1px dashed #555; cursor: pointer; }

.btn-action { width: 100%; padding: 1rem; border: none; border-radius: 8px; font-weight: bold; cursor: pointer; margin-top: 10px; font-size: 1rem; transition: 0.3s; }
.btn-save { background: #6366f1; color: white; }
.btn-save:hover { background: #4f46e5; }
.btn-cancel { background: #444; color: white; }

/* Tarjetas de la lista de productos */
.product-item { 
  background: #1f1f1f; 
  padding: 1rem; 
  border-radius: 10px; 
  margin-bottom: 1rem; 
  border: 1px solid #333; 
  display: flex; 
  justify-content: space-between; 
  align-items: center;
  transition: transform 0.2s;
}
.product-item:hover { transform: scale(1.02); }

.product-info { display: flex; align-items: center; gap: 1rem; }
.product-info img { width: 60px; height: 60px; object-fit: cover; border-radius: 8px; border: 2px solid #333; }
.details { display: flex; flex-direction: column; }
.p-name { font-weight: bold; font-size: 1rem; }
.p-price { color: #42b883; font-weight: bold; }
.p-stock { color: #888; font-size: 0.8rem; }

/* Botones de acción */
.product-actions { display: flex; gap: 0.5rem; }
.action-btn { background: transparent; border: none; font-size: 1.2rem; cursor: pointer; transition: 0.2s; }
.action-btn:hover { transform: scale(1.2); }
.empty-msg { text-align: center; color: #666; padding: 2rem; }
</style>