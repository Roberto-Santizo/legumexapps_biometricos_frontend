import { FilterDrawer, Title, useRoles, WorkingOnIt } from "@/features/shared/shared";
import { useSelector } from "react-redux";
import type { RootState } from "@/config/config";
import { FeatureRoles, getHomePath } from "@/features/auth/auth";
import { Building2, CalendarClock, Fingerprint, Images, TriangleAlert, UserX, Users } from "lucide-react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { dashboardRepositoryProvider, formatDay, formatNumber, Panel, PanelError, PanelSkeleton, percentage, StatCard, StatCardSkeleton, TaskList, type DashboardFilters } from "@/features/dashboard/dashboard";

export function Dashboard() {
    const user = useSelector((state: RootState) => state.auth.user)!;
    const { roles, hasRole } = useRoles();
    const homePath = getHomePath(roles);

    // Los roles sin dashboard entran directo a su módulo
    if (homePath !== '/dashboard') return <Navigate to={homePath} replace />

    return (
        <div className="space-y-5">
            <Title title={`Bienvenido, ${user.name}`} subtitle="Plataforma de Biométricos" />
            {/* Los endpoints del dashboard solo están disponibles para admin y rrhh */}
            {hasRole(...FeatureRoles.general) ? <DashboardMetrics /> : <WorkingOnIt />}
        </div>
    )
}

function DashboardMetrics() {
    const [searchParams, setSearchParams] = useSearchParams();
    const filters: DashboardFilters = {
        start_date: searchParams.get('start_date') ?? '',
        end_date: searchParams.get('end_date') ?? ''
    };

    const summary = useQuery({
        queryKey: ['getDashboardSummary', filters],
        queryFn: () => dashboardRepositoryProvider.getSummary(filters)
    });

    const tasks = useQuery({
        queryKey: ['getDashboardTasks', filters],
        queryFn: () => dashboardRepositoryProvider.getTasks(filters)
    });

    // El rango aplicado lo devuelve el backend (por defecto últimos 30 días)
    const range = tasks.data;
    const rangeLabel = range ? `${formatDay(range.start_date, { dateStyle: 'medium' })} – ${formatDay(range.end_date, { dateStyle: 'medium' })}` : 'Últimos 30 días';

    return (
        <div className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <FilterDrawer
                    title="Rango de fechas"
                    fields={[
                        { name: 'start_date', label: 'Fecha de inicio', type: 'date' },
                        { name: 'end_date', label: 'Fecha de fin', type: 'date' },
                    ]}
                    searchParams={searchParams}
                    setSearchParams={setSearchParams}
                />
                <p className="text-sm text-slate-500 dark:text-gray-400">Periodo: <span className="font-medium text-slate-700 dark:text-gray-300">{rangeLabel}</span></p>
            </div>

            {summary.isError && <PanelError message={summary.error.message} />}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {summary.isLoading && [...Array(6)].map((_, index) => <StatCardSkeleton key={index} />)}

                {summary.data && (
                    <>
                        <StatCard primary tone="blue" icon={<Users />} label="Empleados activos" value={formatNumber(summary.data.employees_total)} to="/empleados" />
                        <StatCard
                            primary
                            tone="green"
                            icon={<Fingerprint />}
                            label="Marcajes hoy"
                            value={formatNumber(summary.data.transactions_today)}
                            hint={`${formatNumber(summary.data.employees_marked_today)} empleados marcaron (${percentage(summary.data.employees_marked_today, summary.data.employees_total)}%)`}
                            to="/transacciones-empleados"
                        />
                        <StatCard
                            primary
                            tone={summary.data.tasks_failed > 0 ? 'red' : 'amber'}
                            icon={summary.data.tasks_failed > 0 ? <TriangleAlert /> : <CalendarClock />}
                            label="Tareas pendientes"
                            value={formatNumber(summary.data.tasks_pending)}
                            hint={`${formatNumber(summary.data.tasks_failed)} fallidas`}
                            to="/tareas"
                        />
                        <StatCard icon={<UserX />} label="Bajas en el periodo" value={formatNumber(summary.data.inactive_employees_in_range)} to="/empleados-inactivos" />
                        <StatCard icon={<Building2 />} label="Departamentos" value={formatNumber(summary.data.departments_total)} to="/departamentos" />
                        <StatCard
                            icon={<Images />}
                            label="Fotos registradas"
                            value={formatNumber(summary.data.photos_total)}
                            hint={`${percentage(summary.data.photos_total, summary.data.employees_total)}% de los empleados activos`}
                            to="/fotos"
                        />
                    </>
                )}
            </div>

            {/* Tareas */}
            {tasks.isLoading && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <PanelSkeleton />
                    <PanelSkeleton />
                </div>
            )}
            {tasks.isError && <PanelError message={tasks.error.message} />}
            {tasks.data && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <Panel title="Próximas tareas" subtitle="Pendientes desde hoy" action={<Link to="/tareas" className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">Ver todas</Link>}>
                        <TaskList tasks={tasks.data.upcoming} emptyMessage="No hay tareas pendientes" />
                    </Panel>

                    <Panel title="Últimas tareas fallidas" subtitle="Requieren revisión">
                        <TaskList tasks={tasks.data.recent_failed} emptyMessage="No hay tareas fallidas" showError />
                    </Panel>
                </div>
            )}
        </div>
    )
}
