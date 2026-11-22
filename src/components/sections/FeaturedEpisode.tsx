import React from "react"
import { Link } from "react-router-dom"
import { Play, Calendar, User, Hash, Eye } from "lucide-react"
import { getLatestVideos } from "@/lib/playlist"
import { LibraryActions } from "@/components/LibraryActions"
import { Button } from "@/components/ui/button"
import { formatCompactNumber, formatFullNumber } from "@/lib/utils"

function getCleanSynopsis(desc?: string): string {
  if (!desc) return ""
  const lines = desc
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
  for (const line of lines) {
    if (
      line.startsWith("#") ||
      line.startsWith("http") ||
      line.startsWith("Broadcast Date") ||
      line.startsWith("Chapters:") ||
      line.startsWith("Copyright") ||
      line.startsWith("---") ||
      line.startsWith("Disclaimer:")
    ) {
      continue
    }
    if (line.length > 25) {
      return line
    }
  }
  return lines[0] || ""
}

export interface FeaturedEpisodeProps {
  showSynopsis?: boolean
}

export const FeaturedEpisode: React.FC<FeaturedEpisodeProps> = ({
  showSynopsis: propShowSynopsis,
}) => {
  const [showSynopsis, setShowSynopsis] = React.useState<boolean>(() => {
    if (propShowSynopsis !== undefined) return propShowSynopsis
    try {
      return localStorage.getItem("suspense_hero_show_synopsis") === "true"
    } catch {
      return false
    }
  })

  React.useEffect(() => {
    if (propShowSynopsis !== undefined) {
      setShowSynopsis(propShowSynopsis)
      return
    }

    const handleStorage = () => {
      try {
        setShowSynopsis(
          localStorage.getItem("suspense_hero_show_synopsis") === "true"
        )
      } catch {
        setShowSynopsis(false)
      }
    }

    window.addEventListener("storage", handleStorage)
    window.addEventListener("suspense_hero_settings_updated", handleStorage)
    return () => {
      window.removeEventListener("storage", handleStorage)
      window.removeEventListener(
        "suspense_hero_settings_updated",
        handleStorage
      )
    }
  }, [propShowSynopsis])

  const latestVideos = getLatestVideos(10)
  const video = latestVideos[Math.floor(Math.random() * latestVideos.length)]

  if (!video) return null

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

  const series = video.series && video.series.length > 0 ? video.series : null
  const synopsis = showSynopsis ? getCleanSynopsis(video.description) : null

  return (
    <section className="group relative aspect-1.5/1 w-full overflow-hidden rounded-2xl border border-border/60 bg-card shadow-lg xs:aspect-2/1">
      <div className="absolute inset-0 z-0 overflow-hidden bg-black">
        <img
          src={`https://i.ytimg.com/vi/${video.videoId}/maxresdefault.jpg`}
          alt={video.title}
          onError={(e) => {
            const target = e.currentTarget
            if (!target.dataset.fallback) {
              target.dataset.fallback = "true"
              target.src =
                video.thumbnail ||
                `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`
            }
          }}
          className="h-full w-full object-cover object-top 2xl:h-auto"
        />

        <div className="absolute inset-0 bg-linear-to-t from-black via-black/90 via-25% to-black/25 lg:hidden" />
        <div className="absolute inset-0 hidden bg-linear-to-t from-black via-black/75 via-50% to-transparent to-95% lg:block" />
        {/* <div className="absolute inset-0 hidden bg-linear-to-t from-black/80 via-transparent to-black/20 lg:block" /> */}
      </div>

      {/* Hero Content */}
      <div className="relative z-10 flex h-full max-w-2xl flex-col justify-end space-y-3.5 p-4 md:p-6 lg:p-6">
        {/* Badges Row */}
        <div className="flex flex-wrap items-center gap-2 text-neutral-400">
          {series && series.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {series.slice(0, 2).map((s) => (
                <Link
                  key={s}
                  to={`/episodes?q=${encodeURIComponent(s)}&scope=series`}
                  className="inline-flex items-center gap-0.5 rounded-full bg-neutral-900/80 px-2.5 py-0.5 text-[11px] font-semibold hover:bg-neutral-800/80"
                >
                  <Hash className="size-3" />
                  {s}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Episode Title */}
        <Link to={`/${video.videoId}`} className="group/title block text-white">
          <h2 className="line-clamp-2 text-sm leading-tight font-extrabold tracking-tight xs:text-lg sm:text-xl md:text-2xl lg:text-3xl">
            {video.title}
          </h2>
        </Link>

        {/* Metadata Row */}
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs font-medium text-neutral-400">
          {authorName && (
            <Link
              to={`/episodes?q=${encodeURIComponent(authorName)}&scope=author`}
              className="inline-flex items-center gap-1 font-semibold hover:underline"
            >
              <User className="size-3.5" />
              <span>{authorName}</span>
            </Link>
          )}

          {publishedDate && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="size-3.5" />
              <span>{publishedDate}</span>
            </span>
          )}

          {video.viewCount !== undefined && video.viewCount > 0 && (
            <span
              className="inline-flex items-center gap-1"
              title={`${formatFullNumber(video.viewCount)} views`}
            >
              <Eye className="size-3.5" />
              <span>{formatCompactNumber(video.viewCount)} views</span>
            </span>
          )}
        </div>

        {/* Synopsis */}
        {synopsis && (
          <p className="line-clamp-2 text-xs leading-relaxed text-neutral-300 sm:line-clamp-3 sm:text-sm">
            {synopsis}
          </p>
        )}

        {/* Action Buttons */}
        <div className="hidden flex-wrap items-center gap-2.5 pt-2 sm:flex">
          <Link to={`/${video.videoId}`}>
            <Button
              size="default"
              className="h-9 gap-2 rounded-lg bg-white px-4 text-xs font-bold text-black shadow-md transition-all hover:bg-white/90 active:scale-[0.98] sm:h-10 sm:px-6 sm:text-sm"
            >
              <Play className="ml-0.5 size-4 fill-current" />
              Listen Now
            </Button>
          </Link>

          {/* Library Actions */}
          <div className="flex h-9 items-center rounded-lg border border-gray-300/15 bg-black/60 px-1.5 backdrop-blur-xs sm:h-10">
            <LibraryActions
              videoId={video.videoId}
              title={video.title}
              variant="compact"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
