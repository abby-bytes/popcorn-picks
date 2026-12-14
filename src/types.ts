export interface Genre {
  id: number;
  genreName: string;
}

export interface AudienceRating {
  id: number;
  title: string;
}

export interface Director {
  id: number;
  fullName: string;
  bio?: string;
}

export interface CriticReview {
  id: number;
  movieId?: number;
  description?: string;
  reviewText?: string;
  comment?: string;
  rating?: number | null;
  isPublished?: boolean;
  createdBy?: string;
  creatorName?: string;
  criticName?: string;
  createdDate?: string;
}

export interface Movie {
  id: number;
  title: string;
  synopsis?: string;
  runtime?: number;
  imageUrl?: string;
  releaseDate?: string;
  genreId?: number;
  genre?: Genre | null;
  audienceRatingId?: number;
  audienceRating?: AudienceRating | null;
  directorId?: number;
  director?: Director | null;
  averageRating?: number | null;
  averageScore?: number | null;
  criticReviews?: CriticReview[] | null;
  publishedReviews?: CriticReview[] | null;
}