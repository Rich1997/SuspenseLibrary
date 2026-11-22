import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { User } from 'lucide-react';
import { getVideoById } from '@/lib/playlist';
import { addRecentlyPlayedVideo } from '@/lib/recentlyPlayed';
import { VideoPlayer } from '@/components/VideoPlayer';
import { LibraryActions } from '@/components/LibraryActions';
import { EpisodeOverview } from '@/components/EpisodeOverview';
import { Recommended } from '@/components/Recommended';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { NotFoundPage } from '@/pages/NotFoundPage';

export const EpisodePage = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const video = videoId ? getVideoById(videoId) : undefined;

  useDocumentTitle(video ? video.title : '404 - Page Not Found');

  // Normalize URL in address bar if lowercased or redirected with trailing slash
  useEffect(() => {
    if (video && videoId && videoId !== video.videoId) {
      window.history.replaceState(null, '', `/${video.videoId}`);
    }
  }, [video, videoId]);

  useEffect(() => {
    if (!video) return;

    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogImage = document.querySelector('meta[property="og:image"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const twitterImg = document.querySelector('meta[name="twitter:image"]');
    const twitterTitle = document.querySelector('meta[name="twitter:title"]');

    const prevOgTitle = ogTitle?.getAttribute('content');
    const prevOgImage = ogImage?.getAttribute('content');
    const prevOgUrl = ogUrl?.getAttribute('content');
    const prevOgDesc = ogDesc?.getAttribute('content');
    const prevTwitterImg = twitterImg?.getAttribute('content');
    const prevTwitterTitle = twitterTitle?.getAttribute('content');

    const episodeUrl = `${window.location.origin}/${video.videoId}`;
    const thumbnailUrl = `https://i.ytimg.com/vi/${video.videoId}/maxresdefault.jpg`;

    ogTitle?.setAttribute('content', `${video.title} - Suspense Library`);
    ogImage?.setAttribute('content', thumbnailUrl);
    ogUrl?.setAttribute('content', episodeUrl);
    if (video.description) {
      ogDesc?.setAttribute('content', video.description.slice(0, 160));
    }
    twitterImg?.setAttribute('content', thumbnailUrl);
    twitterTitle?.setAttribute('content', `${video.title} - Suspense Library`);

    return () => {
      if (prevOgTitle && ogTitle) ogTitle.setAttribute('content', prevOgTitle);
      if (prevOgImage && ogImage) ogImage.setAttribute('content', prevOgImage);
      if (prevOgUrl && ogUrl) ogUrl.setAttribute('content', prevOgUrl);
      if (prevOgDesc && ogDesc) ogDesc.setAttribute('content', prevOgDesc);
      if (prevTwitterImg && twitterImg) twitterImg.setAttribute('content', prevTwitterImg);
      if (prevTwitterTitle && twitterTitle) twitterTitle.setAttribute('content', prevTwitterTitle);
    };
  }, [video]);

  if (!video) {
    return <NotFoundPage />;
  }

  const handlePlay = () => {
    addRecentlyPlayedVideo(video.videoId);
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content (Player & Details) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Video Player */}
          <VideoPlayer videoId={video.videoId} title={video.title} onPlay={handlePlay} />

          {/* Episode Title & Actions Header */}
          <div className="space-y-3">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground leading-snug">
              {video.title}
            </h1>

            <div className='flex md:items-center items-start justify-between gap-4 md:flex-row flex-col'>
              {video.authors && video.authors.length > 0 && (
                <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground pt-0.5">
                  <div
                    className="rounded-full bg-muted-foreground/20 size-7 flex items-center justify-center shrink-0"
                    title="Author(s)"
                  >
                    <User className="size-3.5 text-primary shrink-0" />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5 font-medium text-foreground">
                    {video.authors.map((a, idx) => (
                      <Link
                        key={idx}
                        to={`/episodes?q=${encodeURIComponent(a.name)}&scope=author`}
                        className="hover:text-primary hover:underline cursor-pointer"
                        title={a.name}
                      >
                        {a.name}
                        {idx < (video.authors?.length || 0) - 1 ? ',' : ''}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 pt-1 flex-nowrap">
                <LibraryActions videoId={video.videoId} title={video.title} showShare />
              </div>
            </div>
          </div>

          {/* YouTube-style Expandable Episode Overview */}
          <EpisodeOverview video={video} />
        </div>

        {/* Sidebar: Recommended Episodes (Series & Author based) */}
        <div className="lg:col-span-1">
          <Recommended currentVideo={video} count={5} />
        </div>
      </div>
    </div>
  );
};

export default EpisodePage;
