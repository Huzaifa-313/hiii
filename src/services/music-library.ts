export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  mood: string;
  genre: string;
  url: string; // URL to the audio file
}

const musicLibrary: MusicTrack[] = [
  {
    id: '1',
    title: 'Sunrise',
    artist: 'The Light',
    mood: 'Happy',
    genre: 'Upbeat Pop',
    url: 'https://cdn.pixabay.com/download/audio/2022/08/04/audio_2dde6b693f.mp3',
  },
  {
    id: '2',
    title: 'Epic Journey',
    artist: 'Cinematic Orchestra',
    mood: 'Dramatic',
    genre: 'Cinematic',
    url: 'https://cdn.pixabay.com/download/audio/2024/02/08/audio_3542ff57e8.mp3',
  },
  {
    id: '3',
    title: 'Peaceful Mind',
    artist: 'Ambient Dreams',
    mood: 'Calm',
    genre: 'Ambient',
    url: 'https://cdn.pixabay.com/download/audio/2022/11/17/audio_854d60965e.mp3',
  },
  {
    id: '4',
    title: 'City Lights',
    artist: 'Urban Groove',
    mood: 'Happy',
    genre: 'Electronic',
    url: 'https://cdn.pixabay.com/download/audio/2023/05/02/audio_410b2a7522.mp3',
  },
  {
    id: '5',
    title: 'The Final Battle',
    artist: 'Action Heroes',
    mood: 'Dramatic',
    genre: 'Rock',
    url: 'https://cdn.pixabay.com/download/audio/2023/03/24/audio_39e172a562.mp3',
  },
  {
    id: '6',
    title: 'Floating Away',
    artist: 'Yoga Masters',
    mood: 'Calm',
    genre: 'New Age',
    url: 'https://cdn.pixabay.com/download/audio/2022/08/02/audio_82a9691238.mp3',
  },
];


export function searchMusic(query: string): MusicTrack[] {
  const lowerCaseQuery = query.toLowerCase();
  if (!lowerCaseQuery) return musicLibrary;

  return musicLibrary.filter(track => 
    track.title.toLowerCase().includes(lowerCaseQuery) ||
    track.artist.toLowerCase().includes(lowerCaseQuery) ||
    track.mood.toLowerCase().includes(lowerCaseQuery) ||
    track.genre.toLowerCase().includes(lowerCaseQuery)
  );
}

export function getAllMusic(): MusicTrack[] {
  return musicLibrary;
}
