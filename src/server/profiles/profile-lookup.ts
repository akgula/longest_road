export const UNNAMED_PLAYER = "Unnamed player";

export interface Profile {
  name: string;
  imageUrl: string;
}

export interface ProfileLookup {
  getProfiles(userIds: readonly string[]): Promise<Map<string, Profile>>;
}

interface CachedProfile {
  profile: Profile | null;
  expiresAt: number;
}

export function withProfileCache(
  source: ProfileLookup,
  ttlMs: number,
  now: () => number = Date.now,
): ProfileLookup {
  const cache = new Map<string, CachedProfile>();

  return {
    async getProfiles(userIds) {
      const result = new Map<string, Profile>();
      const missing: string[] = [];

      for (const userId of new Set(userIds)) {
        const cached = cache.get(userId);
        if (cached && cached.expiresAt > now()) {
          if (cached.profile) result.set(userId, cached.profile);
        } else {
          missing.push(userId);
        }
      }

      if (missing.length > 0) {
        const fetched = await source.getProfiles(missing);
        const expiresAt = now() + ttlMs;
        for (const userId of missing) {
          const profile = fetched.get(userId) ?? null;
          cache.set(userId, { profile, expiresAt });
          if (profile) result.set(userId, profile);
        }
      }

      return result;
    },
  };
}
