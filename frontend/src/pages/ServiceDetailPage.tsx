import React, { useRef, useEffect, useState } from 'react';
import { useServices } from '../context/ServicesContext';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { publicApi } from '../utils/axios';
import { ArticleShell, ArticleLoading, ArticleNotFound } from '../components/ArticleShell';

export const ServiceDetailPage: React.FC<{ id: string }> = ({ id }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(containerRef);
  const { getServiceById, services } = useServices();
  const [service, setService] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadService = async () => {
      // First try to find in context
      const foundService = getServiceById(id);
      
      if (foundService) {
        setService(foundService);
        setIsLoading(false);
      } else {
        // If not found in context, fetch from API
        try {
          const response = await publicApi.get('/public/services');
          let servicesList = [];
          if (Array.isArray(response.data)) {
            servicesList = response.data;
          } else if (response.data?.data && Array.isArray(response.data.data)) {
            servicesList = response.data.data;
          } else if (response.data?.data?.items && Array.isArray(response.data.data.items)) {
            servicesList = response.data.data.items;
          }
          
          // Find the service by id
          const found = servicesList.find((s: any) => 
            s.id === id || s._id === id || s.slug === id
          );
          
          if (found) {
            // Map backend fields to frontend fields
            const mappedService = {
              ...found,
              title: found.title || found.resourceTitle || '',
              iconName: found.icon || found.iconName || 'Cpu',
              image: found.image || found.featuredCoverImage || '',
              tags: found.categories || found.tags || [],
              content: found.content || '',
              category: found.category || (found.categories && found.categories[0]) || 'What We Serve',
            };
            setService(mappedService);
          } else {
            console.warn(`Service with id ${id} not found`);
            setService(null);
          }
        } catch (err) {
          console.error('Failed to fetch service:', err);
          setService(null);
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadService();
  }, [id, getServiceById, services]);

  if (isLoading) {
    return <ArticleLoading />;
  }

  if (!service) {
    return (
      <ArticleNotFound
        title="Service not found"
        backHref="/services"
        backLabel="Back to services"
      />
    );
  }

  return (
    <div ref={containerRef}>
      <ArticleShell
        backHref="/services"
        backLabel="Back to services"
        title={service.title}
        image={service.image}
        categories={service.tags || []}
        contentHtml={service.content}
      />
    </div>
  );
};
