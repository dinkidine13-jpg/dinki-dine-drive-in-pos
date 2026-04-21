import {
  createActorWithConfig,
  useInternetIdentity,
} from "@caffeineai/core-infrastructure";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { createActor } from "../backend";
import type { BackendActor } from "../types";

const ACTOR_QUERY_KEY = "actor";

/**
 * Project-level useActor wrapper.
 * Uses createActorWithConfig from @caffeineai/core-infrastructure with the
 * project's createActor function. Returns a typed BackendActor.
 */
export function useActor(): {
  actor: BackendActor | null;
  isFetching: boolean;
} {
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  const actorQuery = useQuery<BackendActor>({
    queryKey: [ACTOR_QUERY_KEY, identity?.getPrincipal().toString() ?? "anon"],
    queryFn: async () => {
      if (!identity) {
        return createActorWithConfig(
          createActor,
        ) as unknown as Promise<BackendActor>;
      }
      return createActorWithConfig(createActor, {
        agentOptions: { identity },
      }) as unknown as Promise<BackendActor>;
    },
    staleTime: Number.POSITIVE_INFINITY,
    enabled: true,
  });

  useEffect(() => {
    if (actorQuery.data) {
      queryClient.invalidateQueries({
        predicate: (query) => !query.queryKey.includes(ACTOR_QUERY_KEY),
      });
    }
  }, [actorQuery.data, queryClient]);

  return {
    actor: actorQuery.data ?? null,
    isFetching: actorQuery.isFetching,
  };
}
