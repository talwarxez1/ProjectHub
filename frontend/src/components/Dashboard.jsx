import ProjectTable from './ProjectTable';
import Navbar from './Navbar';

export default function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 flex flex-col">
      <div style={{ height: '24px' }}></div>
      <Navbar />
      <main className="flex-1 flex flex-col">
        <ProjectTable />
      </main>
    </div>
  );
}