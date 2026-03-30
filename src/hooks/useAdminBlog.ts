import { useState, useEffect, useCallback } from 'react';
import {
  getAdminBlogPosts, getAdminBlogPost, createBlogPost, updateBlogPost, deleteBlogPost,
  type BlogPost
} from '../services/adminApi';

export function useAdminBlog(initialSearch = '') {
  const [posts, setPosts]     = useState<BlogPost[]>([]);
  const [total, setTotal]     = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);
  const [search, setSearch]   = useState(initialSearch);
  const [page, setPage]       = useState(0);
  const limit = 20;

  const load = useCallback(() => {
    setLoading(true);
    getAdminBlogPosts(limit, page * limit, search || undefined)
      .then(res => { setPosts(res.data); setTotal(res.pagination.total); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [search, page]);

  useEffect(() => { load(); }, [load]);

  const getPost  = (slug: string) => getAdminBlogPost(slug);
  const create   = async (data: Omit<BlogPost, 'id'>) => { await createBlogPost(data); load(); };
  const update   = async (slug: string, data: Partial<BlogPost>) => { await updateBlogPost(slug, data); load(); };
  const remove   = async (slug: string) => { await deleteBlogPost(slug); load(); };

  return {
    posts, total, loading, error,
    search, setSearch,
    page, setPage, limit,
    getPost, create, update, remove,
    reload: load
  };
}