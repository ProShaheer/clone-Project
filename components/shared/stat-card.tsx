import type { DashboardStat } from "@/types/dashboard";

type StatCardProps = {
    stat: DashboardStat;
};

export default function StatCard({ stat }: StatCardProps) {
    const isPositive = stat.change.startsWith("+");
    return (
        <div className="rounded-lg border p-4">
            <p className="text-sm text-gray-500">{stat.title}</p>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className={isPositive ? "text-sm text-green-600" : "text-sm text-red-600"}>
                {stat.change}
            </p>
        </div>
    );
}