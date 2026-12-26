import qrcode from 'qrcode-generator';

/** The address as a QR code. The white border belongs to it, cameras need it. */
export function QrCode({ address }: { address: string }) {
  const qr = qrcode(0, 'M');
  qr.addData(address);
  qr.make();
  const n = qr.getModuleCount(), edge = 3;
  let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + edge} ${y + edge}h1v1h-1z`;
  return (
    <svg class="qr" viewBox={`0 0 ${n + edge * 2} ${n + edge * 2}`} shape-rendering="crispEdges" role="img" data-address={address}>
      <rect width="100%" height="100%" fill="#fff" /><path d={d} fill="#1d0a21" />
    </svg>
  );
}
