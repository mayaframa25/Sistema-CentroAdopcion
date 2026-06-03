import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import AdminView from '../views/AdminView.vue'
import SuperAdminView from '../views/SuperAdminView.vue'
import CatalogView from '../views/CatalogView.vue'
import DashboardView from '../views/DashboardView.vue'
import AdoptionStatsView from '../views/AdoptionStatsView.vue'
import PetDetailView from '../views/PetDetailView.vue'
import MyVisitsView from '../views/MyVisitsView.vue'
import ProfileView from '../views/ProfileView.vue'
import AdminProducts from '../views/AdminProducts.vue'
import StoreView from '../views/StoreView.vue'
import CheckoutView from '../views/CheckoutView.vue';
import MyOrdersView from '../views/MyOrdersView.vue';
import AdoptionFormView from '../views/AdoptionFormView.vue'
import AdoptionInterview from '../views/AdoptionInterview.vue'
import { currentUser } from '../store.js';
import AdminPedidos from '../views/AdminPedidos.vue'
import ReportesView from '../views/Reportes.vue'
import ExpedientesView from '../views/Expedientes.vue'
import AgendaVisitas from '../views/AgendaVisitas.vue'


const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'login', component: LoginView },
    { path: '/registro', name: 'registro', component: RegisterView },
    { path: '/admin', name: 'admin', component: AdminView },
    { path: '/jefe', name: 'jefe', component: SuperAdminView },
    { path: '/catalogo', name: 'catalogo', component: CatalogView },
    { path: '/dashboard', name: 'dashboard', component: DashboardView },
    { path: '/estadisticas', name: 'estadisticas', component: AdoptionStatsView },
    { path: '/mascota/:id', name: 'mascota-detalle', component: PetDetailView },
    { path: '/mis-visitas', name: 'mis-visitas', component: MyVisitsView },
    { path: '/perfil', name: 'perfil', component: ProfileView},
    { path: '/admin-productos', name: 'admin-productos', component: AdminProducts },
    { path: '/tienda', name: 'tienda', component: StoreView },
    { path: '/pago', name: 'pago', component: CheckoutView },
    { path: '/mis-compras', name: 'mis-compras', component: MyOrdersView},
    { path: '/registro-adopcion/:id', name: 'registro-adopcion', component: AdoptionFormView },
    { path: '/entrevista-adopcion/:id', name: 'entrevista-adopcion', component: AdoptionInterview},
    { path: '/admin-pedidos', name: 'admin-pedidos', component: AdminPedidos },
    { path: '/reportes', name: 'reportes', component: ReportesView },
    { path: '/expedientes', name: 'expedientes', component: ExpedientesView },
    { path: '/agenda-visitas', name: 'agenda-visitas', component: AgendaVisitas }


  ]
})

// ==========================================
// Vigilante (Regla de Negocio 4: Control de Acceso por Roles)
// ==========================================
router.beforeEach((to, from, next) => {
  const user = currentUser.value;

  // 1. Rutas públicas a las que cualquiera puede entrar sin iniciar sesión
  const publicRoutes = ['/login', '/registro'];

  // 2. ¿No ha iniciado sesión y quiere entrar a una zona privada? -> Al login
  if (!publicRoutes.includes(to.path) && !user) {
    return next('/login');
  }

  // 3. ¿Ya inició sesión y quiere regresar al login por error? -> A su panel
  if (publicRoutes.includes(to.path) && user) {
    if (user.role === 'Jefe') return next('/jefe');
    if (user.role === 'Administrador') return next('/admin');
    if (user.role === 'Adoptante') return next('/catalogo');
  }

  // 4. REGLAS DE RESTRICCIÓN POR ROLES (RBAC)
  if (user) {
    const path = to.path;

    // A) REGLAS PARA EL ADOPTANTE (Cliente)
    if (user.role === 'Adoptante') {
      const rutasProhibidasAdoptante = [
        '/admin', '/jefe', '/entrevista', '/dashboard', '/estadisticas', 
        '/reportes', '/expedientes', '/agenda-visitas', '/admin-productos', '/admin-pedidos'
      ];
      
      const quiereEntrarAProhibida = rutasProhibidasAdoptante.some(ruta => path.startsWith(ruta));

      if (quiereEntrarAProhibida) {
        alert('ORAA! Acceso denegado: Área exclusiva para personal del centro.');
        return next('/catalogo'); 
      }
    }

    // B) REGLAS PARA EL ADMINISTRADOR (Luis David)
    if (user.role === 'Administrador') {
      // El Admin no puede entrar a las cosas del Jefe, ni usar la tienda como cliente
      const rutasProhibidasAdmin = [
        '/jefe', '/dashboard', '/estadisticas', '/tienda', 
        '/mis-compras', '/pago', '/mis-visitas', '/registro-adopcion,' 
      ];

      const quiereEntrarAProhibida = rutasProhibidasAdmin.some(ruta => path.startsWith(ruta));

      if (quiereEntrarAProhibida) {
        alert('ORAA! Acceso denegado: No tienes permisos de Jefatura o Cliente.');
        return next('/admin'); 
      }
    }

    
    if (user.role === 'Jefe') {
      const rutasProhibidasJefe = [
        '/tienda', '/mis-compras', '/pago', '/mis-visitas', '/registro-adopcion', '/admin' , '/agenda-visitas', '/admin-productos', '/admin-pedidos' , '/expedientes'
      ];

      const quiereEntrarAProhibida = rutasProhibidasJefe.some(ruta => path.startsWith(ruta));

      if (quiereEntrarAProhibida) {
         alert('ORAA! Acceso denegado.');
        return next('/jefe'); 
      }
    }
  }

  
  next();
});

export default router