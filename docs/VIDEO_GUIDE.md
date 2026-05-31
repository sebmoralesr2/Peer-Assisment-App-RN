# Guía De Videos Para La Entrega Final

Esta guía organiza los seis videos solicitados. Antes de grabar, abrir el
proyecto en Visual Studio Code y tener disponible el simulador o dispositivo
para las demostraciones funcionales.

## 1. Demo De Gestión Académica

### Mostrar En Pantalla

- Aplicación ejecutándose con un usuario docente.
- Registro y verificación de un usuario.
- Inicio de sesión como docente.
- Botón `Subir CSV de grupos`.
- Selección y procesamiento del archivo CSV.
- Opción `Mis Cursos`.
- Curso, grupos y estudiantes creados.

### Guion

> Esta es Peer Assessment App RN. Primero muestro el registro, la verificación
> del correo y el inicio de sesión. Al ingresar como docente aparecen las
> acciones académicas. Desde Subir CSV de grupos selecciono un archivo con los
> estudiantes. La aplicación procesa el archivo y crea los cursos, grupos,
> matrículas y miembros de grupo. Finalmente entro a Mis Cursos para verificar
> que los grupos y estudiantes quedaron registrados.

### Archivos De Apoyo

- `src/features/auth/presentation/screens/RegisterScreen.tsx`
- `src/features/auth/presentation/screens/VerifyEmailScreen.tsx`
- `src/features/home/presentation/screens/UploadCsvScreen.tsx`
- `src/features/home/data/repositories/HomeRepositoryImpl.ts`

## 2. Demo De Evaluación Y Reportes

### Mostrar En Pantalla

- Inicio de sesión como docente.
- Creación de una evaluación para un curso.
- Inicio de sesión como estudiante.
- Evaluación de todos los compañeros.
- Envío de respuestas.
- Consulta y publicación de resultados desde el rol docente.
- Visualización de la calificación publicada desde el rol estudiante.

### Guion

> Ahora muestro el flujo de evaluación. El docente crea una evaluación para un
> curso y define su periodo de vigencia. Después ingreso como estudiante, abro
> la evaluación activa y califico a cada compañero en compromiso, puntualidad,
> calidad de trabajo y convivencia. Cuando todos los compañeros tienen
> respuesta, envío la evaluación. Desde el rol docente consulto los resultados,
> reviso los promedios y los publico. Finalmente regreso al rol estudiante para
> verificar la calificación publicada.

### Archivos De Apoyo

- `src/features/assessments/presentation/screens/CreateAssessmentScreen.tsx`
- `src/features/assessments/presentation/screens/StudentAssessmentScreen.tsx`
- `src/features/assessments/presentation/screens/TeacherAssessmentResultsScreen.tsx`
- `src/features/assessments/data/repositories/AssessmentsRepositoryImpl.ts`

## 3. Pruebas De Widgets

### Mostrar En Pantalla

Abrir:

- `__tests__/components/AuthInput.test.tsx`
- `__tests__/components/CommonWidgets.test.tsx`
- `__tests__/components/HomeCards.test.tsx`

Ejecutar:

```bash
npm test -- __tests__/components --runInBand
```

### Guion

> Estas son las pruebas de widgets reutilizables. Uso React Test Renderer para
> renderizar los componentes de forma aislada. En AuthInput valido la captura de
> texto y la visibilidad de contraseña. En CommonWidgets valido etiquetas,
> botones, acciones y estado de carga. En HomeCards pruebo tarjetas de
> estudiantes, docentes, grupos expandibles y resultados publicados. Las
> dependencias nativas se reemplazan con mocks definidos en jest.setup.ts. Al
> ejecutar la carpeta components se observa que todas las pruebas pasan.

### Archivo De Mocks

- `jest.setup.ts`

## 4. Pruebas De Integración

### Mostrar En Pantalla

Abrir:

- `__tests__/integration/academicEvaluation.integration.test.ts`

Ejecutar:

```bash
npm test -- __tests__/integration --runInBand
```

### Guion

> Esta prueba de integración recorre el flujo académico y de evaluación usando
> un cliente HTTP mockeado. La prueba procesa un CSV, crea cursos y grupos, crea
> una evaluación, consulta grupos y compañeros del estudiante, carga una
> evaluación activa, envía respuestas, calcula promedios, publica resultados y
> consulta la calificación publicada. El mock de apiClient evita depender del
> backend real, pero permite verificar la integración entre casos de uso,
> repositorios, datasources y cliente HTTP.

## 5. Implementación De Caché

### Mostrar En Pantalla

Abrir:

- `src/core/storage/storage.ts`
- `src/features/auth/presentation/store/authStore.ts`
- `App.tsx`
- `__tests__/unit/authStore.cache.test.ts`

Ejecutar:

```bash
npm test -- __tests__/unit/authStore.cache.test.ts --runInBand
```

### Guion

> La aplicación utiliza AsyncStorage como caché local para conservar la sesión.
> El wrapper storage encapsula las operaciones set, get y remove. Cuando el
> usuario inicia sesión, setUser guarda el objeto serializado con la llave
> auth_user. Cuando la aplicación inicia, App ejecuta loadUserFromStorage y
> restaura la sesión. Al cerrar sesión, logout elimina la llave y limpia el
> usuario del store. La suite valida escritura, lectura e invalidación del
> caché.

## 6. Revisión De Arquitectura Limpia

### Mostrar En Pantalla

Recorrer las carpetas:

- `src/features/auth`
- `src/features/home`
- `src/features/assessments`
- `src/core`
- `src/shared`

Mostrar como ejemplo:

- `src/features/assessments/domain/usecases/CreateAssessmentUseCase.ts`
- `src/features/assessments/domain/repositories/AssessmentsRepository.ts`
- `src/features/assessments/data/repositories/AssessmentsRepositoryImpl.ts`
- `src/features/assessments/data/datasources/AssessmentsRemoteDataSource.ts`
- `src/features/assessments/presentation/screens/CreateAssessmentScreen.tsx`

### Guion

> El proyecto está organizado con un enfoque inspirado en arquitectura limpia.
> En domain se encuentran las entidades, contratos de repositorios y casos de
> uso. Esta capa expresa las operaciones del negocio sin conocer detalles de
> interfaz o red. En data están los datasources remotos y las implementaciones
> de repositorios que conectan los contratos con la API. En presentation están
> las pantallas, componentes y stores. Core contiene utilidades transversales,
> como cliente HTTP, almacenamiento local y constantes. Shared contiene
> componentes reutilizables. Esta separación facilita el mantenimiento y
> permite reemplazar dependencias reales por mocks durante las pruebas.

## Verificación Final

Ejecutar antes de entregar:

```bash
npm test -- --runInBand
npm run lint
```

Después de subir los videos a YouTube:

1. Reemplazar cada `PENDIENTE` en `README.md`.
2. Abrir cada enlace desde GitHub y confirmar que funcione.
3. Integrar la versión final en el branch `main`.
4. Entregar el enlace del repositorio.
