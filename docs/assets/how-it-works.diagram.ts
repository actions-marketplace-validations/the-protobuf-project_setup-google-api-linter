// What the action does, from its inputs to the job's result.

import { box, line, svg, text } from "./kit/diagram.ts";

const route = (points: Array<[number, number]>, dash = false): string =>
  '<path class="ln' + (dash ? " dash" : "") + '" d="M' + points.map(([x, y]) => x + " " + y).join("L") + '" marker-end="url(#a)"/>';

const [W, H, pitch, rowPitch] = [224, 56, 268, 84];
const X = (col: number): number => 20 + col * pitch;
const Y = (row: number): number => 24 + row * rowPitch;
const CX = (col: number): number => X(col) + W / 2;
const MID = (row: number): number => Y(row) + H / 2;
const BOT = (row: number): number => Y(row) + H;

type Node = [col: number, row: number, name: string, note?: string];
const nodes: Record<string, Node> = {
  A: [1, 0, "Action starts"],
  B: [1, 1, "Parse and validate", "inputs"],
  C: [1, 2, "version is latest?"],
  D: [2, 2, "Resolve newest release", "with a build for this host"],
  E: [0, 2, "Normalise the pinned", "version"],
  F: [1, 3, "Install api-linter", "and cache the binary"],
  G: [1, 4, "Expand proto globs"],
  H: [1, 5, "Run api-linter", "with JSON output"],
  I: [1, 6, "Parse the report"],
  J: [0, 7, "Inline annotations"],
  K: [1, 7, "Job-summary table"],
  L: [2, 7, "Outputs: version,", "problem-count, results-path"],
  M: [3, 7, "output-path set?"],
  N: [3, 8, "Write the report file"],
  O: [1, 9, "problems and", "fail-on-error?"],
  P: [0, 10, "Fail the job"],
  Q: [2, 10, "Succeed"],
};
const top = (id: string): number => Y(nodes[id][1]) - 2;
const down = (a: string, b: string, words = ""): string =>
  line(CX(nodes[a][0]), BOT(nodes[a][1]), CX(nodes[b][0]), top(b), words, { labelX: CX(nodes[b][0]) + 22, labelY: (BOT(nodes[a][1]) + top(b)) / 2 + 4 });

// A tree: one trunk out of a node, a bar at yBar, and a drop into each target.
const fan = (from: string, to: string[]): string =>
  to
    .map((id) => {
      const [fc, fr] = nodes[from];
      const [tc, tr] = nodes[id];
      const bar = BOT(fr) + 16;
      return route([[CX(fc), BOT(fr)], [CX(fc), bar], [CX(tc), bar], [CX(tc), Y(tr) - 2]]);
    })
    .join("");

const merge = (from: string[], to: string): string =>
  from
    .map((id) => {
      const [fc, fr] = nodes[id];
      const [tc, tr] = nodes[to];
      const bar = Y(tr) - 16;
      return route([[CX(fc), BOT(fr)], [CX(fc), bar], [CX(tc), bar], [CX(tc), Y(tr) - 2]]);
    })
    .join("");

export default svg(
  X(3) + W + 20,
  BOT(10) + 24,
  "The action parses its inputs, installs the pinned or newest api-linter, runs it on the expanded proto globs, reports the results three ways, and fails the job only when there are problems and fail-on-error is set.",
  Object.values(nodes).map(([c, r, name, note]) => box(X(c), Y(r), W, "ink", name, note)).join("") +
    down("A", "B") +
    down("B", "C") +
    line(X(1) + W, MID(2), X(2) - 2, MID(2), "yes") +
    line(X(1), MID(2), X(0) + W + 2, MID(2), "no") +
    route([[CX(2), BOT(2)], [CX(2), MID(3)], [X(1) + W + 2, MID(3)]]) +
    route([[CX(0), BOT(2)], [CX(0), MID(3)], [X(1) - 2, MID(3)]]) +
    down("F", "G") +
    down("G", "H") +
    down("H", "I") +
    fan("I", ["J", "K", "L", "M"]) +
    down("M", "N", "yes") +
    merge(["J", "K", "L", "N"], "O") +
    fan("O", ["P", "Q"]) +
    text((CX(1) + CX(0)) / 2, BOT(9) + 12, "yes", "label") +
    text((CX(1) + CX(2)) / 2, BOT(9) + 12, "no", "label"),
);
