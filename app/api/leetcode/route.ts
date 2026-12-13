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

async function fetchFromFallbackApi(username: string) {
  try {
    const res = await fetch(
      `https://leetcode-stats-api.herokuapp.com/${username}`,
      { signal: AbortSignal.timeout(6000) }
    );
    if (!res.ok) return null;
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
    if (data.status !== "success") return null;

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
  } catch {
    return null;
  }
}

export async function GET() {
  const username = "adityapraja";
  const cacheHeaders = {
    "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
  };

  try {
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
      signal: AbortSignal.timeout(6000),
    });

    if (res.ok) {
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
      if (user) {
        return Response.json(
          {
            ok: true,
            username: user.username ?? username,
            ranking: user.profile?.ranking ?? null,
            solved: toCountMap(user.submitStats?.acSubmissionNum),
            totals: toCountMap(json.data?.allQuestionsCount),
          },
          { headers: cacheHeaders }
        );
      }
    }
  } catch {
    // Fall through to mirror API
  }

  const fallback = await fetchFromFallbackApi(username);
  if (fallback) {
    return Response.json(fallback, { headers: cacheHeaders });
  }

  return Response.json({ ok: false });
}
