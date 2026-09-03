export declare class CreateResourceDto {
    resourceTitle: string;
    categories: string[];
    authorName: string;
    authorDesignation: string;
    authorProfileImage?: string;
    publishDate: string;
    featuredCoverImage?: string;
    content: string;
    isActive?: boolean;
    displayOrder?: number;
}
