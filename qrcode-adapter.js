/* Local adapter for qrcodejs. No external CDN required. */
(() => {
  const QRCodeJS = window.QRCode;
  if (typeof QRCodeJS !== 'function') throw new Error('Local QR library did not initialize.');
  const levels = QRCodeJS.CorrectLevel;
  function render(content, options = {}) {
    return new Promise((resolve, reject) => {
      try {
        const width = Math.max(200, Number(options.width) || 360);
        const margin = Math.max(0, Number(options.margin) || 0);
        const inner = Math.max(64, width - margin * 2);
        const host = document.createElement('div');
        host.style.cssText = 'position:fixed;left:-10000px;top:0;width:'+inner+'px;height:'+inner+'px;';
        document.body.appendChild(host);
        new QRCodeJS(host, {
          text: String(content),
          width: inner,
          height: inner,
          colorDark: options.color?.dark || '#111827',
          colorLight: options.color?.light || '#ffffff',
          correctLevel: levels[options.errorCorrectionLevel || 'H'] ?? levels.H
        });
        const source = host.querySelector('canvas') || host.querySelector('img');
        if (!source) { host.remove(); reject(new Error('QR drawing failed.')); return; }
        const out = document.createElement('canvas');
        out.width = width; out.height = width;
        const ctx = out.getContext('2d');
        ctx.fillStyle = options.color?.light || '#ffffff';
        ctx.fillRect(0, 0, width, width);
        if (source.tagName === 'CANVAS') ctx.drawImage(source, margin, margin, inner, inner);
        else {
          const img = new Image();
          img.onload = () => { ctx.drawImage(img, margin, margin, inner, inner); host.remove(); resolve(out); };
          img.onerror = () => { host.remove(); reject(new Error('QR image conversion failed.')); };
          img.src = source.src;
          return;
        }
        host.remove();
        resolve(out);
      } catch (error) { reject(error); }
    });
  }
  window.QRCode = {
    toCanvas: async (canvas, content, options = {}) => {
      const rendered = await render(content, options);
      canvas.width = rendered.width; canvas.height = rendered.height;
      canvas.getContext('2d').drawImage(rendered, 0, 0);
    },
    toString: async (content, options = {}) => {
      const canvas = await render(content, options);
      const data = canvas.toDataURL('image/png');
      return '<svg xmlns="http://www.w3.org/2000/svg" width="'+canvas.width+'" height="'+canvas.height+'" viewBox="0 0 '+canvas.width+' '+canvas.height+'"><image width="100%" height="100%" href="'+data+'"/></svg>';
    }
  };
})();