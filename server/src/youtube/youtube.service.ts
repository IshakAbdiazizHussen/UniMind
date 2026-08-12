import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';

type SearchVideo = {
  videoId: string;
  title: string;
  channelTitle: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
  url: string;
  matchedTopic: string;
  matchReason: string;
};

type YoutubeSearchResponse = {
  items?: Array<{
    id?: {
      videoId?: string;
    };
    snippet?: {
      title?: string;
      channelTitle?: string;
      description?: string;
      publishedAt?: string;
      thumbnails?: {
        high?: { url?: string };
        medium?: { url?: string };
        default?: { url?: string };
      };
    };
  }>;
};

@Injectable()
export class YoutubeService {
  private readonly logger = new Logger(YoutubeService.name);
  private readonly apiKey = process.env.YOUTUBE_API_KEY ?? '';
  private readonly maxVideos = Math.min(
    8,
    Math.max(1, Number(process.env.YOUTUBE_MAX_RESULTS ?? 5)),
  );
  private readonly perQueryLimit = 5;
  private readonly regionCode = process.env.YOUTUBE_REGION_CODE?.trim() || 'US';

  async recommendChapterVideos(params: {
    chapterTitle: string;
    courseName: string;
    topics: string[];
  }) {
    if (!this.apiKey) {
      throw new ServiceUnavailableException('YOUTUBE_API_KEY is not configured');
    }

    const queries = this.buildQueries(params);
    const results: SearchVideo[] = [];
    const seenVideoIds = new Set<string>();

    for (const query of queries) {
      if (results.length >= this.maxVideos) {
        break;
      }

      const searchResults = await this.searchVideos(query.query);
      for (const item of searchResults) {
        if (seenVideoIds.has(item.videoId)) {
          continue;
        }
        seenVideoIds.add(item.videoId);
        results.push({
          ...item,
          matchedTopic: query.topic,
          matchReason: `Matched chapter topic: ${query.topic}`,
        });
        if (results.length >= this.maxVideos) {
          break;
        }
      }
    }

    if (!results.length) {
      throw new ServiceUnavailableException(
        'YouTube did not return any matching videos for this chapter',
      );
    }

    return {
      title: 'Recommended Videos',
      query: queries[0]?.query ?? params.chapterTitle,
      topics: queries.map((item) => item.topic),
      videos: results,
    };
  }

  private buildQueries(params: {
    chapterTitle: string;
    courseName: string;
    topics: string[];
  }) {
    const topicHints = [
      params.chapterTitle.trim(),
      ...params.topics.map((item) => item.trim()),
    ].filter(Boolean);

    const seen = new Set<string>();
    const queries: Array<{ topic: string; query: string }> = [];

    for (const topic of topicHints) {
      const normalized = topic.toLowerCase();
      if (seen.has(normalized)) {
        continue;
      }
      seen.add(normalized);
      queries.push({
        topic,
        query: `${topic} explained for students`,
      });
      if (queries.length >= 4) {
        break;
      }
    }

    queries.unshift({
      topic: params.chapterTitle.trim(),
      query: `${params.courseName} ${params.chapterTitle} lecture`,
    });

    return queries.slice(0, 5);
  }

  private async searchVideos(query: string): Promise<SearchVideo[]> {
    const endpoint = new URL('https://www.googleapis.com/youtube/v3/search');
    endpoint.searchParams.set('part', 'snippet');
    endpoint.searchParams.set('type', 'video');
    endpoint.searchParams.set('videoEmbeddable', 'true');
    endpoint.searchParams.set('safeSearch', 'strict');
    endpoint.searchParams.set('maxResults', String(this.perQueryLimit));
    endpoint.searchParams.set('order', 'relevance');
    endpoint.searchParams.set('regionCode', this.regionCode);
    endpoint.searchParams.set('q', query);
    endpoint.searchParams.set('key', this.apiKey);

    const response = await fetch(endpoint.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    const payload = (await response.json().catch(() => null)) as
      | YoutubeSearchResponse
      | { error?: { message?: string } }
      | null;

    if (!response.ok) {
      const message =
        payload &&
        typeof payload === 'object' &&
        'error' in payload &&
        payload.error?.message
          ? payload.error.message
          : 'Unknown YouTube API error';
      this.logger.error(`YouTube search failed for "${query}": ${message}`);
      throw new ServiceUnavailableException('YouTube API request failed');
    }

    const items =
      payload && typeof payload === 'object' && 'items' in payload && Array.isArray(payload.items)
        ? payload.items
        : [];

    return items
      .map((item) => {
        const videoId = item.id?.videoId?.trim();
        const snippet = item.snippet;
        if (!videoId || !snippet?.title) {
          return null;
        }
        const thumbnailUrl =
          snippet.thumbnails?.high?.url ??
          snippet.thumbnails?.medium?.url ??
          snippet.thumbnails?.default?.url ??
          '';

        return {
          videoId,
          title: snippet.title,
          channelTitle: snippet.channelTitle ?? 'Unknown channel',
          description: snippet.description ?? '',
          thumbnailUrl,
          publishedAt: snippet.publishedAt ?? '',
          url: `https://www.youtube.com/watch?v=${videoId}`,
          matchedTopic: query,
          matchReason: `Matched chapter topic: ${query}`,
        };
      })
      .filter((item): item is SearchVideo => item !== null);
  }
}
