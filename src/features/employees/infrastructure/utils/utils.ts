import type { EmployeeForm, EmployeePayload, UpdateEmployeePayload } from "@/features/employees/employees";

// datetime-local entrega "YYYY-MM-DDTHH:mm"; ZKBioAccess espera "YYYY-MM-DD HH:mm:ss"
const toZkDateTime = (value: string) => {
    if (!value) return undefined;
    const [date, time] = value.split('T');
    return `${date} ${time.length === 5 ? `${time}:00` : time}`;
}

export const toEmployeePayload = (form: EmployeeForm): EmployeePayload => ({
    name: form.name.trim(),
    lastName: form.lastName.trim(),
    pin: form.pin.trim(),
    deptCode: form.deptCode,
    accLevelIds: [form.accLevelIds].flat().join(','),
    accStartTime: toZkDateTime(form.accStartTime),
    accEndTime: toZkDateTime(form.accEndTime),
    file: form.file ?? undefined
});

// PATCH /employees/:id rechaza el PIN como propiedad no permitida
export const toUpdateEmployeePayload = (form: EmployeeForm): UpdateEmployeePayload => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { pin, ...payload } = toEmployeePayload(form);
    return payload;
}

// last_name guarda la posición, así que el nombre mostrado es solo `name`
export const employeeFullName = (employee: { name: string }) => employee.name;

// Posición del empleado: last_name (position es el mismo valor, se conserva por compatibilidad)
export const employeePosition = (employee: { last_name?: string | null; position?: string | null }) =>
    employee.last_name || employee.position || null;

export const emptyEmployeeForm: EmployeeForm = {
    name: '',
    lastName: '',
    pin: '',
    deptCode: '',
    accLevelIds: [],
    accStartTime: '',
    accEndTime: '',
    file: null
};
