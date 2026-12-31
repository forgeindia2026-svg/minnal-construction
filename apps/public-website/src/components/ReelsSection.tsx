import { useQuery } from '@tanstack/react-query';
import { Film, MapPin } from 'lucide-react';
import { useRef } from 'react';
import { publicApi } from '../services/api';

export function ReelsSection() {
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const { data: reels } = useQuery({
    queryKey: ['public-reels'],
    queryFn: publicApi.getReels,
  });

  if (!reels || reels.length === 0) {
    return null;
  }

  const handlePlay = (activeId: string) => {
    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (id !== activeId && el && !el.paused) {
        el.pause();
      }
    });
  };

  return (
    <section className="py-16 sm:py-20 bg-[#FAF7F0] border-b border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-amber-700 inline-flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" /> Live Site Walkthroughs
            </span>
            <h2 className="text-3xl font-bold text-stone-900 mt-1">Project Reels & Videos</h2>
          </div>
          <p className="text-sm text-stone-600">Real construction progress & completed villa tours from our sites.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {reels.map((reel) => {
            const mediaUrl = publicApi.getReelMediaUrl(reel.id);
            return (
              <div
                key={reel.id}
                className="group relative rounded-3xl overflow-hidden bg-stone-950 shadow-md border border-stone-200 aspect-[9/14] flex flex-col justify-end"
              >
                {reel.mediaType === 'VIDEO' ? (
                  <video
                    ref={(el) => {
                      videoRefs.current[reel.id] = el;
                    }}
                    src={mediaUrl}
                    controls
                    playsInline
                    loop
                    preload="metadata"
                    onPlay={() => handlePlay(reel.id)}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={mediaUrl}
                    alt={reel.title}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div className="pointer-events-none relative z-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-12 text-white">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-400 text-stone-950 text-[11px] font-bold mb-1.5">
                    {reel.category}
                  </span>
                  <h3 className="font-bold text-base leading-snug">{reel.title}</h3>
                  {reel.location && (
                    <p className="text-xs text-amber-300 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {reel.location}
                    </p>
                  )}
                  {reel.caption && (
                    <p className="text-xs text-stone-300 line-clamp-2 mt-1">{reel.caption}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
