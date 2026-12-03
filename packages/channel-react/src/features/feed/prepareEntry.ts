export function prepareEntry(
  input: HTMLImageElement[],
  signal: AbortSignal,
  onProgress: (value: number) => void,
) {
  return new Promise<void>((resolve) => {
    const images = [...new Set(input)];
    const cleanups: (() => void)[] = [];
    let settled = 0;
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      cleanups.forEach((cleanup) => cleanup());
      resolve();
    };
    const timer = setTimeout(finish, 1500);
    signal.addEventListener("abort", finish, { once: true });
    if (signal.aborted || !images.length) return finish();
    images.forEach((image) => {
      let counted = false;
      const done = () => {
        if (finished || counted) return;
        counted = true;
        onProgress(++settled / images.length);
        if (settled === images.length) finish();
      };
      const loaded = () =>
        void image
          .decode()
          .catch(() => {})
          .then(done);
      image.addEventListener("error", done);
      image.addEventListener("load", loaded);
      cleanups.push(() => {
        image.removeEventListener("error", done);
        image.removeEventListener("load", loaded);
      });
      if (image.complete) {
        if (image.naturalWidth) loaded();
        else done();
      }
    });
  });
}
