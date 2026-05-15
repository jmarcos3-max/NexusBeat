import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { accessToken } = await base44.asServiceRole.connectors.getConnection("github");

    const { repo } = await req.json().catch(() => ({}));
    const repoPath = repo || "NexusBeat/nexus-beat";

    const headers = {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    };

    // Fetch repo info, commits, and languages in parallel
    const [repoRes, commitsRes, langsRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${repoPath}`, { headers }),
      fetch(`https://api.github.com/repos/${repoPath}/commits?per_page=10`, { headers }),
      fetch(`https://api.github.com/repos/${repoPath}/languages`, { headers }),
    ]);

    if (!repoRes.ok) {
      const err = await repoRes.json();
      return Response.json({ error: err.message || "Repo not found" }, { status: repoRes.status });
    }

    const [repoData, commitsData, langsData] = await Promise.all([
      repoRes.json(),
      commitsRes.ok ? commitsRes.json() : [],
      langsRes.ok ? langsRes.json() : {},
    ]);

    return Response.json({
      repo: repoData,
      commits: commitsData,
      languages: langsData,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});