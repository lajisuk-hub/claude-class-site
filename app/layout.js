import './globals.css';

export const metadata = {
  title: '클로드 연수 길잡이 | 영유아교육디자인연구소',
  description: '우리원의 작은 개발자! 클로드로 모든 아이를 위한 교수매체 만들기',
};

export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <head>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" />
      </head>
      <body>{children}</body>
    </html>
  );
}
