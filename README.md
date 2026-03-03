# Gasticos 💰

Aplicación web moderna para gestión de finanzas personales desarrollada con Node.js y Express.

## 🚀 Inicio Rápido

### Instalación

1. Clona el repositorio:
```bash
git clone https://github.com/TU_USUARIO/gasticos.git
cd gasticos
```

2. Instala las dependencias:
```bash
npm install
```

3. Inicia el servidor:
```bash
npm start
```

4. Abre tu navegador en `http://localhost:3000`

## Características

- ✨ **Interfaz moderna y responsive** - Diseño limpio y profesional que se adapta a todos los dispositivos
- 👤 **Sistema de usuarios** - Cada usuario tiene su propia cuenta y datos separados
- 🔐 **Autenticación** - Login y registro seguro para múltiples usuarios
- 💵 **Gestión de salario mensual** - Ingresa tu salario y calcula automáticamente tu presupuesto
- 📊 **Distribución automática** - Calcula automáticamente Necesidades (50%), Ocio (30%) y Ahorro (20%)
- 📝 **Gestión de gastos** - Registra, edita y elimina tus gastos con categorías
- 🎯 **Seguimiento en tiempo real** - Visualiza tus gastos y presupuesto actualizado
- 💾 **Almacenamiento local** - Tus datos se guardan en archivos JSON
- 🇨🇴 **Moneda colombiana** - Formato en pesos colombianos (COP)

## Instalación

1. Instala las dependencias:
```bash
npm install
```

2. Inicia el servidor:
```bash
npm start
```

Para desarrollo con recarga automática:
```bash
npm run dev
```

3. Abre tu navegador en:
```
http://localhost:3000
```

## Uso

1. **Registro/Login**: Al abrir la aplicación, regístrate con tu nombre, email y contraseña, o inicia sesión si ya tienes cuenta.

2. **Configuración inicial**: Ve a "Configuración" e ingresa tu salario mensual y los porcentajes de distribución del presupuesto.

3. **Agregar gastos**: Ve a "Gastos" y completa el formulario para registrar tus gastos.

4. **Dashboard**: Visualiza tu resumen financiero, presupuesto y gastos recientes.

5. **Múltiples usuarios**: Cada usuario puede tener su propia cuenta y sus datos están completamente separados.

## Tecnologías

- Node.js
- Express
- HTML5 / CSS3
- JavaScript (Vanilla)
- Font Awesome Icons

## Estructura del Proyecto

```
finanzasIsa/
├── server.js          # Servidor Express
├── package.json       # Dependencias
├── data/             # Datos almacenados (JSON)
└── public/           # Frontend
    ├── index.html
    ├── css/
    │   └── style.css
    └── js/
        └── app.js
```

## Licencia

ISC
