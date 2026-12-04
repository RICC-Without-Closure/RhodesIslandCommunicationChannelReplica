export function viewportPoint(event: { clientX: number; clientY: number }) {
  return document.body.dataset.rotate === "1"
    ? { x: event.clientY, y: document.body.clientHeight - event.clientX }
    : { x: event.clientX, y: event.clientY };
}

export function viewportRect(rect: DOMRect): DOMRect {
  return document.body.dataset.rotate === "1"
    ? new DOMRect(
        rect.top,
        document.body.clientHeight - rect.right,
        rect.height,
        rect.width,
      )
    : rect;
}
