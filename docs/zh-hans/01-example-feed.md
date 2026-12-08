# 示例数据与素材模板

`public/example/posts/posts.json` 和 `public/example/` 下的媒体文件是 `apps/replica` 这个最小组装例子的演示输入。替换这些文件改变例子内容；修改 `apps/replica` 改变组装方式。

## 文件位置

组装例子运行时读取：

```text
public/example/posts/posts.json
```

示例媒体按类型分目录存放：

```text
public/example/posts/pic/     图片
public/example/posts/avater/  头像，目录名保持 avater
public/example/posts/voice/   音频
```

这些子目录是示例约定。`posts.json` 中的相对 URL 按数据文件自身位置解析，所以 `pic/a.jpg` 会解析到 `public/example/posts/pic/a.jpg`。也可以引用 `public/` 中其他位置的文件。

## 最小 feed

完整 feed 文件包含 `posts` 和 `categories` 两个数组：

```json
{
  "categories": [],
  "posts": [
    {
      "id": "my-first-post",
      "type": "pic",
      "content": "今天也来看看罗德岛。",
      "assets": [
        {
          "type": "image",
          "url": "pic/my-image.jpg"
        }
      ],
      "author": {
        "name": "阿米娅"
      }
    }
  ]
}
```

`parseFeed` 会补齐缺失的显示参数、点赞列表和分类列表。

## 帖子类型

| 类型 | 用途 | 媒体写法 |
| --- | --- | --- |
| `pic` | 图片帖 | `assets` 中使用 `type: "image"` |
| `text` | 文字帖 | 使用 `title`、`content` 和可选 `coverParams` |
| `music` | 音乐帖 | `assets` 中使用 `type: "music"` 或 `type: "audio"`，并提供 `url` |

音乐示例：

```json
{
  "id": "my-music-post",
  "type": "music",
  "content": "给博士留了一小段旋律。",
  "assets": [
    {
      "type": "music",
      "url": "voice/my-music.mp3",
      "name": "my music"
    }
  ],
  "author": {
    "name": "阿米娅"
  }
}
```

音乐帖可以用 `coverUrl` 指定静态封面。该封面会进入音乐卡片到详情 WebGL 流场的交接路径。

## 常用字段

| 字段 | 说明 |
| --- | --- |
| `id` | 必填，feed 内不能重复 |
| `type` | 必填，只能是 `pic`、`text`、`music` |
| `content` | 正文，可包含受限富文本和表情短码 |
| `title` | 文字帖封面标题 |
| `coverAspectRatio` | 封面宽高比，缺失时默认为 `0.75`，并被限制在 `0.2` 到 `4` |
| `coverParams` | 文字帖可选；官方服务端合成封面时记录的参数。客户端仅应用 `textColor`、`fontSize`；`gradientColor`、`maskRange`、`maskOpacity`、`backgroundBlur`、`backgroundUrl`、`coordinateText` 为服务端出图记录，无渲染效果（见[冻结基线](04-fork-baseline.md)） |
| `assets` | 图片或音乐资源数组 |
| `author.name` | 作者名，必填 |
| `author.avatar` | 作者头像，可相对 `posts.json` 引用 |
| `displayParams.authorNameColor` | 卡片作者名颜色，格式为 `#rrggbb` |
| `displayParams.detailAuthorNameColor` | 详情作者名颜色，格式为 `#rrggbb` |
| `categories` | 分类 id 数组；`apps/replica` 的演示分类开关会覆盖它 |
| `likedBy` | 点赞用户数组，可为空；卡片按 `name` 展示两行内的姓名摘要 |

## 受限富文本

正文支持以下标记：

- `**粗体**`
- `~~删除线~~`
- `[c=#5e5e5e]颜色[/c]`
- `[center]居中[/center]`
- `:短码:` 表情

表情短码出现在 `emojis` 映射中才会显示为图像。未注册短码按原文本显示。

## 本地文件检查

`pnpm test` 检查 feed 可解析，且相对引用指向 `public/` 中存在的文件。

页面空白或终端报错时检查：

1. JSON 是否合法，尤其是否有多余逗号；
2. `posts` 和 `categories` 是否都是数组；
3. 每个 `id` 是否唯一；
4. 图片路径是否真实存在；
5. 头像目录是否误写成了 `avatar`，当前示例目录名是 `avater`。
