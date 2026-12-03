import Link from 'next/link';
import { listAllProjects } from '@/lib/projects-admin-server';
import type { Project } from '@/types/project';
import Badge from '@/components/ui/Badge';
import ButtonLink from '@/components/ui/ButtonLink';

export default async function DashboardPage() {
  const projects = await listAllProjects();

  return (
    <div className="max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-h2 font-light">Projects</h1>
        <ButtonLink href="/dashboard/projects/new" size="sm">
          New project
        </ButtonLink>
      </div>

      {projects.length === 0 ? (
        <p className="mt-8 rounded-panel border border-border bg-surface px-5 py-10 text-muted-foreground sm:px-7">
          No projects yet.
        </p>
      ) : (
        <ul className="mt-8 divide-y divide-border rounded-panel border border-border bg-surface">
          {projects.map((project: Project) => (
            <li key={project._id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-5 py-4 sm:px-7">
              <div className="min-w-0">
                <p className="font-medium [overflow-wrap:anywhere]">{project.title}</p>
                <p className="text-body-sm text-muted-foreground [overflow-wrap:anywhere]">/projects/{project.slug}</p>
              </div>
              <div className="flex items-center gap-4">
                <Badge variant={project.published ? 'success' : 'muted'}>
                  {project.published ? 'Published' : 'Draft'}
                </Badge>
                <Link
                  href={`/dashboard/projects/${project._id}/edit`}
                  className="link inline-flex min-h-11 items-center text-body-sm font-medium"
                >
                  Edit<span className="sr-only"> {project.title}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
