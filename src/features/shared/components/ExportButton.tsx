import { Download, Loader2 } from "lucide-react";

type Props = {
    label: string;
    onClick: () => void;
    loading?: boolean;
    format?: string;
}

// Acción secundaria de exportación: el verde sólido queda reservado para la acción primaria ("Crear")
export function ExportButton({ label, onClick, loading = false, format = "XLSX" }: Props) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={loading}
            aria-busy={loading}
            className="group inline-flex cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white py-2 pl-2 pr-4 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:border-slate-300 hover:shadow-md active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:shadow-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:shadow-none dark:hover:border-gray-600 dark:focus-visible:ring-offset-gray-900"
        >
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald-600 text-white transition-colors duration-200 group-hover:bg-emerald-700">
                {loading
                    ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    : <Download className="h-4 w-4" aria-hidden="true" />}
            </span>
            <span>{loading ? 'Exportando…' : label}</span>
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-slate-500 dark:bg-gray-800 dark:text-gray-400">{format}</span>
        </button>
    )
}
