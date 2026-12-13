import React from "react";
import type { IconType } from "react-icons";
import {
  SiDocker,
  SiExpress,
  SiGithubactions,
  SiJavascript,
  SiLinux,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPython,
  SiReact,
  SiRedis,
  SiTypescript,
  SiVercel,
} from "react-icons/si";
import { TbDatabase, TbSql } from "react-icons/tb";

const TECH_ICON_MAP: Record<string, IconType> = {
  React: SiReact,
  "Next.js": SiNextdotjs,
  TypeScript: SiTypescript,
  JavaScript: SiJavascript,
  "Node.js": SiNodedotjs,
  Express: SiExpress,
  PostgreSQL: SiPostgresql,
  MongoDB: SiMongodb,
  Redis: SiRedis,
  Docker: SiDocker,
  "GitHub Actions": SiGithubactions,
  Linux: SiLinux,
  Python: SiPython,
  SQL: TbSql,
  Vercel: SiVercel,
};

export function TechIcon({
  name,
  className = "h-4 w-4",
}: {
  name: string;
  className?: string;
}) {
  const Icon = TECH_ICON_MAP[name] ?? TbDatabase;
  return <Icon className={className} aria-hidden="true" />;
}
