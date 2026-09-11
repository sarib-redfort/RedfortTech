import React, { useRef, useEffect, useState } from 'react';
import { useGsapAnimations } from '../hooks/useGsapAnimations';

import { publicApi } from '../utils/axios';
import { extractData } from '../utils/api';
import { ArticleShell, ArticleLoading, ArticleNotFound } from '../components/ArticleShell';

interface CaseStudy {
  id: string;
  title: string;
  image: string;
  role: string;
  content: string;
  createdAt?: string;
}

// Extract array from API response body

export const CaseStudyDetailPage: React.FC<{ id: string }> = ({ id }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(containerRef);
  const [study, setStudy] = useState<CaseStudy | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch case study from public API
  useEffect(() => {
    const fetchStudy = async () => {
      try {
        // Fetch all case studies and find the one matching the ID
        const response = await publicApi.get('/public/case-studies');
        const data = extractData(response.data);
        const mapped = data.map((item: Record<string, unknown>) => ({
          id: (item.id as string) || (item._id as string) || '',
          title: (item.title as string) || '',
          image: (item.image as string) || '',
          role: (item.role as string) || '',
          content: (item.content as string) || '',
          createdAt: (item.createdAt as string) || (item.updatedAt as string) || '',
        }));
        
        const found = mapped.find((s) => s.id === id) || mapped[0];
        setStudy(found || null);
      } catch {
        setStudy(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudy();
  }, [id]);

  if (isLoading) {
    return <ArticleLoading />;
  }

  if (!study) {
    return (
      <ArticleNotFound
        title="Case study not found"
        backHref="/case-studies"
        backLabel="Back to case studies"
      />
    );
  }

  return (
    <div ref={containerRef}>
      <ArticleShell
        backHref="/case-studies"
        backLabel="Back to case studies"
        title={study.title}
        image={study.image}
        meta={study.role}
        contentHtml={study.content}
      />
    </div>
  );
};
