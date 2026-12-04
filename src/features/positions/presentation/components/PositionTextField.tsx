import { useId } from "react";
import { useQuery } from "@tanstack/react-query";
import type { FieldValues, Path, RegisterOptions, UseFormRegister } from "react-hook-form";
import { positionsRepositoryProvider } from "@/features/positions/positions";

// El catálogo se carga completo para sugerencias; el backend no expone un endpoint sin paginar
const CATALOG_LIMIT = 1000;

// Mínimo que exige el backend para la posición (se guarda en last_name del empleado)
export const POSITION_MIN_LENGTH = 5;

type Props<T extends FieldValues> = {
  name: Path<T>;
  register: UseFormRegister<T>;
  errorMessage?: string;
  // En edición de tareas el valor vacío mantiene la posición actual
  optional?: boolean;
  placeholder?: string;
}

// La posición es texto libre; el catálogo /position solo sugiere valores (el backend no valida que exista)
export function PositionTextField<T extends FieldValues>({ name, register, errorMessage, optional = false, placeholder = 'Ej. POS-001' }: Props<T>) {
  const listId = useId();

  const { data: positions = [] } = useQuery({
    queryKey: ['getPositions', 'catalog'],
    queryFn: () => positionsRepositoryProvider.getPositions(0, CATALOG_LIMIT),
    select: (response) => response.data
  });

  const validation = {
    validate: (value: unknown) => {
      const text = String(value ?? '').trim();
      if (!text) return optional || 'La posición es requerida';
      return text.length >= POSITION_MIN_LENGTH || `La posición debe tener al menos ${POSITION_MIN_LENGTH} caracteres`;
    }
  } as RegisterOptions<T, Path<T>>;

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor={name}>
        Posición {optional && <span className="font-normal text-gray-400 dark:text-gray-500">(vacío mantiene la actual)</span>}
      </label>

      <input
        {...register(name, validation)}
        id={name}
        type="text"
        list={listId}
        placeholder={placeholder}
        autoComplete="off"
        aria-invalid={!!errorMessage}
        className={errorMessage ? 'text_form_field_error' : 'text_form_field'}
      />

      <datalist id={listId}>
        {positions.map(position => (
          <option key={position.id} value={position.code}>{position.name}</option>
        ))}
      </datalist>

      <p className="text-red-400 text-xs">{errorMessage}</p>
    </div>
  )
}
