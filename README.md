# 🧠 Rumbo U 🎓 – Plataforma de Entrenamiento Universitario Inteligente

## 🌐 Proyecto en Producción

🔗 **Sitio web:** [https://rumbo-u.pages.dev/](https://rumbo-u.pages.dev/)

---

## 📘 Descripción General

**Rumbo U** es una aplicación web desarrollada con **React + Vite** que utiliza **Supabase** como backend y almacenamiento en la nube, junto con **Tailwind CSS** para el diseño visual.  
Su propósito es **ayudar a los estudiantes universitarios a prepararse para exámenes por materia o simulacros reales**, brindando retroalimentación automática generada por **Google Gemini AI**.

La plataforma permite tanto a **usuarios** como a **administradores** interactuar con el sistema de forma inteligente y automatizada.

---

## ✨ Funcionalidades Principales

### 👨‍🎓 Módulo de Estudiante

- Resolver **exámenes por materia** y **simulacros virtuales o reales**.
- En los **simulacros reales**, el usuario puede **subir fotos o escaneos** de sus respuestas; el sistema las analiza con **Gemini AI**, identifica las respuestas y genera retroalimentación personalizada.
- Visualización de resultados, estadísticas y recomendaciones automáticas.

### 🧑‍💼 Módulo de Administrador

- Subir **archivos PDF o imágenes** con preguntas o bancos de exámenes.
- La IA de **Gemini** extrae automáticamente la información y muestra una vista previa de los datos extraídos.
- Botones de acción para **insertar o cancelar** la carga en la base de datos **Supabase**.
- Gestión de materias, exámenes y usuarios.

### 🤖 Integración con Google Gemini

- Utiliza una **API Key gratuita de Google Gemini** para analizar texto e imágenes.
- La IA realiza **evaluaciones automáticas**, **retroalimentación personalizada** y **extracción inteligente de datos** desde archivos subidos.

---

## 🛠️ Tecnologías Utilizadas

| Categoría      | Tecnología        | Descripción                                                |
| -------------- | ----------------- | ---------------------------------------------------------- |
| **Frontend**   | React + Vite      | Desarrollo rápido y modular del cliente web                |
| **Estilos**    | Tailwind CSS      | Framework de diseño moderno y responsivo                   |
| **Backend**    | Supabase          | Autenticación, base de datos PostgreSQL y almacenamiento   |
| **IA**         | Google Gemini API | Análisis de texto e imágenes, retroalimentación automática |
| **Lenguaje**   | JavaScript (ES6+) | Lenguaje principal de desarrollo                           |
| **Despliegue** | Cloudflare Pages  | Alojamiento en la nube de la aplicación                    |

---

## ⚙️ Instalación y Configuración Local

### 📋 Prerrequisitos

- [Node.js](https://nodejs.org/) (versión LTS)
- [Git](https://git-scm.com/)
- Editor de código (recomendado: Visual Studio Code)

### 🧩 1. Clonar el Repositorio

```bash
git clone https://github.com/
cd linkdelrepositorio
```

### 📦 2. Instalar Dependencias

```bash
npm install
# o con yarn:
# yarn install
```

### 🔐 3. Configurar Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con la siguiente estructura:

```env
VITE_SUPABASE_URL="https://tu-proyecto.supabase.co"
VITE_SUPABASE_KEY="tu-clave-anon-publica"
VITE_GEMINI_API_KEY="tu_api_key_gratuita_de_google_gemini"
```

### 🚀 4. Ejecutar en Modo Desarrollo

```bash
npm run dev
```

Abre tu navegador en [http://localhost:5173](http://localhost:5173).

### 🏗️ 5. Compilar para Producción

```bash
npm run build
```

Los archivos generados estarán en la carpeta `/dist`.

---

## 📂 Estructura del proyecto

```bash
RUMBOU/
├── .firebase/
├── dist/
├── node_modules/
├── public/
├── src/
│   ├── layout/
│   │   └── Layout.jsx
│   ├── pages/
│   │   ├── admin/
│   │   ├── private/
│   │   └── public/
│   ├── store/
│   ├── supabase/
│   ├── utils/
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env
├── .firebaserc
├── .gitignore
├── db-integrador.txt
├── eslint.config.js
├── firebase.json
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

---

## 🤝 Contribuciones

Si deseas colaborar o sugerir mejoras:

1. Haz un fork del proyecto
2. Crea una nueva rama (`git checkout -b feature/nueva-funcionalidad`)
3. Realiza tus cambios
4. Envía un Pull Request 🚀

---

## 🧾 Licencia

Este proyecto fue desarrollado con fines **académicos** como parte del **Proyecto Final del Curso Integrador 1**, y puede ser adaptado para usos educativos o demostrativos.


---

## 🆕 Mejoras incorporadas

- **Dificultades con nombres juveniles:** Modo Chill, Modo Pro y Modo Élite. Los valores internos (`Facil`, `Intermedio`, `Avanzado`) se mantienen para conservar compatibilidad con los registros y filtros existentes.
- **Contraseñas:** el formulario de registro valida un mínimo de 8 y un máximo de 20 caracteres.
- **Test diagnóstico inicial:** al ingresar por primera vez con una cuenta de estudiante, se solicita un test de cinco preguntas. El resultado recomienda un nivel y queda registrado en el navegador por usuario.
- **Medios de pago:** se añadió una pantalla con Yape, Plin y Visa/Mastercard, accesible desde los planes Premium.
- **Aislamiento de lógica:** se creó `src/domain/` para reglas de validación, niveles y evaluación diagnóstica, y `src/services/` para servicios de la aplicación.

### Importante sobre los pagos
La pantalla de medios de pago es una interfaz preparada, pero **no procesa cobros reales todavía**. Para habilitar transacciones se necesita elegir y configurar un proveedor de pagos, credenciales privadas en backend y los datos comerciales/QR de Yape o Plin. No se deben guardar datos de tarjetas directamente en el frontend.

### Carpetas nuevas
```text
src/
├── domain/
│   ├── exams/difficultyLabels.js
│   ├── onboarding/diagnosticTest.js
│   └── validations/passwordRules.js
├── services/
│   └── paymentMethods.js
└── pages/private/
    ├── DiagnosticTest.jsx
    └── PaymentPage.jsx
```
