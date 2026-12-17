export interface MovieSummary {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  vote_average: number;
  vote_count?: number;
  overview?: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
}

export interface Video {
  key: string;
  site: string;
  type: string;
  name: string;
  official?: boolean;
}

export interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

export interface RegionProviders {
  link?: string;
  flatrate?: Provider[];
  rent?: Provider[];
  buy?: Provider[];
}

export interface MovieDetails extends MovieSummary {
  runtime: number | null;
  genres: Genre[];
  tagline: string;
  imdb_id: string | null;
  status: string;
  original_language: string;
  credits: { cast: CastMember[]; crew: CrewMember[] };
  videos: { results: Video[] };
  similar: { results: MovieSummary[] };
  recommendations: { results: MovieSummary[] };
  "watch/providers": { results: Record<string, RegionProviders> };
}

export interface Paged<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}
