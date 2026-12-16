import wishKoSaPaskoAudio from '../assets/music/wishkosapasko.mp3';
import namamaskoPoVideo from '../assets/videos/Namamaskopo.mp4';

const danceAssetModules = import.meta.glob(
  '../assets/images/*.{gif,GIF,webp,WEBP,png,PNG,jpg,JPG,jpeg,JPEG}',
  { eager: true, import: 'default' }
);

const folderDancers = Object.entries(danceAssetModules).map(([path, src], index) => {
  const fileName = path.split('/').pop() || `dancer-${index + 1}`;
  const label = fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

  return {
    id: `folder-dancer-${index + 1}-${fileName}`,
    name: label,
    src,
  };
});

const catBandModules = import.meta.glob(
  '../assets/images/cat/*.{gif,GIF,webp,WEBP,png,PNG,jpg,JPG,jpeg,JPEG}',
  { eager: true, import: 'default' }
);

const catBandDancers = Object.entries(catBandModules).map(([path, src], index) => {
  const fileName = path.split('/').pop() || `cat-band-${index + 1}`;
  return {
    id: `cat-band-${index + 1}-${fileName}`,
    name: `Cat Band ${index + 1}`,
    src,
  };
});

const gcashQrModules = import.meta.glob(
  '../assets/gcash/*.{png,PNG,jpg,JPG,jpeg,JPEG,webp,WEBP}',
  { eager: true, import: 'default' }
);

const gcashQrImage = Object.values(gcashQrModules)[0] || null;

/**
 * Centralized configuration for "Open My Christmas Gift".
 * Edit recipient details, messages, and media paths here without touching components.
 */
export const christmasConfig = {
  recipientName: 'Someone Special',
  senderName: 'AMGP',

  landing: {
    eyebrow: 'A Special Christmas Surprise',
    headline: 'Maayong Adlaw Pwedi Mamasko?',
    subtitle: 'Merry Christmas hehehe!!! 🎄',
    ctaButton: 'Ano G? 🎁',
    helperText: 'Tap the tambourine or press the button below',
    introMusic: {
      title: 'Wish Ko Sa Pasko',
      src: wishKoSaPaskoAudio,
      loop: true,
      volume: 0.65,
      // Timestamps in seconds matched to the 60s wishkosapasko.mp3 clip — adjust anytime
      lyrics: [
        { time: 0, text: '♪ Wish Ko Sa Pasko ♪' },
        { time: 3.8, text: "Ilang Christmas ba akong maghihintay sa 'yo" },
        { time: 8.4, text: 'Kasi hanggang ngayon ang torpe torpe mo' },
        { time: 13.0, text: "Lagi naman akong nagpapa-cute sa 'yo" },
        { time: 16.6, text: 'Tinutukso na nga nila tayo' },
        { time: 21.0, text: 'Pasko na naman bitin pa rin ako' },
        { time: 26.4, text: 'Sa pag-ibig na pinapangarap ko' },
        { time: 31.0, text: "Pasko na naman sana'y malaman" },
        { time: 36.4, text: 'Wish ko lang sana sa Pasko ikaw na ang papa ko' },
        { time: 43.5, text: 'Pwede? Pwede' },
        { time: 50.2, text: 'Kay sarap ding mag-simbang gabi' },
        { time: 54.8, text: "Lalo na't ikaw ang katabi (umm lamig)" },
      ],
    },
  },

  caroling: {
    header: 'MERRY CHRISTMAS! 🎄',
    subtitle: 'We prepared something special just for you.',
    greeting:
      'Wishing you warmth, joy, and magical moments this holiday season. May every melody bring a smile to your heart and fill your home with Christmas cheer.',
    closingMessage:
      'Thank you for opening this little Christmas gift. Wishing you a wonderful Christmas filled with love, happiness, and beautiful memories.',
    // Optional: import .gif files from ../assets/images/ and add { src, alt } objects here
    customGifs: [],
    danceStage: {
      title: 'Christmas Caroling Dance Floor',
      subtitle: 'Grooving along to Wish Ko Sa Pasko!',
      batchDurationMs: 5000,
      dancers: folderDancers,
      sideBand: catBandDancers,
    },
    featuredVideo: {
      title: 'Namamasko Po!',
      performer: 'Christmas Carolers',
      videoType: 'mp4',
      videoSrc: namamaskoPoVideo,
      autoPlayOnOpen: true,
      afterVideoPopup: 'Mamasko ko po',
    },
    aguinaldo: {
      badge: '🎄 PAMASKO TIME!',
      adTitle: 'Nagustuhan mo ba ang caroling?',
      adSubtitle: 'Tap the basket para sa Aguinaldo!',
      basketButtonLabel: 'Tap Basket for Aguinaldo',
      qrTitle: 'GCash Aguinaldo 💙',
      accountName: 'AMGP',
      gcashNumber: '', // Optional: add your GCash number (e.g. '0917 123 4567') to show a 1-tap Copy button
      thankYouText: 'Maraming salamat po! Merry Christmas! 🎄✨',
      qrImage: gcashQrImage,
    },
  },

  /**
   * Songs & Videos Schema (populated in Phases 4 & 5):
   * {
   *   id: 'song-1',
   *   title: 'Song Title',
   *   artist: 'Performer Name',
   *   thumbnail: '/path/or/imported-image.jpg',
   *   audioSrc: '/path/or/imported-audio.mp3',
   *   videoType: 'mp4' | 'youtube',
   *   videoSrc: '/path/or/imported-video.mp4' // or YouTube embed/watch URL
   * }
   */
  songs: [],
};

export default christmasConfig;
