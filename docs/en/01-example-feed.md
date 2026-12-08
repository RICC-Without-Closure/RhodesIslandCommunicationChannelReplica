# Example feed and asset templates

`public/example/posts/posts.json` and the media files under `public/example/` are the demo input of `apps/replica`, the minimal assembly example. Replacing these files changes the example's content; changing `apps/replica` changes how it is assembled.

## File locations

The assembly example reads at runtime:

```text
public/example/posts/posts.json
```

Example media is stored by type:

```text
public/example/posts/pic/     images
public/example/posts/avater/  avatars; the folder name stays avater
public/example/posts/voice/   audio
```

These subfolders are example conventions. Relative URLs in `posts.json` resolve against the data file's own location, so `pic/a.jpg` resolves to `public/example/posts/pic/a.jpg`. Files elsewhere under `public/` can also be referenced.

## Minimal feed

A complete feed file has a `posts` array and a `categories` array:

```json
{
  "categories": [],
  "posts": [
    {
      "id": "my-first-post",
      "type": "pic",
      "content": "Checking out Rhodes Island today too.",
      "assets": [
        {
          "type": "image",
          "url": "pic/my-image.jpg"
        }
      ],
      "author": {
        "name": "Amiya"
      }
    }
  ]
}
```

`parseFeed` fills in missing display parameters, like lists, and category lists.

## Post types

| Type | Use | Media form |
| --- | --- | --- |
| `pic` | image post | `type: "image"` entries in `assets` |
| `text` | text post | `title`, `content`, and optional `coverParams` |
| `music` | music post | `type: "music"` or `type: "audio"` entries in `assets`, with `url` |

Music example:

```json
{
  "id": "my-music-post",
  "type": "music",
  "content": "Left a short melody for the Doctor.",
  "assets": [
    {
      "type": "music",
      "url": "voice/my-music.mp3",
      "name": "my music"
    }
  ],
  "author": {
    "name": "Amiya"
  }
}
```

A music post can set a static cover with `coverUrl`. That cover goes through the handoff path from the music card to the detail WebGL fluid field.

## Common fields

| Field | Meaning |
| --- | --- |
| `id` | required; must be unique within the feed |
| `type` | required; one of `pic`, `text`, `music` |
| `content` | body; may contain restricted rich text and emoji shortcodes |
| `title` | cover title for text posts |
| `coverAspectRatio` | cover aspect ratio; defaults to `0.75` and is clamped to `0.2`–`4` |
| `coverParams` | optional on text posts; parameters recorded by official server-side cover composition. The client only applies `textColor` and `fontSize`; `gradientColor`, `maskRange`, `maskOpacity`, `backgroundBlur`, `backgroundUrl`, and `coordinateText` are provenance records with no rendering effect (see [fork baseline](04-fork-baseline.md)) |
| `assets` | image or music resource array |
| `author.name` | author name, required |
| `author.avatar` | author avatar; may be a path relative to `posts.json` |
| `displayParams.authorNameColor` | card author name color, `#rrggbb` |
| `displayParams.detailAuthorNameColor` | detail author name color, `#rrggbb` |
| `categories` | category id array; the demo category switch in `apps/replica` overrides it |
| `likedBy` | liking users array; may be empty; cards show a two-line summary using each user's `name` |

## Restricted rich text

The body supports:

- `**bold**`
- `~~strikethrough~~`
- `[c=#5e5e5e]color[/c]`
- `[center]centered[/center]`
- `:shortcode:` emoji

A shortcode only renders as an image when it appears in the `emojis` mapping. Unregistered shortcodes render as plain text.

## Local file check

`pnpm test` checks that the feed parses and that relative references point to files that exist under `public/`.

When the page is blank or the terminal reports errors, check:

1. Whether the JSON is valid, especially stray commas;
2. Whether `posts` and `categories` are both arrays;
3. Whether every `id` is unique;
4. Whether the image paths actually exist;
5. Whether the avatar folder was mistyped as `avatar`; the example folder is `avater`.
