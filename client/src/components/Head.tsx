import { useEffect } from "react";
import { useLocation } from "wouter";

const SITE = "Bangladesh Tech & AI";
const routeTitles: Record<string, string> = {
  "/": "Bangladesh Tech & AI — 2030 Investor Opportunity",
  "/ecosystem": "StartBD Ecosystem — Global AI & Bangladesh Digital Infrastructure",
  "/admin/portfolio": "StartBD Portfolio Control Room",
};

export function Head() {
  const [location] = useLocation();

  useEffect(() => {
    const normalized = location.replace(/\/+$/, "") || "/";
    document.title = routeTitles[normalized] ?? SITE;
  }, [location]);

  return null;
}
