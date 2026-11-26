import StatCard from "@/components/shared/stat-card";
import { dashboardStats } from "@/lib/mock-data/dashboard";

export default function DashboardPage() {
  return (
    <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2 lg:grid-cols-4">
      {dashboardStats.map((stat) => (
        <StatCard key={stat.id} stat={stat} />
      ))}
    </div>
  );
}