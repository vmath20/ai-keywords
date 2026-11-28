import { Suspense } from "react";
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

export default function CitationsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted-foreground">Loading citations</p>}>
      <CitationsContent />
    </Suspense>
  );
}

async function CitationsContent() {
  await connection();
  const [citations, summary] = await Promise.all([
    getCitations(),
    getDashboardSummary(),
  ]);
  const domains = Array.from(
    citations.reduce((map, citation) => {
      map.set(citation.domain, (map.get(citation.domain) ?? 0) + 1);
      return map;
    }, new Map<string, number>()),
  ).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl text-foreground">Citations</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Sources attached to the AI Overview answers. {summary.brandCitations} link
          to the brand domain.
        </p>
      </div>

      {domains.length ? (
        <div className="grid gap-4 md:grid-cols-3">
          {domains.slice(0, 3).map(([domain, count]) => (
            <div key={domain} className="surface-panel p-5">
              <p className="text-sm text-muted-foreground">Cited</p>
              <p className="mt-2 text-lg text-foreground">{domain}</p>
              <p className="tabular mt-1 text-sm text-muted-foreground">
                {count} {count === 1 ? "answer" : "answers"}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      <div className="surface-panel overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Source</TableHead>
              <TableHead>Question</TableHead>
              <TableHead>Engine</TableHead>
              <TableHead>Brand domain</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {citations.map((citation) => (
              <TableRow key={citation.id}>
                <TableCell>
                  <a
                    href={citation.url}
                    className="font-medium text-foreground underline-offset-2 hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {citation.title}
                  </a>
                  <p className="text-xs text-muted-foreground">{citation.domain}</p>
                </TableCell>
                <TableCell className="max-w-sm">{citation.promptText}</TableCell>
                <TableCell>{citation.engine}</TableCell>
                <TableCell>
                  <Badge variant={citation.brandLinked ? "default" : "secondary"}>
                    {citation.brandLinked ? "Yes" : "No"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {citations.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="py-8 text-muted-foreground">
                  Citations appear with the mention check.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
