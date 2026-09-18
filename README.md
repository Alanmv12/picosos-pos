# 🌶 Picoso's POS

Sistema de Punto de Venta desarrollado en React para **Picoso's Snack**. Diseñado para ser simple y rápido — pensado para personas que no tienen experiencia con tecnología.

---

## 📸 Capturas

### Pantalla principal
<!-- Sube una captura de la pantalla de venta y reemplaza la línea de abajo -->
![Pantalla principal](screenshots/pantalla-principal.png)

### Pantalla de pago
<!-- Sube una captura de la pantalla de pago y reemplaza la línea de abajo -->
![Pantalla de pago](screenshots/pantalla-pago.png)

---

## ✅ Funcionalidades

- Menú completo de Picoso's organizado por categorías
- Comanda en tiempo real con suma automática
- Pantalla de pago en efectivo con botones de billetes rápidos ($20, $50, $100, $200, $500, $1000)
- Teclado numérico para ingresar montos exactos
- Cálculo automático de cambio
- Reloj en tiempo real

---

## 🚀 Cómo correrlo

### Requisitos
- [Node.js 18 o superior](https://nodejs.org)

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/Alanmv12/picosos-pos.git

# 2. Entrar a la carpeta
cd picosos-pos

# 3. Instalar dependencias (solo la primera vez)
npm install

# 4. Arrancar
npm run dev
```

Abre tu navegador en `http://localhost:5173`

---

## 🗂 Estructura del proyecto

```
picosos-pos/
├── public/
│   └── logo.png               ← Logo del negocio
├── src/
│   ├── components/
│   │   ├── TopBar.jsx          ← Barra superior con logo y reloj
│   │   ├── Comanda.jsx         ← Panel izquierdo: lista de pedidos
│   │   ├── MenuPanel.jsx       ← Panel derecho: productos por categoría
│   │   └── PantallaPago.jsx    ← Pantalla de cobro en efectivo
│   ├── data/
│   │   └── menu.js             ← ⭐ Productos y precios del menú
│   ├── hooks/
│   │   └── useComanda.js       ← Lógica del carrito
│   ├── styles/
│   │   └── global.css          ← Colores y tipografía global
│   ├── App.jsx                 ← Componente raíz
│   └── main.jsx                ← Punto de entrada
├── index.html
├── vite.config.js
└── package.json
```

---

## 🍗 Cómo agregar o editar productos

Edita el archivo `src/data/menu.js`. Cada producto tiene esta forma:

```js
{
  id: 'mi-producto',       // identificador único, sin espacios
  nombre: 'Mi Producto',   // nombre que aparece en el botón
  precio: 100,             // precio en pesos MXN, sin signos
  categoria: 'Snacks',     // debe coincidir exacto con alguna categoría
  descripcion: '...',      // descripción opcional, para uso futuro
  popular: true,           // true = aparece en "Lo más pedido"
}
```

### Categorías disponibles
- Lo más pedido
- Alitas
- Boneless
- Papas
- Snacks
- Bebidas

---

## 🎨 Cómo cambiar colores

Edita las variables en `src/styles/global.css`:

```css
--color-brand:   #e8a020;  /* naranja principal, precios y categoría activa */
--color-success: #4caf50;  /* verde del botón PAGAR y COBRAR */
--color-danger:  #e05252;  /* rojo del botón cancelar */
--color-bg:      #111111;  /* fondo negro general */
```

---

## 🗺 Roadmap

- [x] Etapa 1 — Pantalla de venta y pago en efectivo
- [ ] Etapa 2 — Modificadores de salsa para alitas y boneless
- [ ] Etapa 3 — Historial de ventas del día
- [ ] Etapa 4 — Reportes y estadísticas

---

## 🛠 Tecnologías

- [React 18](https://react.dev)
- [Vite](https://vitejs.dev)
- CSS Modules

---

## 👤 Autor

**Alan** — [@Alanmv12](https://github.com/Alanmv12)
