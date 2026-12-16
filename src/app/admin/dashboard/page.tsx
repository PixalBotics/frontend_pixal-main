'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import AdminPageLayout from '@/components/admin/AdminPageLayout';
import { useAuth, useToast } from '@/hooks';
import { blogsApi, projectsApi, teamApi, testimonialsApi, usersApi } from '@/api';
import { getErrorMessage } from '@/api/client';

export default function AdminDashboard() {
  const { token } = useAuth();
  const toast = useToast();
  const [stats, setStats] = useState({
    users: 0,
    blogs: 0,
    projects: 0,
    team: 0,
    testimonials: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const [usersRes, blogsRes, projectsRes, teamRes, testimonialsRes] = await Promise.all([
          usersApi.getAll(token).catch(() => ({ data: { users: [] } })),
          blogsApi.getAll({ limit: 500 }).catch(() => ({ data: { blogs: [] } })),
          projectsApi.getAll({ limit: 500 }).catch(() => ({ data: { projects: [] } })),
          teamApi.getAll().catch(() => ({ data: { team: [] } })),
          testimonialsApi.getAll().catch(() => ({ data: { testimonials: [] } })),
        ]);

        setStats({
          users: usersRes.data?.users?.length || 0,
          blogs: blogsRes.data?.blogs?.length || 0,
          projects: projectsRes.data?.projects?.length || 0,
          team: teamRes.data?.team?.length || 0,
          testimonials: testimonialsRes.data?.testimonials?.length || 0,
        });
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token, toast]);

  const statCards = [
    { label: 'Users', value: stats.users },
    { label: 'Blogs', value: stats.blogs },
    { label: 'Projects', value: stats.projects },
    { label: 'Team members', value: stats.team },
    { label: 'Testimonials', value: stats.testimonials },
  ];

  return (
    <AdminPageLayout>
      <div className="admin-page-head">
        <div>
          <h1 className="admin-title">Dashboard</h1>
          <p className="admin-lede">Overview of your content management system</p>
        </div>
      </div>

      {loading ? (
        <div className="admin-loading">
          <div className="admin-spinner" role="status" aria-label="Loading" />
        </div>
      ) : (
        <div className="admin-stat-grid">
          {statCards.map((stat) => (
            <div key={stat.label} className="admin-stat">
              <p className="admin-stat__label">{stat.label}</p>
              <p className="admin-stat__value">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="admin-panel" style={{ marginTop: 'var(--space-lg)' }}>
        <div className="admin-panel__pad">
          <h2 className="admin-section-title">Quick actions</h2>
          <div className="admin-action-grid">
            <Link href="/admin/users" className="admin-action">
              <h3>Manage users</h3>
              <p>Add, edit, or remove users</p>
            </Link>
            <Link href="/admin/blogs" className="admin-action">
              <h3>Manage blogs</h3>
              <p>Create or edit blog posts</p>
            </Link>
            <Link href="/admin/projects" className="admin-action">
              <h3>Manage projects</h3>
              <p>Add or update projects</p>
            </Link>
          </div>
        </div>
      </div>
    </AdminPageLayout>
  );
}
