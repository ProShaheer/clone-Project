import StatCard from "@/components/shared/stat-card";
import { dashboardStats } from "@/lib/mock-data/dashboard";
import { tasks } from "@/lib/mock-data/tasks";

export default function DashboardPage() {
  const completedTasks = tasks.filter((task) => task.completed).length;

  const pendingTasks = tasks.filter((task) => !task.completed).length;

  const completionRate = tasks.length === 0
    ? 0
    : Math.round((completedTasks / tasks.length) * 100);
  return (
    <div className="space-y-6 p-6">


      <div>
        <h2 className="text-2xl font-bold text-indigo-900">
          Dashboard Overview
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          Welcome back! Here's what's happening with your workspace.
        </p>
      </div>


      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {dashboardStats.map((stat) => (
          <StatCard key={stat.id} stat={stat} />
        ))}
      </div>


      <section className="rounded-xl border bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-lg font-semibold">
            Recent Tasks
          </h3>

          <span className="text-sm text-blue-500">
            {tasks.length} tasks
          </span>
        </div>

        <div className="space-y-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between border-b pb-4 last:border-0"
            >
              <div>
                <p className="font-medium text-gray-800">
                  {task.title}
                </p>

                <p className="text-sm text-gray-500">
                  {task.completed ? "Completed" : "Pending"}
                </p>
              </div>

              <span className="rounded-full bg-gray-100 px-3 py-1 text-xs capitalize">
                {task.priority}
              </span>
            </div>
          ))}
        </div>
      </section>


     
      <section className="rounded-xl border bg-white p-6">
        <h3 className="mb-5 text-lg font-semibold">
          Task Analytics
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-lg bg-blue-50 p-4">
            <p className="text-sm text-blue-500">
              Total Tasks
            </p>
            <h4 className="mt-2 text-2xl font-bold">
              {tasks.length}
            </h4>
          </div>

          <div className="rounded-lg bg-blue-50 p-4">
            <p className="text-sm text-blue-500">
              Completed Tasks
            </p>
            <h4 className="mt-2 text-2xl font-bold text-green-600">
              {completedTasks}
            </h4>
          </div>

          <div className="rounded-lg bg-blue-50 p-4">
            <p className="text-sm text-blue-500">
              Pending Tasks
            </p>
            <h4 className="mt-2 text-2xl font-bold text-orange-600">
              {pendingTasks}
            </h4>
          </div>

        </div>

        <div className="mt-6">
          <div className="mb-2 flex justify-between text-sm">
            <span className="font-medium text-blue-500">Completion Rate</span>
            <span className="text-blue-500">{completionRate}%</span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-green-100">
            <div
              className="h-full rounded-full bg-green-500 transition-all"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </section>



    </div>
  );
}
