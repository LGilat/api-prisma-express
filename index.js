import express from 'express';
import cors from 'cors';
import logAction from './logs.js';
import "dotenv/config"; // esto carga .env automáticamente
import prisma from "./prismaClient.js";


import { createUserValidator, updateUserValidator } from './validators/users.validators.js';
import { validate } from './middlewares/validate.js';


import { env } from "prisma/config";



const app = express();


const origins = {
  origin: ['http://localhost:5173']
}

app.use(express.json());
app.use(cors(origins));



/* const prisma = new PrismaClient({
  adapter: {
    provider: "sqlite",
    url: env("DATABASE_URL"),
  }
}); */


app.get('/', (req, res) => {
  res.json({ message: 'API funcionando' });
});

//crear el endpoint 
//tomar el body de los headers
//posiblemente validar los resultados 
//ejecutar la query para la creación usuario
// devolver el status
// controlar errores.
app.post('/users', createUserValidator, validate, async (req, res) => {
  try {
    const { email, name, status, notes } = req.body;

    const user = await prisma.user.create({
      data: {
        email,
        name,
        status: status || 'ACTIVE',
        notes,
      },
    });

    await logAction({
      action: 'CREATE_USER',
      entity: 'User',
      entityId: user.id,
      message: `Usuario creado (${user.email})`,
    });

    res.status(201).json(user);

  } catch (error) {
    console.error(error);
    if (error.code === 'P2002') {
      return res.status(409).json({ error: 'El usuario ya existe' });
    }
    res.status(500).json({ error: 'Error creando usuario' });
  }
});


// GET /users
app.get("/users", async (req, res) => {
  try {
    const users = await prisma.user.findMany();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error obteniendo usuarios" });
  }
});


// get /users/:id 
app.get("/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({ where: { id: Number(id) } });
    if (!user) {
      return res.status(404).json({ error: "Usuario no encontrado" });
    }
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error obteniendo usuario" });
  }
})

// endpoint 
// leer el id (parametro) de la url
// obtener el nombre y el email de la cabecera o del cuerpo body 
// actualizar en la base de datos con prisma el usuario (id)
// comprobar si hay errores 
app.put('/users/:id',updateUserValidator, validate, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { email, name, status, notes } = req.body;

    const user = await prisma.user.update({
      where: { id },
      data: {
        email,
        name,
        status,
        notes,
      },
    });

    await logAction({
      action: 'UPDATE_USER',
      entity: 'User',
      entityId: user.id,
      message: `Usuario actualizado (${user.email})`,
    });

    res.json(user);


  } catch (error) {

    console.error(error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.status(500).json({ error: 'Error actualizando usuario' });
  }
});


//crear el endpoint
//leer el id del endpoin 
// eliminar de la base de datos ejecutando la consulta orm
// comprobar excepciones al ejecutar la consulta y comprobar que existe
app.delete('/users/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);

    const user = await prisma.user.delete({
      where: { id },
    });

    await logAction({
      action: 'DELETE_USER',
      entity: 'User',
      entityId: user.id,
      message: `Usuario eliminado (${user.email})`,
    });

    res.json({ message: 'Usuario eliminado', user });
  } catch (error) {
    console.error(error);
    if (error.code === 'P2025') {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }
    res.status(500).json({ error: 'Error eliminando usuario' });
  }
});



app.get('/users/:id/logs', async (req, res) => {
  try {
    const userId = Number(req.params.id);

    const logs = await prisma.log.findMany({
      where: {
        entity: 'User',
        entityId: userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json(logs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error obteniendo logs' });
  }
});

app.get('/debug/logs', async (req, res) => {
  const logs = await prisma.log.findMany();
  res.json(logs);
});





/************************************************************ */

app.listen(3000, () => {
  console.log('Servidor en http://localhost:3000');
});





