export interface Token {
  text: string;
  emoji?: string;
  bold: boolean;
  strike: boolean;
  color?: string;
}
export interface RichLine {
  centered: boolean;
  tokens: Token[];
}

/** Strip style tags for emptiness checks and plain render; emoji shortcodes remain. */
export function stripRichMarkup(source: string): string {
  return source
    .replace(/\r\n/g, "\n")
    .replace(/\[center\]|\[\/center\]/g, "")
    .replace(/\[c=#[0-9a-fA-F]{3,6}\]/g, "")
    .replace(/\[\/c\]/g, "")
    .replace(/\*\*/g, "")
    .replace(/~~/g, "")
    .trim();
}

export function parseRichText(source: string): RichLine[] {
  let bold = false,
    strike = false,
    color: string | undefined,
    centered = false;
  return source
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => {
      const tokens: Token[] = [];
      let lineCentered = centered;
      const pieces = line.split(
        /(\*\*|~~|\[center\]|\[\/center\]|\[c=#[a-fA-F0-9]{6}\]|\[\/c\]|:[A-Za-z0-9_-]{1,64}:)/g,
      );
      for (const piece of pieces) {
        if (piece === "**") bold = !bold;
        else if (piece === "~~") strike = !strike;
        else if (piece === "[center]") {
          centered = true;
          lineCentered = true;
        } else if (piece === "[/center]") centered = false;
        else if (piece === "[/c]") color = undefined;
        else if (/^\[c=#[a-fA-F0-9]{6}\]$/.test(piece))
          color = piece.slice(3, -1);
        else if (piece)
          tokens.push({
            text: piece,
            emoji: /^:[A-Za-z0-9_-]+:$/.test(piece)
              ? piece.slice(1, -1)
              : undefined,
            bold,
            strike,
            color,
          });
      }
      return { centered: lineCentered, tokens };
    });
}
