import prisma from "./prismaClient.js";

async function logAction({ action, entity, entityId = null, message = null }) {
  try {
    await prisma.log.create({
      data: {
        action,
        entity,
        entityId,
        message,
      },
    });
  } catch (err) {
    console.error('Error guardando log', err);
  }
}

export default logAction;
