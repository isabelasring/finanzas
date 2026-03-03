# Instrucciones para Subir el Proyecto a GitHub

## Paso 1: Inicializar Git (si no está inicializado)

Abre la terminal en la carpeta del proyecto y ejecuta:

```bash
git init
```

## Paso 2: Agregar todos los archivos

```bash
git add .
```

## Paso 3: Hacer el primer commit

```bash
git commit -m "Initial commit: Aplicación Gasticos - Gestión de finanzas personales"
```

## Paso 4: Crear un repositorio en GitHub

1. Ve a [GitHub.com](https://github.com) e inicia sesión
2. Haz clic en el botón "+" en la esquina superior derecha
3. Selecciona "New repository"
4. Nombre del repositorio: `gasticos` (o el que prefieras)
5. Descripción: "Aplicación web para gestión de finanzas personales"
6. Elige si será público o privado
7. **NO** marques "Initialize this repository with a README" (ya tienes archivos)
8. Haz clic en "Create repository"

## Paso 5: Conectar tu repositorio local con GitHub

GitHub te dará comandos similares a estos. Reemplaza `TU_USUARIO` con tu nombre de usuario de GitHub:

```bash
git remote add origin https://github.com/TU_USUARIO/gasticos.git
git branch -M main
git push -u origin main
```

## Paso 6: Subir el código

```bash
git push -u origin main
```

Si te pide credenciales, usa tu token de acceso personal de GitHub (no tu contraseña).

---

## Comandos útiles para el futuro

### Ver el estado de los archivos
```bash
git status
```

### Agregar cambios específicos
```bash
git add nombre-del-archivo.js
```

### Hacer commit de cambios
```bash
git commit -m "Descripción de los cambios"
```

### Subir cambios al repositorio
```bash
git push
```

### Ver el historial de commits
```bash
git log
```

---

## Nota sobre archivos sensibles

El archivo `.gitignore` ya está configurado para excluir:
- `node_modules/` - Dependencias de Node.js
- `data/` - Datos de usuarios (importante para privacidad)
- `.env` - Variables de entorno
- `*.log` - Archivos de log

Esto significa que los datos de los usuarios NO se subirán al repositorio, lo cual es correcto por seguridad y privacidad.
