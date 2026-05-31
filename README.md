# Peer Assessment App RN

Aplicación móvil desarrollada en React Native para gestionar evaluaciones entre
compañeros de trabajo académico. Permite organizar cursos y grupos, registrar
estudiantes mediante archivos CSV, crear evaluaciones de pares y publicar
resultados.

## Descripción

El propósito de la aplicación es facilitar la evaluación del desempeño de los
integrantes de un grupo. La plataforma separa los flujos de acuerdo con el rol
autenticado:

- **Docente:** carga archivos CSV, crea cursos y grupos, consulta estudiantes,
  crea evaluaciones y publica resultados.
- **Estudiante:** consulta sus grupos, identifica compañeros, responde
  evaluaciones activas y revisa calificaciones publicadas.

El alcance incluye autenticación, persistencia local de sesión, gestión
académica, evaluación de pares y consulta de reportes. La aplicación consume una
API remota para almacenar y consultar los datos.

## Funcionalidades Principales

- Registro, verificación e inicio de sesión de usuarios.
- Manejo de roles de docente y estudiante.
- Procesamiento de archivos CSV para crear cursos, grupos y registros de
  estudiantes.
- Consulta de grupos y compañeros asignados.
- Creación de evaluaciones por parte del docente.
- Evaluación de compañeros según compromiso, puntualidad, calidad de trabajo y
  convivencia.
- Consolidación y publicación de promedios.
- Consulta de resultados publicados.
- Persistencia de la sesión mediante caché local.

## Arquitectura

El proyecto sigue un enfoque inspirado en arquitectura limpia:

- `src/features/*/domain`: entidades, contratos de repositorios y casos de uso.
- `src/features/*/data`: datasources remotos e implementaciones de repositorios.
- `src/features/*/presentation`: pantallas, componentes y store de estado.
- `src/core`: utilidades compartidas, cliente HTTP, almacenamiento local y
  constantes.
- `src/shared`: componentes reutilizables.

Las pantallas dependen de casos de uso. Los casos de uso dependen de contratos de
repositorios y las implementaciones conectan con los datasources remotos. Esta
separación permite probar la lógica con mocks sin realizar solicitudes reales.

## Caché Local

La sesión autenticada se almacena con `AsyncStorage` usando la llave
`auth_user`.

- **Escritura:** `setUser` serializa y guarda el usuario después del login.
- **Lectura:** `loadUserFromStorage` restaura la sesión al iniciar la app.
- **Invalidación:** `logout` elimina `auth_user` y limpia el usuario del store.

El caché conserva únicamente la sesión necesaria para mantener autenticado al
usuario. Los datos académicos se consultan nuevamente al cargar las pantallas.

## Pruebas

Las pruebas utilizan Jest, React Test Renderer y mocks para aislar dependencias
nativas y solicitudes HTTP.

```bash
npm install
npm test -- --runInBand
```

Para ejecutar cada grupo por separado:

```bash
npm test -- __tests__/components --runInBand
npm test -- __tests__/integration --runInBand
npm test -- __tests__/flow --runInBand
npm test -- __tests__/unit --runInBand
```

Cobertura funcional incluida:

- Widgets de autenticación, botones, etiquetas y tarjetas principales.
- Flujo de login con validaciones y mock del cliente HTTP.
- Procesamiento CSV, consulta de grupos, creación de evaluación, envío de
  respuestas y publicación de resultados con cliente HTTP mockeado.
- Casos unitarios para roles, login y caché de sesión.

## Videos

Reemplazar cada marcador `PENDIENTE` con el enlace público o no listado de
YouTube antes de entregar:

| Video | Enlace |
| --- | --- |
| Demo de gestión académica | PENDIENTE |
| Demo de evaluación y reportes | PENDIENTE |
| Pruebas de widgets con mocks | PENDIENTE |
| Pruebas de integración con cliente HTTP mock | PENDIENTE |
| Implementación de caché | PENDIENTE |
| Revisión de arquitectura limpia | PENDIENTE |

La secuencia sugerida para grabar cada video está disponible en
[`docs/VIDEO_GUIDE.md`](docs/VIDEO_GUIDE.md).

## Ejecución De La Aplicación

Iniciar Metro:

```bash
npm start
```

Ejecutar la aplicación en Android:

```bash
npm run android
```

Ejecutar la aplicación en iOS:

```bash
bundle install
bundle exec pod install --project-directory=ios
npm run ios
```

## Verificación

Antes de entregar:

```bash
npm test -- --runInBand
npm run lint
```

El branch `main` debe contener la versión final y funcional de la aplicación,
incluyendo este README con todos los enlaces actualizados.
