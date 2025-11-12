import React, { useState, useEffect, useCallback } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import ProjectDetail from "./ProjectDetail";
import Badge from "./ui/Badge";
import { api } from "../utils/api";

const statuses = ["All", "Active", "Pending", "Completed", "Archived"];

const ProjectTable = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize] = useState(5);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page,
        pageSize,
        ...(search ? { q: search } : {}),
        ...(statusFilter !== "All" ? { status: statusFilter } : {}),
      });

      const data = await api(`/projects?${params.toString()}`);
      setProjects(data.projects);
      setTotalPages(data.totalPages);
    } catch (err) {
      setError(err.message || "Failed to fetch projects");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, statusFilter]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleSelect = async (project) => {
    setLoadingDetail(true);
    setError("");
    try {
      const fullProject = await api(`/projects/${project.id}`);
      setSelectedProject(fullProject);
    } catch (err) {
      setError(err.message || "Failed to fetch project details");
      setSelectedProject(null);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleApprove = async (projectId) => {
    try {
      const result = await api(`/projects/${projectId}/approve`, {
        method: "POST",
      });
      setProjects((prevProjects) =>
        prevProjects.map((p) => (p.id === projectId ? result.project : p))
      );
      setSelectedProject(null);
      await fetchProjects();
    } catch (err) {
      setError(err.message || "Failed to approve project");
    }
  };

  const handleCloseDetail = () => {
    setSelectedProject(null);
  };

  return (
    <div
      className="flex flex-col items-center justify-center w-full"
      style={{ marginTop: "32px" }}
    >
      <div className="flex flex-col gap-6 max-w-7xl w-full px-6">
        <h2 className="text-2xl text-gray-900 dark:text-slate-200 font-semibold">
          Projects
        </h2>


        <div className="flex flex-wrap gap-3 items-center justify-center">

          <div className="flex items-center gap-3 w-full max-w-sm bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 px-4 h-11">

            <Search className="w-5 h-5 text-gray-400" />

            <input
              type="text"
              placeholder="Search projects..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="flex-1 bg-transparent text-gray-900 dark:text-slate-200 focus:outline-none placeholder:text-gray-400"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-11 rounded-xl bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-200 border border-gray-200 dark:border-slate-700 shadow-sm px-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center">
            <div className="w-10 h-10 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          </div>
        ) : error ? (
          <div className="flex items-center justify-center text-red-500">
            {error}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex items-center justify-center text-gray-500 dark:text-slate-400">
            No projects found
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {/* Table Header */}
            <div className="hidden md:grid md:grid-cols-4 gap-4 rounded-xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm">
              <div className="flex items-center justify-center text-gray-700 dark:text-slate-300 font-medium text-sm">
                Name
              </div>
              <div className="flex items-center justify-center text-gray-700 dark:text-slate-300 font-medium text-sm">
                Manager
              </div>
              <div className="flex items-center justify-center text-gray-700 dark:text-slate-300 font-medium text-sm">
                Status
              </div>
              <div className="flex items-center justify-center text-gray-700 dark:text-slate-300 font-medium text-sm">
                Budget
              </div>
            </div>

            {projects.map((p) => (
              <div
                key={p.id}
                onClick={() => handleSelect(p)}
                className="grid md:grid-cols-4 gap-4 rounded-xl bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm hover:shadow-md hover:shadow-indigo-500/5 hover:border-indigo-300 dark:hover:border-indigo-600 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <div className="flex items-center justify-center text-gray-900 dark:text-white font-medium">
                  {p.name}
                </div>
                <div className="flex items-center justify-center text-gray-600 dark:text-slate-400">
                  {p.manager}
                </div>
                <div className="flex items-center justify-center">
                  <Badge variant={p.status}>{p.status}</Badge>
                </div>
                <div className="flex items-center justify-center text-gray-900 dark:text-white font-medium">
                  ${p.budget.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex justify-center items-center gap-3">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-700 shadow-sm hover:bg-gray-50 dark:hover:bg-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-gray-700 dark:text-slate-300 font-medium">
              {page} / {totalPages}
            </span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-slate-800 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-700 shadow-sm hover:bg-gray-50 dark:hover:bg-slate-700 hover:border-indigo-300 dark:hover:border-indigo-600 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {loadingDetail ? (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="flex flex-col items-center justify-center gap-4 bg-white dark:bg-slate-800 rounded-2xl shadow-lg">
            <div className="w-10 h-10 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
            <p className="text-slate-600 dark:text-slate-400">
              Loading project details...
            </p>
          </div>
        </div>
      ) : selectedProject ? (
        <ProjectDetail
          project={selectedProject}
          onClose={handleCloseDetail}
          onApprove={handleApprove}
        />
      ) : null}
    </div>
  );
};

export default ProjectTable;
