import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { publicApi } from '../services/api';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data: project, isLoading, error } = useQuery({
    queryKey: ['public-project', slug],
    queryFn: () => publicApi.getProjectBySlug(slug!),
    enabled: Boolean(slug),
  });

  if (isLoading) return <div className="max-w-4xl mx-auto px-4 py-12 text-stone-500">Loading project...</div>;
  if (error || !project) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <p className="text-red-600 mb-4">Project not found.</p>
        <Link to="/projects" className="text-sm font-medium text-amber-700 hover:underline">Back to projects</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <Link to="/projects" className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Portfolio
      </Link>
      <span className="block text-xs font-semibold uppercase tracking-wider text-amber-700">{project.category}</span>
      <h1 className="text-3xl font-bold text-stone-900 mt-1 mb-3">{project.title}</h1>
      <p className="text-sm text-stone-500 mb-8">
        {project.location} • {project.completionStatus} {project.completionYear ? `(${project.completionYear})` : ''}
      </p>
      <div className="bg-white p-8 rounded-xl border border-stone-200 space-y-4">
        {project.summary && <p className="text-lg text-stone-700 font-medium">{project.summary}</p>}
        <p className="text-stone-600 leading-relaxed whitespace-pre-line">{project.description}</p>
      </div>
    </div>
  );
}
