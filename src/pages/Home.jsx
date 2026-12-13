import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import Sidebar from '../components/Sidebar';
import HeroBanner from '../components/HeroBanner';
import GenreSection from '../components/GenreSection';
import TrendingSection from '../components/TrendingSection';
import TopCharts from '../components/TopCharts';
import MusicPlayer from '../components/MusicPlayer';
import { HERO_SONG, GENRE_CARDS, TRENDING_CARDS, TOP_CHARTS } from '../data/songs';
import { audioEngine } from '../utils/audioEngine';

export default function Home() {
  const [activeNav, setActiveNav] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Combine unique playable tracks for queue navigation
  const allTracks = useMemo(() => {
    const map = new Map();
    [HERO_SONG, ...TOP_CHARTS, ...GENRE_CARDS].forEach((t) => {
      if (!map.has(t.id)) map.set(t.id, t);
    });
    return Array.from(map.values());
  }, []);

  const [currentSong, setCurrentSong] = useState(HERO_SONG);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.75);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);

  const [likedIds, setLikedIds] = useState(() => {
    const initial = new Set();
    [HERO_SONG, ...GENRE_CARDS, ...TOP_CHARTS].forEach((s) => {
      if (s.liked) initial.add(s.id);
    });
    return initial;
  });

  const searchInputRef = useRef(null);

  const handleNext = useCallback(() => {
    if (allTracks.length === 0) return;
    let nextTrack;
    if (shuffle && allTracks.length > 1) {
      const candidates = allTracks.filter((t) => t.id !== currentSong.id);
      nextTrack = candidates[Math.floor(Math.random() * candidates.length)];
    } else {
      const idx = allTracks.findIndex((t) => t.id === currentSong.id);
      nextTrack = allTracks[(idx + 1) % allTracks.length];
    }
    setCurrentSong(nextTrack);
    setCurrentTime(0);
    setIsPlaying(true);
    audioEngine.start(nextTrack);
  }, [allTracks, currentSong.id, shuffle]);

  const handlePrev = useCallback(() => {
    if (currentTime > 4) {
      setCurrentTime(0);
      return;
    }
    const idx = allTracks.findIndex((t) => t.id === currentSong.id);
    const prevTrack = allTracks[(idx - 1 + allTracks.length) % allTracks.length];
    setCurrentSong(prevTrack);
    setCurrentTime(0);
    setIsPlaying(true);
    audioEngine.start(prevTrack);
  }, [allTracks, currentSong.id, currentTime]);

  // Playback progress timer
  useEffect(() => {
    if (!isPlaying) return undefined;
    const id = setInterval(() => {
      setCurrentTime((prev) => {
        const dur = currentSong?.durationSec || 210;
        if (prev + 1 >= dur) {
          if (repeat) {
            return 0;
          }
          handleNext();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isPlaying, currentSong, repeat, handleNext]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => audioEngine.stop();
  }, []);

  const handlePlaySong = (song) => {
    if (currentSong.id === song.id) {
      if (isPlaying) {
        setIsPlaying(false);
        audioEngine.pause();
      } else {
        setIsPlaying(true);
        audioEngine.start(song);
      }
    } else {
      setCurrentSong(song);
      setCurrentTime(0);
      setIsPlaying(true);
      audioEngine.start(song);
    }
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      audioEngine.pause();
    } else {
      setIsPlaying(true);
      audioEngine.start(currentSong);
    }
  };

  const handleSeek = (val) => {
    setCurrentTime(val);
  };

  const handleVolumeChange = (val) => {
    setVolume(val);
    if (isMuted && val > 0) {
      setIsMuted(false);
      audioEngine.setMuted(false);
    }
    audioEngine.setVolume(val);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioEngine.setMuted(nextMuted);
  };

  const handleToggleLike = (songId) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(songId)) {
        next.delete(songId);
      } else {
        next.add(songId);
      }
      return next;
    });
  };

  const handleSelectNav = (navId) => {
    setActiveNav(navId);
    if (navId === 'search') {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
    if (navId === 'home') {
      setSelectedCategory('All');
    }
  };

  const handleSelectTrendingCard = (filter) => {
    setSelectedCategory((prev) => (prev === filter ? 'All' : filter));
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    return GENRE_CARDS.filter((song) => {
      const matchesCat =
        selectedCategory === 'All' || song.category === selectedCategory;
      const matchesQuery =
        !normalizedQuery ||
        song.title.toLowerCase().includes(normalizedQuery) ||
        song.artist.toLowerCase().includes(normalizedQuery) ||
        song.category.toLowerCase().includes(normalizedQuery);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, normalizedQuery]);

  const filteredCharts = useMemo(() => {
    const baseList =
      activeNav === 'library'
        ? allTracks
        : activeNav === 'favorites'
        ? allTracks.filter((s) => likedIds.has(s.id))
        : TOP_CHARTS;

    return baseList.filter((song) => {
      const matchesCat =
        selectedCategory === 'All' || song.category === selectedCategory;
      const matchesQuery =
        !normalizedQuery ||
        song.title.toLowerCase().includes(normalizedQuery) ||
        song.artist.toLowerCase().includes(normalizedQuery) ||
        (song.category && song.category.toLowerCase().includes(normalizedQuery));
      return matchesCat && matchesQuery;
    });
  }, [activeNav, allTracks, likedIds, selectedCategory, normalizedQuery]);

  const chartsTitle =
    activeNav === 'favorites'
      ? 'Liked Songs'
      : activeNav === 'library'
      ? 'Your Library'
      : normalizedQuery
      ? 'Search Results'
      : selectedCategory !== 'All'
      ? `Top Charts · ${selectedCategory}`
      : 'Top Charts';

  return (
    <div className="min-h-screen w-full bg-[#08090D] text-white relative overflow-x-hidden pb-24 md:pb-6">
      {/* Subtle ambient background glows */}
      <div className="fixed top-[-120px] left-[15%] w-[420px] h-[420px] rounded-full bg-violet-700/10 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-120px] right-[10%] w-[380px] h-[380px] rounded-full bg-purple-700/10 blur-[120px] pointer-events-none" />

      <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-7 py-4 sm:py-6 flex items-stretch gap-4 lg:gap-5 relative z-10">
        {/* Left Floating Pill Sidebar */}
        <Sidebar
          activeNav={activeNav}
          onSelectNav={handleSelectNav}
          favoritesCount={likedIds.size}
        />

        {/* Main Rounded Dashboard Shell */}
        <main className="flex-1 min-w-0 flex flex-col gap-4">
          {/* Top Featured Hero Banner */}
          <HeroBanner
            song={HERO_SONG}
            isPlaying={isPlaying}
            isCurrentHero={currentSong.id === HERO_SONG.id}
            isLiked={likedIds.has(HERO_SONG.id)}
            onPlayHero={() => handlePlaySong(HERO_SONG)}
            onToggleLike={handleToggleLike}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            searchInputRef={searchInputRef}
          />

          {/* Lower Dashboard Grid: Left/Center Content + Right Now Playing Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left/Center Column (Categories + Trending & Top Charts) */}
            <div className="lg:col-span-8 xl:col-span-9 flex flex-col gap-4 min-w-0">
              <GenreSection
                songs={filteredCategories}
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                currentSongId={currentSong.id}
                isPlaying={isPlaying}
                onPlaySong={handlePlaySong}
              />

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 flex-1">
                <div className="xl:col-span-5">
                  <TrendingSection
                    cards={TRENDING_CARDS}
                    selectedCategory={selectedCategory}
                    onSelectCard={handleSelectTrendingCard}
                  />
                </div>

                <div className="xl:col-span-7">
                  <TopCharts
                    songs={filteredCharts}
                    currentSongId={currentSong.id}
                    isPlaying={isPlaying}
                    likedIds={likedIds}
                    onPlaySong={handlePlaySong}
                    onToggleLike={handleToggleLike}
                    title={chartsTitle}
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Dedicated Now Playing Panel */}
            <div className="lg:col-span-4 xl:col-span-3">
              <MusicPlayer
                song={currentSong}
                isPlaying={isPlaying}
                currentTime={currentTime}
                volume={volume}
                isMuted={isMuted}
                isLiked={likedIds.has(currentSong.id)}
                shuffle={shuffle}
                repeat={repeat}
                onTogglePlay={handleTogglePlay}
                onPrev={handlePrev}
                onNext={handleNext}
                onSeek={handleSeek}
                onVolumeChange={handleVolumeChange}
                onToggleMute={handleToggleMute}
                onToggleLike={handleToggleLike}
                onToggleShuffle={() => setShuffle((s) => !s)}
                onToggleRepeat={() => setRepeat((r) => !r)}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
