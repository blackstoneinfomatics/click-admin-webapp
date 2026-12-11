import Sidebar from "./sidebar";
import Header from "./header";

export default function DashboardShell({
    children,
    rightPanel,
}: {
    children: React.ReactNode;
    rightPanel?: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-[#161D2B] text-slate-200">
            <Sidebar />
            <Header />

            {/* Main Content Area */}
            <main className="min-h-screen pt-16 md:pl-64">
                <div className="mx-auto flex max-w-[1600px] gap-6 p-6 lg:p-8">
                    {/* Left/Center Content */}
                    <div className="flex-1 space-y-6">
                        {children}
                    </div>

                    {/* Right Panel (Profile/Actions) */}
                    {rightPanel && (
                        <div className="hidden w-80 flex-shrink-0 space-y-6 xl:block">
                            {rightPanel}
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}