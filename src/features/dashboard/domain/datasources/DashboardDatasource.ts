import type { DashboardEmployees, DashboardFilters, DashboardSummary, DashboardTasks, DashboardTransactions } from "@/features/dashboard/dashboard";

export abstract class DashboardDatasource {
    abstract getSummary(filters: DashboardFilters): Promise<DashboardSummary>;
    abstract getEmployees(): Promise<DashboardEmployees>;
    abstract getTransactions(filters: DashboardFilters): Promise<DashboardTransactions>;
    abstract getTasks(filters: DashboardFilters): Promise<DashboardTasks>;
}
