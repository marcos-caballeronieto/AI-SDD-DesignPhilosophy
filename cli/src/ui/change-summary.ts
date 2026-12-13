import path from "node:path";

export function printPlan(projectRoot: string, targets: Array<{ target: string; source: string; kind: string }>, conflicts: string[]): void {
  console.log("Initialization plan:");
  for (const item of targets) {
    const relative = path.relative(projectRoot, item.target).replace(/\\/g, "/");
    const blocked = conflicts.includes(item.target);
    console.log(`  ${blocked ? "[blocked]" : "[create]"} ${relative} (${item.kind})`);
  }
}
