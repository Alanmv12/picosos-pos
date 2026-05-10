# 🌶 Picoso's POS

Sistema de Punto de Venta para Picoso's Snack.

## Cómo correrlo

### Requisitos
- Node.js 18 o superior ([descargar en nodejs.org](https://nodejs.org))

### Pasos

```bash
# 1. Entrar a la carpeta del proyecto
cd picosos-pos

# 2. Instalar dependencias (solo la primera vez)
npm install

# 3. Arrancar en modo desarrollo
npm run dev
```

Abre tu navegador en `http://localhost:5173`

---

## Estructura del proyecto

```
picosos-pos/
├── src/
│   ├── components/
│   │   ├── TopBar.jsx          ← Barra superior con nombre y reloj
│   │   ├── Comanda.jsx         ← Panel izquierdo: lista de pedidos
│   │   ├── MenuPanel.jsx       ← Panel derecho: productos por categoría
│   │   └── PantallaPago.jsx    ← Overlay de cobro en efectivo
│   ├── data/
│   │   └── menu.js             ← ⭐ AQUÍ van todos los productos y precios
│   ├── hooks/
│   │   └── useComanda.js       ← Lógica del carrito separada de la UI
│   ├── styles/
│   │   └── global.css          ← Variables de color y tipografía global
│   ├── App.jsx                 ← Componente raíz, conecta todo
│   └── main.jsx                ← Punto de entrada de React
├── index.html
├── vite.config.js
└── package.json
```

---

## ¿Cómo cambiar precios o agregar productos?

Edita el archivo `src/data/menu.js`. Cada producto tiene esta forma:

```js
{
  id: 'mi-producto',        // identificador único (sin espacios)
  nombre: 'Mi Producto',    // nombre que aparece en pantalla
  precio: 100,              // precio en pesos MXN
  categoria: 'Snacks',      // debe coincidir con alguna de las CATEGORIAS
  descripcion: '...',       // descripción opcional
  popular: true,            // aparece en "Lo más pedido" si es true
}
```

---

## Próximas etapas

- **Etapa 2:** Modificadores de salsa al agregar alitas/boneless
- **Etapa 3:** Historial de ventas del día
- **Etapa 4:** Reportes y estadísticas
