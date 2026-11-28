import { connection } from "next/server";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCitations, getDashboardSummary } from "@/lib/data";

export default async function CitationsPage() {
  await connection();
  const [citations, summary] = await Promise.all([
    getCitations(),
    getDashboardSummary(),
  ]);
  const domains = Array.from(
    citations.reduce((map, c) => {
      map.set(c.domain, (map.get(c.domain) ?? 0) + c.mentions);
      return map;
    }, new Map<string, number>()),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-8 animate-rise">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-harbor">Citation analysis</p>
        <h1 className="mt-2 font-heading text-4xl text-ink text-balance">
          Which sources AI engines trust
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Citation domains from the visibility layer ({summary.sources.visibility}).{" "}
          {summary.brandCitations} brand-linked citations in the current session.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {domains.slice(0, 3).map(([domain, mentions], index) => (
          <div
            key={domain}
            className="surface-panel p-5 animate-rise"
            style={{ animationDelay: `${index * 0.08}s` }}
          >
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Top domain
            </p>
            <p className="mt-2 font-heading text-2xl text-ink">{domain}</p>
            <p className="mt-1 text-sm text-muted-foreground">{mentions} citation hits</p>
          </div>
        ))}
      </div>

      <div className="surface-panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Source</TableHead>
              <TableHead>Prompt</TableHead>
              <TableHead>Engine</TableHead>
              <TableHead>Mentions</TableHead>
              <TableHead>Authority</TableHead>
              <TableHead>Brand linked</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {citations.map((citation) => (
              <TableRow key={citation.id}>
                <TableCell>
                  <p className="font-medium text-ink">{citation.title}</p>
                  <p className="text-xs text-muted-foreground">{citation.domain}</p>
                </TableCell>
                <TableCell className="max-w-sm truncate">{citation.promptText}</TableCell>
                <TableCell>{citation.engine}</TableCell>
                <TableCell>{citation.mentions}</TableCell>
                <TableCell>{citation.authority}</TableCell>
                <TableCell>
                  <Badge
                    variant={citation.brandLinked ? "default" : "secondary"}
                    className={citation.brandLinked ? "bg-harbor text-primary-foreground" : ""}
                  >
                    {citation.brandLinked ? "Yes" : "No"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
