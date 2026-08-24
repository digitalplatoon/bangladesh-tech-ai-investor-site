import type { QueryClient } from "@tanstack/react-query";
import { getQueryKey } from "@trpc/react-query";
import { trpc } from "@/lib/trpc";

export type HeadMeta = {
  title: string;
  description: string;
  canonicalPath?: string;
  noindex?: boolean;
  notFound?: boolean;
};

export type SsrPrefetch = {
  marketDashboard: () => Promise<unknown>;
  portfolioList: () => Promise<unknown>;
};

const siteTitle = "Bangladesh Tech & AI — 2030 Investor Opportunity";
const siteDescription = "An evidence-led 2030 investor opportunity map for Bangladesh technology and AI.";

function seed(queryClient: QueryClient, key: unknown, data: unknown) {
  (queryClient as unknown as { setQueryData: (queryKey: unknown, value: unknown) => void }).setQueryData(key, data);
}

export async function prefetchForPath(url: string, queryClient: QueryClient, prefetch: SsrPrefetch): Promise<HeadMeta> {
  let pathOnly = url.split("?")[0];
  try {
    pathOnly = decodeURI(pathOnly);
  } catch {
    // Preserve malformed paths for the genuine not-found branch below.
  }
  const path = pathOnly.replace(/\/+$/, "") || "/";

  if (path === "/") {
    const dashboard = await prefetch.marketDashboard();
    seed(queryClient, getQueryKey(trpc.market.dashboard, undefined, "query"), dashboard);
    return { title: siteTitle, description: siteDescription, canonicalPath: "/" };
  }

  if (path === "/ecosystem") {
    const portfolio = await prefetch.portfolioList();
    seed(queryClient, getQueryKey(trpc.portfolio.list, undefined, "query"), portfolio);
    return {
      title: "StartBD Ecosystem — Global AI & Bangladesh Digital Infrastructure",
      description: "StartBD Ecosystem: selected global AI products and Bangladesh digital-infrastructure ventures from the operator behind Bangladesh Tech & AI.",
      canonicalPath: "/ecosystem",
    };
  }

  if (path === "/admin/portfolio" || path.startsWith("/admin/")) {
    return { title: "StartBD Portfolio Control Room", description: siteDescription, noindex: true };
  }

  return { title: siteTitle, description: siteDescription, notFound: true };
}
