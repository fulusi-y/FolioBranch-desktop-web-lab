/** Print an already-rendered HTML document through an isolated iframe. */
export async function printStandaloneHtml(html: string): Promise<void> {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.cssText =
    'position:fixed;left:-10000px;top:0;width:1024px;height:768px;border:0;';
  document.body.appendChild(iframe);

  const cleanup = () => iframe.remove();
  const timeout = (ms: number) =>
    new Promise<void>((resolve) => {
      window.setTimeout(resolve, ms);
    });

  try {
    await Promise.race([
      new Promise<void>((resolve) => {
        iframe.onload = () => resolve();
        iframe.srcdoc = html;
      }),
      timeout(10_000),
    ]);

    const frameWindow = iframe.contentWindow;
    const frameDocument = frameWindow?.document;
    if (!frameWindow || !frameDocument) {
      throw new Error('无法创建 PDF 导出预览');
    }

    // Imported HTML may still carry lazy loading; force all images to load
    // before the print snapshot, but never hang forever on a missing file.
    frameDocument.querySelectorAll<HTMLImageElement>('img').forEach((image) => {
      image.removeAttribute('loading');
      image.setAttribute('loading', 'eager');
    });
    await Promise.race([
      frameDocument.fonts?.ready ?? Promise.resolve(),
      timeout(5_000),
    ]);
    await Promise.race([
      Promise.all(
        Array.from(frameDocument.images).map(
          (image) =>
            new Promise<void>((resolve) => {
              if (image.complete) {
                resolve();
                return;
              }
              image.addEventListener('load', () => resolve(), { once: true });
              image.addEventListener('error', () => resolve(), { once: true });
            }),
        ),
      ),
      timeout(15_000),
    ]);

    frameWindow.addEventListener('afterprint', cleanup, { once: true });
    frameWindow.focus();
    if (typeof frameWindow.print !== 'function') {
      throw new Error('当前环境不支持 PDF 导出');
    }
    frameWindow.print();
    // Keep the frame alive while the system print dialog may still be open.
    window.setTimeout(cleanup, 10 * 60_000);
  } catch (err) {
    cleanup();
    throw err;
  }
}
