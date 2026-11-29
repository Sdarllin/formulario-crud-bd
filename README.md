# Formulario con Acceso a Base de Datos (CRUD)

Aplicación web que permite **insertar, consultar, modificar y borrar** registros almacenados en una base de datos relacional (**SQLite**), desarrollada con **Node.js**, **Express**, **HTML5**, **CSS3** y **JavaScript**.

## Estructura del Proyecto

```text
formulario-crud-bd/
├── database.js
├── server.js
├── package.json
├── README.md
├── .gitignore
└── public/
    ├── index.html
    ├── styles.css
    └── app.js
```

## Requisitos Previos

- [Node.js](https://nodejs.org/) (v18 o superior)

## Instalación y Ejecución Local

1. Instalar las dependencias:
   ```bash
   npm install
   ```

2. Iniciar el servidor:
   ```bash
   npm start
   ```

3. Abrir en el navegador:
   ```text
   http://localhost:3000
   ```

## Funcionalidades Implementadas

1. **Insertar registros:** Formulario con validación de campos obligatorios y prevención de correos duplicados (`POST /api/estudiantes`).
2. **Consultar registros:** Listado automático en tabla y barra de búsqueda por nombre, correo o carrera (`GET /api/estudiantes`).
3. **Modificar registros:** Carga de datos existentes en el formulario para edición y actualización (`PUT /api/estudiantes/:id`).
4. **Borrar registros:** Eliminación con cuadro de confirmación (`DELETE /api/estudiantes/:id`).

## Uso de Inteligencia Artificial

Durante el desarrollo de este proyecto se utilizó **Gemini** como herramienta de apoyo para estructurar los endpoints de la API REST, implementar consultas parametrizadas en SQLite y organizar la interfaz del cliente.
