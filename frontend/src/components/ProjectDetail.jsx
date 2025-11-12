import React from 'react';
import { X, Calendar, DollarSign, Users, AlertTriangle } from 'lucide-react';
import Badge from './ui/Badge';
import Button from './ui/Button';
import JsonTree from './JsonTree';
import { useAuth } from '../contexts/AuthContext';

const ProjectDetail = ({ project, onClose, onApprove }) => {
  const { user } = useAuth();

  if (!project) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-800 rounded-l shadow-xl border border-slate-200 dark:border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="m-6 md:m-10 bg-slate-50/60 dark:bg-slate-900/40 rounded-xl p-6 md:p-10 shadow-inner">

          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex flex-col gap-3 flex-1">
              <div className="flex items-center gap-3">
                <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">
                  {project.name}
                </h2>
                <Badge variant={project.status}>{project.status}</Badge>
              </div>
              <p className="text-slate-600 dark:text-slate-400 text-sm">
                Project ID: #{project.id}
              </p>
            </div>
            <button
              onClick={onClose}
              className="flex items-center justify-center w-10 h-10 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col gap-2 mb-6">
            <h3 className="text-slate-700 dark:text-slate-300 font-medium">
              Description
            </h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {project.description}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="flex flex-col gap-2 p-4 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-slate-600 dark:text-slate-400">Created</span>
              </div>
              <p className="text-slate-900 dark:text-white">{project.createdAt}</p>
            </div>
            
            <div className="flex flex-col gap-2 p-4 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-green-600 dark:text-green-400" />
                <span className="text-slate-600 dark:text-slate-400">Budget</span>
              </div>
              <p className="text-slate-900 dark:text-white">
                ${project.budget?.toLocaleString() || 'N/A'}
              </p>
            </div>
            
            <div className="flex flex-col gap-2 p-4 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-slate-600 dark:text-slate-400">Team</span>
              </div>
              <p className="text-slate-900 dark:text-white">
                {project.team?.length || 0} members
              </p>
            </div>
            
            <div className="flex flex-col gap-2 p-4 bg-white dark:bg-slate-900 rounded-xl shadow-sm">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
                <span className="text-slate-600 dark:text-slate-400">Priority</span>
              </div>
              <Badge variant={project.priority?.toLowerCase() || 'medium'}>
                {project.priority || 'Medium'}
              </Badge>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div className="flex flex-col gap-1">
              <h3 className="text-slate-700 dark:text-slate-300 font-medium">
                Manager
              </h3>
              <p className="text-slate-900 dark:text-white">
                {project.manager}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-slate-700 dark:text-slate-300 font-medium">
                Deadline
              </h3>
              <p className="text-slate-900 dark:text-white">
                {project.deadline || 'Not set'}
              </p>
            </div>
          </div>

          {project.team && project.team.length > 0 && (
            <div className="flex flex-col gap-3 mb-6">
              <h3 className="text-slate-700 dark:text-slate-300 font-medium">
                Team Members
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.team.map((member, idx) => (
                  <span 
                    key={idx}
                    className="px-3 py-1 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 text-sm"
                  >
                    {member}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3 mb-8">
            <h3 className="text-slate-700 dark:text-slate-300 font-medium">
              Complete Project Data
            </h3>
            <div className="p-4 bg-white dark:bg-slate-900 rounded-xl overflow-x-auto shadow-inner">
              <JsonTree data={project} />
            </div>
          </div>

          <div className="flex gap-4">
            {user?.role === 'Manager' && project.status === 'Pending' && (
              <Button onClick={() => onApprove(project.id)} className="flex-1">
                Approve Project
              </Button>
            )}
            <Button variant="ghost" onClick={onClose} className="flex-1">
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;