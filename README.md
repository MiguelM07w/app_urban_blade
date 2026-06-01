# Urban Blade

Aplicación móvil desarrollada con React Native y Expo orientada a la gestión y monitoreo dentro del proyecto **Urban Blade**.

## Tecnologías utilizadas

* React Native
* Expo SDK 54
* TypeScript
* React Navigation
* Expo Speech
* React Native Chart Kit
* Async Storage

## Requisitos previos

Antes de ejecutar el proyecto, asegúrate de tener instalado:

* Node.js (versión LTS recomendada)
* npm
* Expo CLI
* Expo Go (en Android o iOS)

## Instalación

Clona el repositorio:

```bash
git clone https://github.com/TU_USUARIO/TU_REPOSITORIO.git
```

Ingresa al proyecto:

```bash
cd prototype
```

Instala dependencias:

```bash
npm install
```

## Ejecutar el proyecto

Inicia el servidor de desarrollo:

```bash
npx expo start
```

O limpiar caché e iniciar:

```bash
npx expo start --clear
```

### Ejecutar en Android

```bash
npm run android
```

### Ejecutar en Web

```bash
npm run web
```

## Verificación del proyecto

Para validar dependencias y configuración:

```bash
npx expo-doctor
```

Verificar compatibilidad de paquetes Expo:

```bash
npx expo install --check
```

Verificar TypeScript:

```bash
npx tsc --noEmit
```

## Generar APK Android

Compilar una build Android:

```bash
eas build -p android --profile preview
```

## Estructura del proyecto

```txt
prototype/
│── assets/
│── plugins/
│── src/
│── App.tsx
│── app.json
│── package.json
│── tsconfig.json
```

## Permisos utilizados

La aplicación solicita:

* Micrófono (`RECORD_AUDIO`) para funciones de voz.

