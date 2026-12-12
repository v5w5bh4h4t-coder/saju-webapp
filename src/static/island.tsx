import { renderToString } from 'react-dom/server';
import { StrictMode, type ReactElement } from 'react';

/**
 * 정적 페이지 안의 계산기 부분(아일랜드). 클라이언트가 같은 컴포넌트로 hydrate 하므로
 * renderToString으로 그려 둔다 (renderToStaticMarkup은 hydrate에 필요한 텍스트 구분자를 빼 버린다).
 * 예전처럼 비우고 다시 그리면 그 사이 한 프레임이 비어서 아래 내용이 밀렸다(CLS).
 */
export function Island({ id, children }: { id: string; children: ReactElement }) {
  return <div id={id} dangerouslySetInnerHTML={{ __html: renderToString(<StrictMode>{children}</StrictMode>) }} />;
}
