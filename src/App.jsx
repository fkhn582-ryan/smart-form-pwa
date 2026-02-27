export default function App() {
  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md p-6">
        <h1 className="text-2xl font-bold text-indigo-600 mb-8">
          Smart Forms
        </h1>

        <nav className="space-y-4">
          <a
            href="#"
            className="block text-gray-700 font-medium hover:text-indigo-600"
          >
            Dashboard
          </a>
          <a
            href="#"
            className="block text-gray-700 font-medium hover:text-indigo-600"
          >
            Form Builder
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800">Forms</h2>
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
            + New Form
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Forms" value="3" />
          <StatCard title="Active Forms" value="2" />
          <StatCard title="Total Responses" value="0" />
          <StatCard title="Created This Week" value="3" />
        </div>
      </main>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow">
      <p className="text-gray-500 text-sm mb-2">{title}</p>
      <p className="text-3xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
