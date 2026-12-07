import { useQuery } from "@tanstack/react-query";
import { departmentsRepositoryProvider } from "@/features/departments/departments";
import { accessLevelsRepositoryProvider } from "@/features/access-levels/access-levels";

// Los catálogos se usan completos en los selectores; el backend no expone un endpoint sin paginar
const CATALOG_LIMIT = 1000;

// Comparte la caché con el formulario de empleados
export function useAccessLevelsCatalog() {
  const { data: levels } = useQuery({
    queryKey: ['getAccessLevels', 'catalog'],
    queryFn: () => accessLevelsRepositoryProvider.getAccessLevels(0, CATALOG_LIMIT),
    select: (response) => response.data
  });

  return levels;
}

export function useTaskCatalogs() {
  const { data: departments } = useQuery({
    queryKey: ['getDepartments', 'catalog'],
    queryFn: () => departmentsRepositoryProvider.getDepartments(0, CATALOG_LIMIT),
    select: (response) => response.data
  });

  const levels = useAccessLevelsCatalog();

  return { departments, levels };
}
