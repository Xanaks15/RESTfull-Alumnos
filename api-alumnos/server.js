const express = require("express");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");
const cors = require("cors");
const app = express();

//Habilitar CORS
app.use(cors());
// Habilitar JSON
app.use(express.json());

// Estructura básica de alumnos
let alumnos = [
    { id: 1, nombre: "Ana López", matricula: "A123", correo: "ana@correo.com" },
    { id: 2, nombre: "Luis Pérez", matricula: "B456", correo: "luis@correo.com" }
];

// ➢ Obtener alumnos (GET)
app.get("/alumnos", (req, res) => {
    res.status(200).json(alumnos);
});

// ➢ Obtener un alumno por ID (GET by ID)
app.get("/alumnos/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const alumno = alumnos.find(a => a.id === id);

    if (!alumno) {
        return res.status(404).json({ mensaje: "Alumno no encontrado" });
    }

    res.status(200).json(alumno);
});


// ➢ Crear un alumno (POST)
app.post("/alumnos", (req, res) => {
    const { nombre, matricula, correo } = req.body;

    if (!nombre || !matricula || !correo) {
        return res.status(400).json({ mensaje: "Datos incompletos" });
    }

    const nuevoAlumno = {
        id: alumnos.length ? Math.max(...alumnos.map(a => a.id)) + 1 : 1,
        nombre,
        matricula,
        correo
    };

    alumnos.push(nuevoAlumno);
    res.status(201).json(nuevoAlumno);
});

// ➢ Actualizar un alumno (PUT)
app.put("/alumnos/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const alumno = alumnos.find(a => a.id === id);

    if (!alumno) {
        return res.status(404).json({ mensaje: "Alumno no encontrado" });
    }

    const { nombre, matricula, correo } = req.body;

    alumno.nombre = nombre ?? alumno.nombre;
    alumno.matricula = matricula ?? alumno.matricula;
    alumno.correo = correo ?? alumno.correo;

    res.status(200).json(alumno);
});

// ➢ Eliminar un alumno (DELETE)
app.delete("/alumnos/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const index = alumnos.findIndex(a => a.id === id);

    if (index === -1) {
        return res.status(404).json({ mensaje: "Alumno no encontrado" });
    }

    alumnos.splice(index, 1);
    res.status(200).json({ mensaje: "Alumno eliminado correctamente" });
});

// Cargar YAML de Swagger
const swaggerDocument = YAML.load("./api-alumnos.yaml");


// Swagger UI local
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Arranque del servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Swagger disponible en http://localhost:${PORT}/docs`);
});
