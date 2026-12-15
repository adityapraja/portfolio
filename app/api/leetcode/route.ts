const LEETCODE_QUERY = `
  query getUserProfile($username: String!) {
    allQuestionsCount {
      difficulty
      count
    }
    matchedUser(username: $username) {
      username
      profile {
        ranking
      }
      submitStats: submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
    }
  }
`;

interface DifficultyCount {
  difficulty: string;
  count: number;
}

function toCountMap(items: DifficultyCount[] | undefined) {
  const map = { all: 0, easy: 0, medium: 0, hard: 0 };
  if (!items) return map;
  for (const item of items) {
    const key = item.difficulty.toLowerCase();
    if (key === "all") map.all = item.count;
    else if (key === "easy") map.easy = item.count;
    else if (key === "medium") map.medium = item.count;
    else if (key === "hard") map.hard = item.count;
  }
  return map;
}

interface LeetCodePayload {
  ok: boolean;
  username?: string;
  ranking?: number | null;
  solved?: { all: number; easy: number; medium: number; hard: number };
  totals?: { all: number; easy: number; medium: number; hard: number };
}

let memoryCache: { data: LeetCodePayload; expiresAt: number } | null = null;
const SUCCESS_TTL_MS = 60 * 60 * 1000;
const ERROR_TTL_MS = 3 * 60 * 1000;

async function fetchFromGraphql(username: string): Promise<LeetCodePayload> {
  const res = await fetch("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Origin: "https://leetcode.com",
      Referer: `https://leetcode.com/u/${username}/`,
      "User-Agent":
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    },
    body: JSON.stringify({
      query: LEETCODE_QUERY,
      variables: { username },
    }),
    signal: AbortSignal.timeout(2500),
  });

  if (!res.ok) throw new Error(`LeetCode GraphQL ${res.status}`);

  const json = (await res.json()) as {
    data?: {
      allQuestionsCount?: DifficultyCount[];
      matchedUser?: {
        username?: string;
        profile?: { ranking?: number };
        submitStats?: { acSubmissionNum?: DifficultyCount[] };
      } | null;
    };
  };

  const user = json.data?.matchedUser;
  if (!user) throw new Error("LeetCode user not found");

  return {
    ok: true,
    username: user.username ?? username,
    ranking: user.profile?.ranking ?? null,
    solved: toCountMap(user.submitStats?.acSubmissionNum),
    totals: toCountMap(json.data?.allQuestionsCount),
  };
}

async function fetchFromFallbackApi(username: string): Promise<LeetCodePayload> {
  const res = await fetch(
    `https://leetcode-stats-api.herokuapp.com/${username}`,
    { signal: AbortSignal.timeout(2500) }
  );
  if (!res.ok) throw new Error(`Mirror ${res.status}`);
  const data = (await res.json()) as {
    status?: string;
    totalSolved?: number;
    totalQuestions?: number;
    easySolved?: number;
    totalEasy?: number;
    mediumSolved?: number;
    totalMedium?: number;
    hardSolved?: number;
    totalHard?: number;
    ranking?: number;
  };
  if (data.status !== "success") throw new Error("Mirror failed");

  return {
    ok: true,
    username,
    ranking: data.ranking ?? null,
    solved: {
      all: data.totalSolved ?? 0,
      easy: data.easySolved ?? 0,
      medium: data.mediumSolved ?? 0,
      hard: data.hardSolved ?? 0,
    },
    totals: {
      all: data.totalQuestions ?? 0,
      easy: data.totalEasy ?? 0,
      medium: data.totalMedium ?? 0,
      hard: data.totalHard ?? 0,
    },
  };
}

export async function GET() {
  const username = "adityapraja";
  const cacheHeaders = {
    "Cache-Control": "public, max-age=1800, s-maxage=7200, stale-while-revalidate=86400",
  };
  const errorCacheHeaders = {
    "Cache-Control": "public, max-age=60, s-maxage=300",
  };

  if (memoryCache && Date.now() < memoryCache.expiresAt) {
    return Response.json(memoryCache.data, {
      headers: memoryCache.data.ok ? cacheHeaders : errorCacheHeaders,
    });
  }

  try {
    // Race primary GraphQL and fallback mirror concurrently to minimize cold serverless time
    const payload = await Promise.any([
      fetchFromGraphql(username),
      fetchFromFallbackApi(username),
    ]);
    memoryCache = { data: payload, expiresAt: Date.now() + SUCCESS_TTL_MS };
    return Response.json(payload, { headers: cacheHeaders });
  } catch {
    const failPayload: LeetCodePayload = { ok: false };
    memoryCache = { data: failPayload, expiresAt: Date.now() + ERROR_TTL_MS };
    return Response.json(failPayload, { headers: errorCacheHeaders });
  }
}
