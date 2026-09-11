import React, { useRef, useEffect, useState } from 'react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useResources } from '../context/ResourcesContext';

import { publicApi } from '../utils/axios';
import { ArticleShell, ArticleLoading, ArticleNotFound } from '../components/ArticleShell';

export const ResourceDetailPage: React.FC<{ id: string }> = ({ id }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(containerRef);
  const { getResourceById, resources } = useResources();
  const [blog, setBlog] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadResource = async () => {
      // First try to find in context
      const foundBlog = getResourceById(id);
      
      if (foundBlog) {
        setBlog(foundBlog);
        setIsLoading(false);
      } else {
        // If not found in context, fetch from API
        try {
          const response = await publicApi.get('/public/resources');
          let resourcesList = [];
          if (Array.isArray(response.data)) {
            resourcesList = response.data;
          } else if (response.data?.data && Array.isArray(response.data.data)) {
            resourcesList = response.data.data;
          } else if (response.data?.data?.items && Array.isArray(response.data.data.items)) {
            resourcesList = response.data.data.items;
          }
          
          // Find the resource by id
          const found = resourcesList.find((r: any) => 
            r.id === id || r._id === id || r.slug === id
          );
          
          if (found) {
            // Map backend fields to frontend fields
            const mappedBlog = {
              ...found,
              title: found.resourceTitle || found.title || '',
              image: found.featuredCoverImage || found.image || '',
              summary: found.content || found.summary || '',
              content: found.content || '',
              tags: found.categories || found.tags || [],
              date: found.publishDate || found.date || '',
              author: found.authorName ? {
                name: found.authorName,
                role: found.authorDesignation || '',
                avatar: found.authorProfileImage || '',
              } : found.author,
            };
            setBlog(mappedBlog);
          } else {
            console.warn(`Resource with id ${id} not found`);
            setBlog(null);
          }
        } catch (err) {
          console.error('Failed to fetch resource:', err);
          setBlog(null);
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadResource();
  }, [id, getResourceById, resources]);

  if (isLoading) {
    return <ArticleLoading />;
  }

  if (!blog) {
    return (
      <ArticleNotFound
        title="Article not found"
        backHref="/resources"
        backLabel="Back to resources"
      />
    );
  }

  const authorName = typeof blog.author === 'string' ? blog.author : blog.author?.name || '';
  const meta = [authorName, blog.date, blog.readTime].filter(Boolean).join(' · ');

  return (
    <div ref={containerRef}>
      <ArticleShell
        backHref="/resources"
        backLabel="Back to resources"
        title={blog.title}
        image={blog.image}
        meta={meta}
        categories={blog.tags || (blog.category ? [blog.category] : [])}
        contentHtml={typeof blog.content === 'string' ? blog.content : ''}
      />
    </div>
  );
};
