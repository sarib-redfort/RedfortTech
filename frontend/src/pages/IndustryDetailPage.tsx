import React, { useRef, useEffect, useState } from 'react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { useIndustries } from '../context/IndustriesContext';
import { publicApi } from '../utils/axios';
import { ArticleShell, ArticleLoading, ArticleNotFound } from '../components/ArticleShell';

export const IndustryDetailPage: React.FC<{ id: string }> = ({ id }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(containerRef);
  const { getIndustryById } = useIndustries();
  const [industry, setIndustry] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadIndustry = async () => {
      // First try to find in context
      const foundIndustry = getIndustryById(id);

      if (foundIndustry) {
        setIndustry(foundIndustry);
        setIsLoading(false);
        return;
      }

      // Not in context (direct visit, refresh, or arriving from search) — fetch from API
      try {
        const response = await publicApi.get('/public/industries');
        let industriesList: any[] = [];
        if (Array.isArray(response.data)) {
          industriesList = response.data;
        } else if (response.data?.data && Array.isArray(response.data.data)) {
          industriesList = response.data.data;
        } else if (response.data?.data?.items && Array.isArray(response.data.data.items)) {
          industriesList = response.data.data.items;
        }

        const found = industriesList.find(
          (i: any) => i.id === id || i._id === id || i.slug === id
        );

        setIndustry(found ?? null);
      } catch (err) {
        console.error('Failed to fetch industry:', err);
        setIndustry(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadIndustry();
  }, [id, getIndustryById]);

  if (isLoading) {
    return <ArticleLoading />;
  }

  if (!industry) {
    return (
      <ArticleNotFound
        title="Industry not found"
        backHref="/industries"
        backLabel="Back to industries"
      />
    );
  }

  const industryTitle = industry.title || industry.name || 'Untitled industry';
  const industryContent = industry.content || industry.description || '';

  return (
    <div ref={containerRef}>
      <ArticleShell
        backHref="/industries"
        backLabel="Back to industries"
        title={industryTitle}
        image={industry.image}
        categories={industry.categories || []}
        contentHtml={industryContent}
      />
    </div>
  );
};
