/**
 * OpenType 폰트의 **GSUB(글리프 치환) 표를 꺼서** Satori 가 읽을 수 있게 만든다(2026-12-10).
 *
 * ## 왜
 * `@vercel/og`(Satori) 안의 opentype.js 는 GSUB lookupType 6 · substFormat 1(체인 문맥 치환)을 지원하지 않는다.
 * Wanted Sans otf 에 그 규칙이 들어 있어, 텍스트에 **라틴 글자가 한 자라도 있으면** 합자 처리 중
 * `lookupType: 6 - substFormat: 1 is not yet supported` 로 죽는다. 모든 카드에 "Hungry Hippo" 가 들어가므로
 * OG 이미지가 **전부** 500 이었다(서체 교체 2026-07-28 이후로 추정, Vercel 오류 기록상 늦어도 9/7부터).
 *
 * ## 어떻게
 * 표 목록(table directory)에서 `GSUB` 태그 이름만 `XSUB` 로 바꾼다. 모르는 태그는 무시되므로 치환이 통째로
 * 꺼지고, 글리프·메트릭·커닝(GPOS)은 그대로다. 잃는 것은 fi·fl 같은 합자뿐이다(카드에선 차이가 거의 없다).
 * 원본 바이트는 건드리지 않고 복사본을 고친다.
 */
export const disableGsub = (font: ArrayBuffer): ArrayBuffer => {
  const copy = font.slice(0);
  const view = new DataView(copy);
  if (view.byteLength < 12) return copy;

  const tableCount = view.getUint16(4);
  for (let index = 0; index < tableCount; index += 1) {
    const offset = 12 + index * 16;
    if (offset + 4 > view.byteLength) break;
    const tag = String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));
    if (tag === 'GSUB') view.setUint8(offset, 'X'.charCodeAt(0));
  }
  return copy;
};
