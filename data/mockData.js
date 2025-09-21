// Mock data for the entire app
export const MOCK_DATA = {
  songs: [
    { 
      id: '1', 
      title: 'Shape of You',
      artist: 'Ed Sheeran',
      duration: '3:54',
      year: '2017',
      audioFile: require('../assets/audio/shape-of-you.mp3'),
      coverImage: require('../assets/Shape of You.jpg')
    },
    {
      id: '2',
      title: 'Believer',
      artist: 'Imagine Dragons',
      duration: '3:24',
      year: '2017',
      audioFile: require('../assets/audio/believer.mp3'),
      coverImage: require('../assets/Believer.jpg')
    },
    {
      id: '3',
      title: 'Someone Like You',
      artist: 'Adele',
      duration: '4:45',
      year: '2011',
      audioFile: require('../assets/audio/someone-like-you.mp3'),
      coverImage: require('../assets/Someone Like You.jpg')
    },
    {
      id: '4',
      title: 'Blinding Lights',
      artist: 'The Weeknd',
      duration: '3:20',
      year: '2020',
      audioFile: require('../assets/audio/blinding-lights.mp3'),
      coverImage: require('../assets/Blinding Lights.jpg')
    },
    {
      id: '5',
      title: 'Levitating',
      artist: 'Dua Lipa',
      duration: '3:23',
      year: '2020',
      audioFile: require('../assets/audio/levitating.mp3'),
      coverImage: require('../assets/Levitating.jpg')
    }
  ],
  favorites: [
    {
      _id: '1',
      song: {
        id: '1',
        title: 'Shape of You',
        artist: 'Ed Sheeran',
        duration: '3:54',
        year: '2017'
      },
      note: 'Great workout song!',
      createdAt: '2025-09-21'
    },
    {
      _id: '2',
      song: {
        id: '2',
        title: 'Believer',
        artist: 'Imagine Dragons',
        duration: '3:24',
        year: '2017'
      },
      note: 'Perfect for motivation',
      createdAt: '2025-09-21'
    },
    {
      _id: '3',
      song: {
        id: '3',
        title: 'Someone Like You',
        artist: 'Adele',
        duration: '4:45',
        year: '2011'
      },
      note: 'Beautiful ballad',
      createdAt: '2025-09-21'
    },
    {
      _id: '4',
      song: {
        id: '4',
        title: 'Blinding Lights',
        artist: 'The Weeknd',
        duration: '3:20',
        year: '2020'
      },
      note: 'Amazing retro vibe!',
      createdAt: '2025-09-21'
    },
    {
      _id: '5',
      song: {
        id: '5',
        title: 'Levitating',
        artist: 'Dua Lipa',
        duration: '3:23',
        year: '2020'
      },
      note: 'Perfect dance track',
      createdAt: '2025-09-21'
    }
  ]
};

// Function to update favorites
export const updateFavorites = (newFavorites) => {
  MOCK_DATA.favorites = newFavorites;
};

// Function to get favorites
export const getFavorites = () => {
  return MOCK_DATA.favorites;
};