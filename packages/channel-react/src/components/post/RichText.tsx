import { Fragment, useState } from "react";
import { parseRichText } from "@ricc-replica/channel-protocol";

function Emoji({ url, code }: { url?: string; code: string }) {
  const [failed, setFailed] = useState(false);
  return !url || failed ? (
    <>{`:${code}:`}</>
  ) : (
    <img
      className="emoji"
      src={url}
      alt={`:${code}:`}
      onError={() => setFailed(true)}
    />
  );
}
export function RichText({
  content,
  emojis = {},
}: {
  content: string;
  emojis?: Record<string, string>;
}) {
  const lines = parseRichText(content);
  return (
    <div className="rich-text">
      {lines.map((line, index) => (
        <Fragment key={index}>
          <span className={line.centered ? "centered-line" : undefined}>
            {line.tokens.map((token, i) =>
              token.emoji && emojis[token.emoji] ? (
                <Emoji
                  key={`${i}-${emojis[token.emoji]}`}
                  code={token.emoji}
                  url={emojis[token.emoji]}
                />
              ) : (
                <span
                  key={i}
                  style={{
                    fontWeight: token.bold ? 700 : undefined,
                    textDecoration: token.strike ? "line-through" : undefined,
                    color: token.color,
                  }}
                >
                  {token.text}
                </span>
              ),
            )}
          </span>
          {index < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </div>
  );
}
