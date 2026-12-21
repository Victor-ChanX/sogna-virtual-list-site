import { pick, t, type Lang, type Text } from "./lib/i18n";

type Cell = string | Text;

// ---------------------------------------------------------------- comparison

/**
 * The comparison table, shared by the home page and the comparison page.
 * Claims about other libraries come from their own documentation (checked
 * 2026-12-21); sizes were measured the same way for all six.
 */
const LIBRARIES = ["sogna-virtual-list", "react-virtuoso", "Virtuoso Message List", "TanStack Virtual", "virtua", "react-window"];

const COMPARISON: { label: Text; cells: Cell[] }[] = [
  { label: ["License", "许可"], cells: ["MIT", "MIT", ["Commercial", "商业授权"], "MIT", "MIT", "MIT"] },
  {
    label: ["Frameworks", "框架"],
    cells: [
      "React",
      "React",
      "React",
      ["React, Vue, Svelte, Solid, Lit, Angular", "React、Vue、Svelte、Solid、Lit、Angular"],
      ["React, Vue, Solid, Svelte, Angular", "React、Vue、Solid、Svelte、Angular"],
      "React",
    ],
  },
  {
    label: ["Follow a streaming reply", "跟随流式回复"],
    cells: [["Built in", "内置"], "followOutput", ["Built in", "内置"], ["Chat guide (headless)", "聊天指南（无头）"], "—", "—"],
  },
  {
    label: ["Load history without a jump", "加载历史不跳动"],
    cells: [["Built in", "内置"], "firstItemIndex", ["Built in", "内置"], ["Chat guide (headless)", "聊天指南（无头）"], "shift", "—"],
  },
  { label: ["Sticky group headers", "吸顶分组标题"], cells: [["Yes", "支持"], "GroupedVirtuoso", "—", "—", "—", "—"] },
  {
    label: ["Grids, tables, horizontal", "网格、表格、横向"],
    cells: [["No", "不支持"], ["All three", "都支持"], "—", ["All three", "都支持"], ["Grid, horizontal", "网格、横向"], ["Grid", "网格"]],
  },
  { label: ["Size, min + gzip", "体积（压缩 + gzip）"], cells: ["9.0 kB", "21.2 kB", "27.2 kB", "13.1 kB", "4.1 kB", "6.9 kB"] },
];

export function ComparisonTable({ lang }: { lang: Lang }) {
  const cell = (value: Cell) => (typeof value === "string" ? value : pick(lang, value));

  return (
    <div className="table-card" tabIndex={0} role="region" aria-label={t(lang, "Comparison table", "对比表")}>
      <table className="compare-table">
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">{t(lang, "Feature", "特性")}</span>
            </th>
            {LIBRARIES.map((name, index) => (
              <th scope="col" key={name} className={index === 0 ? "ours" : undefined}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARISON.map((row) => (
            <tr key={row.label[0]}>
              <th scope="row">{pick(lang, row.label)}</th>
              {row.cells.map((value, index) => (
                <td key={index} className={index === 0 ? "ours" : undefined}>
                  {cell(value)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


/** A plain table for the comparison page: a header row and text cells. */
export function SimpleTable({
  lang,
  label,
  head,
  rows,
  numeric = false,
}: {
  lang: Lang;
  label: Text;
  head: Text[];
  rows: Cell[][];
  /** Right-align every column after the first. */
  numeric?: boolean;
}) {
  const cell = (value: Cell) => (typeof value === "string" ? value : pick(lang, value));

  return (
    <div className="table-card" tabIndex={0} role="region" aria-label={pick(lang, label)}>
      <table className={numeric ? "simple-table numeric" : "simple-table"}>
        <thead>
          <tr>
            {head.map((column) => (
              <th scope="col" key={column[0]}>
                {pick(lang, column)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {row.map((value, column) =>
                column === 0 ? (
                  <th scope="row" key={column}>
                    {cell(value)}
                  </th>
                ) : (
                  <td key={column}>{cell(value)}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
