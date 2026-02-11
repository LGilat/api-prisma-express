import { body } from "express-validator";

export const createUserValidator = [
  body("email")
    .exists().withMessage("El email es obligatorio")
    .isEmail().withMessage("El email no tiene formato válido"),

  body("name")
    .optional()
    .isString().withMessage("El nombre debe ser texto")
    .isLength({ min: 2, max: 50 })
    .withMessage("El nombre debe tener entre 2 y 50 caracteres"),

    // STATUS
  body("status")
    .exists().withMessage("El status es obligatorio")
    .isString().withMessage("El status debe ser texto")
    .isLength({ min: 3, max: 20 })
    .withMessage("El status debe tener entre 3 y 20 caracteres"),

  // NOTES
  body("notes")
    .optional()
    .isString().withMessage("Las notas deben ser texto")
    .isLength({ max: 500 })
    .withMessage("Las notas no pueden superar los 500 caracteres"),
];


export const updateUserValidator = [
  body("email")
    .optional()
    .isEmail().withMessage("Formato de email inválido"),

  body("name")
    .optional()
    .isString()
    .isLength({ min: 2, max: 50 }),

  body("status")
    .optional()
    .isIn(["ACTIVE", "INACTIVE", "BLOCKED"]),

  body("notes")
    .optional()
    .isString()
    .isLength({ max: 500 }),
];
