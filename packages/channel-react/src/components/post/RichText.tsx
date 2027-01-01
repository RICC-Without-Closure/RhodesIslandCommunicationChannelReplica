import { Fragment, useState } from "react";
import {
  parseRichText,
  stripRichMarkup,
} from "@ricc-replica/channel-protocol";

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
  mode = "rich",
}: {
  content: string;
  emojis?: Record<string, string>;
  /** Detail and current card excerpt use rich; plain remains for callers that strip styles. */
  mode?: "rich" | "plain";
}) {
  const rich = mode === "rich";
  const lines = parseRichText(rich ? content : stripRichMarkup(content));
  return (
    <div className="rich-text">
      {lines.map((line, index) => (
        <Fragment key={index}>
          <span className={rich && line.centered ? "centered-line" : undefined}>
            {line.tokens.map((token, i) =>
              token.emoji && emojis[token.emoji] ? (
                <Emoji
                  key={`${i}-${emojis[token.emoji]}`}
                  code={token.emoji}
                  url={emojis[token.emoji]}
                />
              ) : rich ? (
                <span
                  key={i}
                  className={
                    [
                      token.bold ? "markup-bold" : "",
                      token.strike ? "markup-strike" : "",
                      token.color ? "markup-color" : "",
                    ]
                      .filter(Boolean)
                      .join(" ") || undefined
                  }
                  style={{
                    color: token.color,
                  }}
                >
                  {token.text}
                </span>
              ) : (
                <Fragment key={i}>{token.text}</Fragment>
              ),
            )}
          </span>
          {index < lines.length - 1 && <br />}
        </Fragment>
      ))}
    </div>
  );
}
