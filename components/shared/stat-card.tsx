import type { DashboardStat } from "@/types/dashboard";

type StatCardProps = {
    stat: DashboardStat;
};

export default function StatCard({ stat }: StatCardProps) {
    const isPositive = stat.change.startsWith("+");
    const accentClasses = [
        "border-sky-200/80 from-sky-50 to-white",
        "border-teal-200/80 from-teal-50 to-white",
        "border-cyan-200/80 from-cyan-50 to-white",
        "border-emerald-200/80 from-emerald-50 to-white",
    ];
    const accentClass = accentClasses[(stat.id - 1) % accentClasses.length];

    return (
        <div className={`rounded-2xl border bg-gradient-to-br ${accentClass} p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5`}>
            <p className="text-sm text-gray-500">{stat.title}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className={isPositive ? "text-sm text-green-600" : "text-sm text-red-600"}>
                {stat.change}
            </p>
        </div>
    );
}