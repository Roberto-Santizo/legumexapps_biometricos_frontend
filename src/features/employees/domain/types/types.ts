import { EmployeeLevelSchema, EmployeeListItemSchema } from "@/features/employees/employees";
import type { z } from "zod";

export type Employee = z.infer<typeof EmployeeListItemSchema>;

export type EmployeeListItem = z.infer<typeof EmployeeListItemSchema>;

export type EmployeeLevel = z.infer<typeof EmployeeLevelSchema>;

// Valores del formulario: los niveles llegan como arreglo (checkboxes) o como un solo ID (radios en edición); las fechas vienen de inputs datetime-local
export type EmployeeForm = {
    name: string;
    // Posición del empleado (texto libre); se guarda en last_name
    lastName: string;
    pin: string;
    deptCode: string;
    accLevelIds: string[] | string;
    accStartTime: string;
    accEndTime: string;
    // Fotografía del empleado (jpg, jpeg, png o gif); requerida al crear
    file: File | null;
}

// Body multipart de POST /employees; responde 400 si el PIN ya existe
export type EmployeePayload = {
    name: string;
    // Posición (texto libre, mín. 5 caracteres); enviar position_id responde 400
    lastName: string;
    pin: string;
    deptCode: string;
    accLevelIds: string;
    accStartTime?: string;
    accEndTime?: string;
    file?: File;
}

// Body multipart de PATCH /employees/:id; el backend rechaza el PIN
export type UpdateEmployeePayload = Omit<EmployeePayload, 'pin'>;

export type EmployeesFilters = {
    name?: string;
    pin?: string;
    // El backend guarda la posición del empleado en last_name
    last_name?: string;
    auth_dept_id?: string;
}
