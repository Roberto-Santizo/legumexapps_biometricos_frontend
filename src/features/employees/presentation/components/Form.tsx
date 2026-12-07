import { LoadingData, SearchSelectFormField, TextFormField, type SelectOption } from "@/features/shared/shared";
import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { departmentsRepositoryProvider } from "@/features/departments/departments";
import { accessLevelsRepositoryProvider } from "@/features/access-levels/access-levels";
import { PositionTextField } from "@/features/positions/positions";
import { AccessLevelsFormField, type EmployeeForm } from "@/features/employees/employees";

// Los catálogos se usan completos en los selectores; el backend no expone un endpoint sin paginar
const CATALOG_LIMIT = 1000;

// Los departamentos se buscan por nombre en el backend en lugar de cargar el catálogo completo
const DEPARTMENTS_SEARCH_LIMIT = 20;

const searchDepartments = async (name: string): Promise<SelectOption[]> => {
  const { data } = await departmentsRepositoryProvider.getDepartments(0, DEPARTMENTS_SEARCH_LIMIT, { name });
  return data.map(department => ({ value: department.code, label: `${department.name} (${department.code})` }));
}

type Props = {
  register: UseFormRegister<EmployeeForm>;
  control: Control<EmployeeForm>;
  errors: FieldErrors<EmployeeForm>;
  isEdit?: boolean;
  // Etiqueta del departamento actual en edición, puede no estar en la primera página de la búsqueda
  currentDepartment?: string;
}

export function Form({ register, control, errors, isEdit = false, currentDepartment }: Props) {
  const { data: levels } = useQuery({
    queryKey: ['getAccessLevels', 'catalog'],
    queryFn: () => accessLevelsRepositoryProvider.getAccessLevels(0, CATALOG_LIMIT),
    select: (response) => response.data
  });

  if (!levels) return <LoadingData />

  return (
    <>
      <TextFormField<EmployeeForm>
        label="Nombres"
        name="name"
        placeholder="Nombres del empleado"
        register={register}
        type="text"
        validation={{
          required: 'El nombre es requerido',
          minLength: { value: 10, message: 'El nombre debe tener al menos 10 caracteres' }
        }}
        errorMessage={errors.name?.message}
      />

      {/* La posición se guarda en last_name (campo "apellidos" de ZKBioAccess) */}
      <PositionTextField<EmployeeForm> name="lastName" register={register} errorMessage={errors.lastName?.message} />

      <TextFormField<EmployeeForm>
        label={isEdit ? "PIN (no editable)" : "Código del empleado"}
        name="pin"
        placeholder="Código del empleado"
        register={register}
        type="text"
        readOnly={isEdit}
        validation={{
          required: 'El PIN es requerido',
          minLength: { value: 5, message: 'El PIN debe tener al menos 5 caracteres' }
        }}
        errorMessage={errors.pin?.message}
      />

      <SearchSelectFormField<EmployeeForm>
        label="Departamento"
        name="deptCode"
        control={control}
        queryKey="getDepartments"
        fetchOptions={searchDepartments}
        placeholder="Buscar departamento por nombre"
        emptyMessage="No se encontraron departamentos"
        initialLabel={currentDepartment}
        validation={{ required: 'Seleccione un departamento' }}
        errorMessage={errors.deptCode?.message}
      />

      <AccessLevelsFormField register={register} levels={levels} single={isEdit} errorMessage={errors.accLevelIds?.message} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextFormField<EmployeeForm>
          label="Inicio de vigencia (opcional)"
          name="accStartTime"
          placeholder=""
          register={register}
          type="datetime-local"
          validation={{}}
          errorMessage={errors.accStartTime?.message}
        />

        <TextFormField<EmployeeForm>
          label="Fin de vigencia (opcional)"
          name="accEndTime"
          placeholder=""
          register={register}
          type="datetime-local"
          validation={{
            validate: (end, { accStartTime }) =>
              !end || !accStartTime || end > accStartTime || 'El fin debe ser posterior al inicio'
          }}
          errorMessage={errors.accEndTime?.message}
        />
      </div>
    </>
  )
}
