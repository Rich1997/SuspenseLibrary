import React, { useState } from 'react';
import { Share2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ShareButtonProps {
  videoId: string;
  title: string;
  variant?: 'ghost' | 'outline' | 'default' | 'secondary';
  size?: 'icon-xs' | 'icon-sm' | 'sm' | 'default';
  showLabel?: boolean;
  className?: string;
  onShared?: (message: string) => void;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  videoId,
  title,
  variant = 'ghost',
  size = 'icon-xs',
  showLabel = false,
  className = '',
  onShared,
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const shareUrl =
      typeof window !== 'undefined' && window.location.origin
        ? `${window.location.origin}/${videoId}`
        : `https://suspenselibrary.netlify.app/${videoId}`;

    const shareData = {
      title,
      text: `Listen to "${title}" on Suspense Library`,
      url: shareUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        onShared?.('Shared successfully');
        return;
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
      }
    }

    // Fallback: Copy URL to clipboard
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      onShared?.('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onShared?.('Failed to copy link');
    }
  };

  const isIconOnly = size.startsWith('icon');

  return (
    <Button
      variant={variant}
      size={size}
      title="Share Episode"
      onClick={handleShare}
      className={className}
    >
      {copied ? (
        <Check className={isIconOnly ? 'size-3.5 text-emerald-500' : 'size-4 mr-1.5 text-emerald-500'} />
      ) : (
        <Share2 className={isIconOnly ? 'size-3.5' : 'size-4 mr-1.5'} />
      )}
      {showLabel && (copied ? 'Link Copied!' : 'Share')}
    </Button>
  );
};
