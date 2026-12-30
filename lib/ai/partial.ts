/**
 * 쓰는 중인 JSON에서 다 쓴 장까지만 잘라 온전한 JSON으로 만든다. 아직 한 장도 안 끝났으면 null.
 * 깊이 1은 전체, 2는 analysis와 chapters, 3은 장 하나다. 3에서 2로 돌아오는 자리가 장이 끝난 자리다.
 */
export function finishedPart(text: string): string | null {
  let depth = 0;
  let quoted = false;
  let end = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === "\\") i++;
      else if (c === '"') quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 2) end = i + 1;
  }
  return end ? `${text.slice(0, end)}}}` : null;
}
