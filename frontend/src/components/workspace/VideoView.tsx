"use client";

import { Play, ExternalLink, Youtube, Bookmark } from "lucide-react";
import { motion } from "framer-motion";

type Video = {
  videoId: string;
  title: string;
  channelTitle: string;
  description: string;
  thumbnailUrl: string;
  url: string;
  matchedTopic: string;
  matchReason: string;
};

type VideoViewProps = {
  recommendations: {
    title: string;
    videos: Video[];
  };
};

export function VideoView({ recommendations }: VideoViewProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-10 sm:space-y-8"
    >
      <div className="flex flex-col gap-2">
        <h3 className="text-xl font-bold text-foreground sm:text-2xl">{recommendations.title}</h3>
        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
          We've curated the most relevant video resources to help you visualize complex topics from this chapter.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:gap-5">
        {recommendations.videos.map((video, idx) => (
          <motion.div
            key={video.videoId}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all hover:border-primary/20 hover:shadow-md"
          >
            {/* Thumbnail */}
            <div className="relative aspect-video overflow-hidden">
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                <div className="flex h-12 w-12 scale-0 items-center justify-center rounded-full border border-white/30 bg-white/20 backdrop-blur-md transition-transform duration-300 group-hover:scale-100 sm:h-14 sm:w-14">
                  <Play className="h-6 w-6 text-white fill-white" />
                </div>
              </div>
              <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/60 backdrop-blur-md px-3 py-1 text-[10px] font-bold text-white uppercase tracking-wider">
                <Youtube className="h-3 w-3 text-red-500" />
                Contextual Match
              </div>
            </div>

            {/* Content */}
            <div className="flex flex-1 flex-col p-4 sm:p-5 lg:p-6">
              <div className="flex items-start justify-between gap-4 mb-3">
                <h4 className="line-clamp-2 text-base font-bold leading-tight text-foreground transition-colors group-hover:text-primary">
                  {video.title}
                </h4>
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-all hover:bg-primary hover:text-white"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              <p className="mb-5 line-clamp-2 text-sm leading-6 text-muted-foreground">
                {video.description}
              </p>

              <div className="mt-auto pt-4 border-t border-border/50">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    {video.channelTitle}
                  </p>
                  <div className="flex min-w-0 items-center gap-1.5 rounded-full bg-primary/5 px-2.5 py-1 text-[10px] font-bold uppercase text-primary">
                    <Bookmark className="h-3 w-3" />
                    <span className="truncate">{video.matchedTopic}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
