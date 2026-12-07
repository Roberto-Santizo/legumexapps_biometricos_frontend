import { z } from "zod";
import { PaginatedResponseSchema } from "@/features/shared/shared";

// GET /position y GET /position/:id; el catálogo ya no está ligado a empleados (la posición del empleado es texto libre en last_name)
export const PositionSchema = z.object({
    id: z.string(),
    code: z.string(),
    name: z.string(),
    createdBy: z.string().nullish(),
    updatedBy: z.string().nullish()
});

export const PositionsSchema = PaginatedResponseSchema(PositionSchema);

// POST y PATCH /position devuelven la entidad completa; solo se usan los datos de identificación
export const PositionEntitySchema = z.object({
    id: z.string(),
    code: z.string(),
    name: z.string()
});

// POST /position/uploadPositions devuelve el mensaje con la cantidad creada y las posiciones creadas
export const PositionUploadResponseSchema = z.object({
    message: z.string(),
    data: z.array(PositionEntitySchema)
});
