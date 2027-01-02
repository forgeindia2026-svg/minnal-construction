import { useQuery } from '@tanstack/react-query';
import { Clapperboard, Heart, MapPin, MessageSquareQuote, Play, Share2, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi, PublicReel } from '../services/api';

interface Props {
  open: boolean;
  onClose: () => void;
  initialReelId?: string;
}

export function ReelsViewerModal({ open, onClose, initialReelId }: Props) {
  const { data: reels = [], isLoading } = useQuery({
    queryKey: ['public-reels'],
    queryFn: publicApi.getReels,
    enabled: open,
  });

  const [muted, setMuted] = useState(false);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [pausedId, setPausedId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const slideRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!open || !reels.length) return;
    if (initialReelId && slideRefs.current[initialReelId]) {
      slideRefs.current[initialReelId]?.scrollIntoView({ behavior: 'instant' as ScrollBehavior });
      setActiveId(initialReelId);
    } else {
      setActiveId(reels[0].id);
    }
  }, [open, reels, initialReelId]);

  useEffect(() => {
    if (!open || !reels.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.getAttribute('data-reel-id');
          if (!id) return;
          const vid = videoRefs.current[id];
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            setActiveId(id);
            setPausedId(null);
            if (vid) {
              vid.currentTime = 0;
              vid.play().catch(() => {});
            }
          } else if (vid && !vid.paused) {
            vid.pause();
          }
        });
      },
      { root: containerRef.current, threshold: 0.65 }
    );

    Object.values(slideRefs.current).forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [open, reels]);

  if (!open) return null;

  const togglePlayPause = (reel: PublicReel) => {
    if (reel.mediaType !== 'VIDEO') return;
    const vid = videoRefs.current[reel.id];
    if (!vid) return;
    if (vid.paused) {
      vid.play().catch(() => {});
      setPausedId(null);
    } else {
      vid.pause();
      setPausedId(reel.id);
    }
  };

  const handleShare = async (reel: PublicReel) => {
    const shareUrl = window.location.origin + '/reels';
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${reel.title} — Minnal Constructions`,
          text: `Check out ${reel.title} by Minnal Constructions`,
          url: shareUrl,
        });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    navigator.clipboard?.writeText(shareUrl);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black text-white flex flex-col">
      {/* Top Overlay Header */}
      <div className="absolute top-0 inset-x-0 z-30 px-4 py-3 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/40 to-transparent pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <Clapperboard className="w-5 h-5 text-amber-400" />
          <span className="font-bold text-base tracking-tight">Minnal Reels</span>
        </div>
        <div className="flex items-center gap-2 pointer-events-auto">
          <Link
            to="/reels"
            onClick={onClose}
            className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-semibold text-white hover:bg-white/25"
          >
            All Gallery
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-xs flex items-center justify-center hover:bg-white/25"
            aria-label="Close Reels"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Vertical Snap-Scroll Feed */}
      {isLoading ? (
        <div className="flex-1 flex items-center justify-center text-sm text-stone-300">
          Loading Reels...
        </div>
      ) : reels.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 px-6 text-center">
          <Clapperboard className="w-10 h-10 text-amber-400" />
          <p className="text-sm text-stone-300">No reels or gallery videos uploaded yet.</p>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-amber-500 text-stone-950 text-xs font-bold"
          >
            Back to Website
          </button>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="flex-1 overflow-y-scroll snap-y snap-mandatory scroll-smooth no-scrollbar"
        >
          {reels.map((reel) => {
            const mediaUrl = publicApi.getReelMediaUrl(reel.id);
            const isLiked = Boolean(liked[reel.id]);
            const isPaused = pausedId === reel.id;
            return (
              <div
                key={reel.id}
                data-reel-id={reel.id}
                ref={(el) => {
                  slideRefs.current[reel.id] = el;
                }}
                className="relative h-dvh w-full snap-start snap-always flex items-center justify-center bg-black overflow-hidden"
              >
                <div
                  onClick={() => togglePlayPause(reel)}
                  className="relative w-full max-w-md h-full flex items-center justify-center cursor-pointer"
                >
                  {reel.mediaType === 'VIDEO' ? (
                    <video
                      ref={(el) => {
                        videoRefs.current[reel.id] = el;
                      }}
                      src={mediaUrl}
                      muted={muted}
                      playsInline
                      loop
                      autoPlay={activeId === reel.id}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={mediaUrl}
                      alt={reel.title}
                      className="w-full h-full object-cover"
                    />
                  )}

                  {reel.mediaType === 'VIDEO' && isPaused && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                      <span className="w-16 h-16 rounded-full bg-black/60 flex items-center justify-center">
                        <Play className="w-8 h-8 text-white fill-white ml-1" />
                      </span>
                    </div>
                  )}

                  {/* Bottom-Left Caption Overlay */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 p-5 pb-8 pr-20 bg-gradient-to-t from-black/90 via-black/45 to-transparent">
                    <div className="flex items-center gap-2.5 mb-2">
                      <img
                        src="/images/minnal-logo.jpg"
                        alt="Minnal"
                        className="w-8 h-8 rounded-full object-cover border border-amber-400"
                      />
                      <span className="text-sm font-bold text-white">Minnal Constructions</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-400 text-stone-950 text-[10px] font-bold">
                        {reel.category}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white leading-snug">{reel.title}</h3>
                    {reel.location && (
                      <p className="text-xs text-amber-300 flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5" /> {reel.location}
                      </p>
                    )}
                  </div>

                  {/* Right-Side Instagram-Style Action Rail */}
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="absolute right-3 bottom-10 z-20 flex flex-col items-center gap-5"
                  >
                    <button
                      type="button"
                      onClick={() => setLiked((prev) => ({ ...prev, [reel.id]: !prev[reel.id] }))}
                      className="flex flex-col items-center gap-1"
                    >
                      <span className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-xs flex items-center justify-center hover:bg-black/65">
                        <Heart className={`w-6 h-6 ${isLiked ? 'text-rose-500 fill-rose-500' : 'text-white'}`} />
                      </span>
                      <span className="text-[11px] font-semibold">{isLiked ? 'Liked' : 'Like'}</span>
                    </button>

                    {reel.mediaType === 'VIDEO' && (
                      <button
                        type="button"
                        onClick={() => setMuted((m) => !m)}
                        className="flex flex-col items-center gap-1"
                      >
                        <span className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-xs flex items-center justify-center hover:bg-black/65">
                          {muted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
                        </span>
                        <span className="text-[11px] font-semibold">{muted ? 'Muted' : 'Sound'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleShare(reel)}
                      className="flex flex-col items-center gap-1"
                    >
                      <span className="w-11 h-11 rounded-full bg-black/45 backdrop-blur-xs flex items-center justify-center hover:bg-black/65">
                        <Share2 className="w-5 h-5 text-white" />
                      </span>
                      <span className="text-[11px] font-semibold">Share</span>
                    </button>

                    <Link
                      to="/quote"
                      onClick={onClose}
                      className="flex flex-col items-center gap-1"
                    >
                      <span className="w-11 h-11 rounded-full bg-amber-500 text-stone-950 flex items-center justify-center shadow-lg hover:bg-amber-400">
                        <MessageSquareQuote className="w-5 h-5" />
                      </span>
                      <span className="text-[11px] font-bold text-amber-300">Quote</span>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
