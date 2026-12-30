import type { Compare } from "@/lib/types";

/** 두 사람을 나란히 놓은 표. 똑같은 줄만 노란색 */
export function CompareCard({ compare, names }: { compare: Compare; names: [string, string] }) {
  return (
    <table className="w-[292px] max-w-full table-fixed border-separate border-spacing-y-1.5 rounded-[24px] rounded-bl-md border border-line bg-white px-3 py-2.5 text-center text-ink">
      <caption className="sr-only">두 사람의 사주 비교</caption>
      <thead>
        <tr className="text-[16px]">
          <th scope="col" className="truncate py-1">{names[0]}</th>
          <td className="w-[104px]" />
          <th scope="col" className="truncate py-1">{names[1]}</th>
        </tr>
      </thead>
      <tbody>
        {compare.rows.map((r) => (
          <tr key={r.label} className={`h-[50px] *:first:rounded-l-xl *:last:rounded-r-xl ${r.same ? "bg-sun" : "bg-paper"}`}>
            <td className="px-1 text-[15px] font-bold">{r.me}</td>
            <th scope="row" className="text-[13px] leading-tight font-normal text-ink/75">
              {r.label}
              {r.same && <strong className="block text-ink">같음</strong>}
            </th>
            <td className="px-1 text-[15px] font-bold">{r.them}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
