import { Link } from "react-router-dom"
import { Calendar, User, Play, Hash, Eye } from "lucide-react"
import type { VideoItem } from "@/types/playlist"
import { LibraryActions } from "@/components/LibraryActions"
import { CustomBadge } from "./CustomBadge"
import { formatCompactNumber, formatFullNumber } from "@/lib/utils"

interface EpisodeCardProps {
  video: VideoItem
  showViewsLabel?: boolean
}

export const EpisodeCard: React.FC<EpisodeCardProps> = ({
  video,
  showViewsLabel = true,
}) => {
  const publishedDate = video.publishedAt
    ? new Date(video.publishedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : ""

  const actualAuthors = (video.authors || []).filter(
    (a) => !a.role || a.role.toLowerCase() !== "translator"
  )
  const isMultipleAuthors = actualAuthors.length > 1

  const authorName = isMultipleAuthors
    ? "Various"
    : actualAuthors.length === 1
      ? actualAuthors[0].name
      : video.authors && video.authors.length > 0
        ? video.authors[0].name
        : null

  const series = video.series && video.series?.length > 0 ? video.series : null

  return (
    <div className="group relative -m-3 flex cursor-pointer flex-col overflow-hidden rounded-md border-none bg-background p-3 shadow-none hover:bg-foreground/10">
      {/* Thumbnail Container */}
      <Link
        to={`/${video.videoId}`}
        className="relative aspect-video w-full overflow-hidden rounded-md bg-muted"
      >
        <img
          src={
            video.thumbnail ||
            `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`
          }
          alt={video.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/90 text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
            <Play className="ml-0.5 size-5 fill-current" />
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="space-y-1.5 px-0 py-3">
        <Link
          to={`/${video.videoId}`}
          className="transition-colors group-hover:text-primary"
        >
          <div className="line-clamp-2 text-sm leading-snug font-semibold">
            {video.title}
          </div>
        </Link>
      </div>

      {authorName && (
        <CustomBadge
          className="max-w-fit pb-2 font-semibold"
          value={authorName}
          Icon={User}
          to={`/episodes?q=${encodeURIComponent(authorName)}&scope=author`}
        />
      )}

      {series && series.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 pb-2">
          {series.map((s, i) => (
            <CustomBadge
              key={i}
              value={s}
              Icon={Hash}
              gap={false}
              to={`/episodes?q=${encodeURIComponent(s)}&scope=series`}
            />
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-0 pb-2 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-1.5">
          {video.viewCount !== undefined && video.viewCount > 0 && (
            <>
              <CustomBadge
                value={
                  showViewsLabel
                    ? `${formatCompactNumber(video.viewCount)} views`
                    : formatCompactNumber(video.viewCount)
                }
                title={`${formatFullNumber(video.viewCount)} views`}
                Icon={Eye}
              />
            </>
          )}
          {publishedDate && (
            <CustomBadge value={publishedDate} Icon={Calendar} />
          )}
        </div>
        <div className="flex items-center justify-between">
          <LibraryActions
            videoId={video.videoId}
            title={video.title}
            variant="compact"
          />
        </div>
      </div>
    </div>
  )
}
