const stats = [
    { title: "Total Customers", value: "2,450", change: "+12%" },
    { title: "Active Drivers", value: "186", change: "+8%" },
    { title: "Total Rides", value: "8,320", change: "+18%" },
    { title: "Total Revenue", value: "₹4,85,000", change: "+15%" },
];

export default function DashboardOverview() {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">
                    Dashboard Overview
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Welcome to Click Bike Service administration.
                </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                    <div
                        key={stat.title}
                        className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <p className="text-sm text-slate-500">{stat.title}</p>
                        <h2 className="mt-3 text-2xl font-bold text-slate-900">
                            {stat.value}
                        </h2>
                        <p className="mt-2 text-sm font-medium text-emerald-600">
                            {stat.change} from last month
                        </p>
                    </div>
                ))}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">
                    Platform Activity
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                    Your dashboard is ready. Ride analytics and live platform data
                    will be connected in a later step.
                </p>
            </div>
        </div>
    );
}