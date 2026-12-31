import { useQuery } from '@tanstack/react-query';
import { Film, MapPin } from 'lucide-react';
import { useRef, useState } from 'react';
import { publicApi } from '../services/api';

const CATEGORIES = ['All', 'Residential', 'Commercial', 'Interior', 'Site Progress'];

export function ReelsPage() {
  const [cat, setCat] = useState('All');
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const { data: reels = [], isLoading } = useQuery({
    queryKey: ['public-reels'],
    queryFn: publicApi.getReels,
  });

  const filtered = cat === 'All' ? reels : reels.filter((r) => r.category === cat);

  const handlePlay = (activeId: string) => {
    Object.entries(videoRefs.current).forEach(([id, el]) => {
      if (id !== activeId && el && !el.paused) {
        el.pause();
      }
    });
  };

  return (
    <div className="bg-stone-50 min-h-screen">
      <section className="bg-[#181614] text-white py-14 border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-amber-400 inline-flex items-center gap-1.5">
            <Film className="w-3.5 h-3.5" /> SITE WALKTHROUGHS &amp; MEDIA
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold mt-2">Reels &amp; Site Gallery</h1>
          <p className="text-sm sm:text-base text-stone-300 mt-2 max-w-2xl">
            Watch live site progress videos, architectural elevation reels, and completed interior tours uploaded directly by our engineering team.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-colors ${
                cat === c
                  ? 'bg-[#181614] text-amber-300'
                  : 'bg-white border border-stone-200 text-stone-700 hover:border-amber-500'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-sm text-stone-500">Loading site reels &amp; photos...</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-sm text-stone-500">
            No videos or photos uploaded in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filtered.map((reel) => {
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
        )}
      </section>
    </div>
  );
}
