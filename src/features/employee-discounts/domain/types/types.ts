import { EmployeeDiscountSchema } from "@/features/employee-discounts/employee-discounts";
import type { z } from "zod";

export type EmployeeDiscount = z.infer<typeof EmployeeDiscountSchema>;

// Valores del formulario; el input numérico se maneja como texto y se convierte al enviar
export type EmployeeDiscountForm = {
    code: string;
    amount: string;
    date: string;
    // '1' | '2'; vacío hasta que se elige planta
    place: string;
}

// Body JSON de POST /discounts y PATCH /discounts/:id; al backend solo viaja el PIN del empleado
export type EmployeeDiscountPayload = {
    code: string;
    amount: number;
    // YYYY-MM-DD; si se omite el backend usa la fecha actual
    date?: string;
    // 1 = Planta Tejar, 2 = Planta Parramos
    place: number;
}

export type EmployeeDiscountsFilters = {
    // Búsqueda parcial por PIN
    code?: string;
    // 'YYYY-MM-DD', rango 'desde,hasta' o fecha ISO
    date?: string;
    // 1 = Planta Tejar, 2 = Planta Parramos
    place?: string;
}

// Body de POST /discounts/report; el rango no puede superar una semana
export type DiscountsReportPayload = {
    start_date: string;
    end_date: string;
    // Si se omite incluye todas las plantas
    place?: number;
}

// Valores del formulario de reporte; place vacío = todas las plantas
export type DiscountsReportFormValues = {
    start_date: string;
    end_date: string;
    place: string;
}
