"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { RepoConfig } from "@/lib/config";

interface RepoSelectorProps {
  repos: RepoConfig[];
  selected: string;
  onSelect: (repo: string) => void;
}

export function RepoSelector({ repos, selected, onSelect }: RepoSelectorProps) {
  if (repos.length <= 1) return null;

  return (
    <Tabs value={selected} onValueChange={onSelect}>
      <TabsList>
        {repos.map((repo) => (
          <TabsTrigger
            key={`${repo.owner}/${repo.name}`}
            value={`${repo.owner}/${repo.name}`}
          >
            {repo.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
