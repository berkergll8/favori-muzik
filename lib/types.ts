export type Track = {
  id: number; title: string; artist: string; album: string; genre: string;
  year: string | null; duration: number | null; artwork: string | null; url: string | null;
};
export type Stats = {
  daily?: number | null; versions?: number; spotifyUrl?: string; updatedAt?: string | null; listenersUpdatedAt?: string | null; listenersSource?: string;
  status: 'ok' | 'unconfigured' | 'unavailable';
  plays: number | null; listeners: number | null; tags: string[]; url: string | null;
};
