import type { Page } from "@playwright/test";

const coverSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 741 509"><rect width="741" height="509" fill="#234"/><circle cx="370" cy="254" r="160" fill="#23c7c9"/></svg>`;
const imageSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 741 509"><rect width="741" height="509" fill="#d8e4ea"/><rect x="80" y="80" width="581" height="349" fill="#789"/></svg>`;
const avatarSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" rx="48" fill="#567"/><circle cx="48" cy="38" r="16" fill="#fff"/></svg>`;

function toneWav(seconds = 10) {
  const sampleRate = 8000;
  const samples = seconds * sampleRate;
  const dataSize = samples * 2;
  const wav = Buffer.alloc(44 + dataSize);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(dataSize, 40);
  for (let index = 0; index < samples; index++) {
    const value = Math.round(Math.sin((index / sampleRate) * 440 * Math.PI * 2) * 12000);
    wav.writeInt16LE(value, 44 + index * 2);
  }
  return wav;
}

const author = {
  name: "Fixture author",
  avatar: "../../test-fixtures/avatar.svg",
};

function picPost(id: string, content: string) {
  return {
    id,
    type: "pic",
    content,
    coverAspectRatio: 741 / 509,
    assets: [
      {
        type: "image",
        url: "../../test-fixtures/image.svg",
        width: 741,
        height: 509,
      },
    ],
    author,
  };
}

function textPost(id: string, content: string) {
  return {
    id,
    type: "text",
    title: "Rhodes Island",
    content,
    coverAspectRatio: 741 / 509,
    coverParams: {
      textColor: "#ffffff",
      fontSize: 38,
    },
    author,
  };
}

// Browser behavior tests use a controlled feed. Forks can replace every public
// example asset or post without making these tests meaningless.
export function controlledFeed() {
  return {
    schemaVersion: 1,
    categories: [],
    posts: [
      picPost("fixture-pic-amiya", "Fixture pic post :Jgyu:"),
      picPost("fixture-pic-second", "Second fixture pic post"),
      picPost("fixture-pic-third", "Third fixture pic post"),
      textPost("fixture-text-one", "First fixture text post"),
      textPost("fixture-text-two", "Second fixture text post"),
      {
        id: "fixture-music",
        type: "music",
        title: "Fixture music",
        content: "Fixture music post",
        coverAspectRatio: 1,
        coverUrl: "../../test-fixtures/music-cover.svg",
        assets: [
          {
            type: "music",
            url: "../../test-fixtures/music.wav",
            name: "Fixture music",
          },
        ],
        author,
      },
    ],
  };
}

export async function useControlledFeedFixture(page: Page) {
  await page.route("**/test-fixtures/music-cover.svg", async (route) => {
    await route.fulfill({ contentType: "image/svg+xml", body: coverSvg });
  });
  await page.route("**/test-fixtures/image.svg", async (route) => {
    await route.fulfill({ contentType: "image/svg+xml", body: imageSvg });
  });
  await page.route("**/test-fixtures/avatar.svg", async (route) => {
    await route.fulfill({ contentType: "image/svg+xml", body: avatarSvg });
  });
  await page.route("**/test-fixtures/music.wav", async (route) => {
    await route.fulfill({ contentType: "audio/wav", body: toneWav() });
  });
  await page.route("**/example/posts/posts.json", async (route) => {
    await route.fulfill({ json: controlledFeed() });
  });
}
