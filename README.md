# Christmas Photo Booth

맥북의 Photo Booth 효과 선택 화면을 참고한 한국어 웹 포토부스입니다.

## 실행

Node.js 24에서 테스트했습니다.

```sh
npm ci
npm run dev
```

브라우저에서 터미널에 표시된 localhost 주소를 엽니다. 배포할 때는 `npm run build`로 만든 dist 폴더를 HTTPS로 제공합니다.

## 사용법

- 처음에는 AI로 생성한 예시 사진이 보입니다. 오른쪽 위 **카메라 켜기**를 누르면 실시간 거울 영상으로 바뀝니다.
- **산타 모자, 빨간 코, 산타 수염, 루돌프 뿔**은 한 사람의 얼굴을 따라갑니다. 얼굴이 감지되지 않으면 중앙에 표시됩니다.
- **크리스마스 트리, 크리스마스 조명, 내리는 눈, 눈사람**은 화면에 배치됩니다.
- **케이크 촛불 불기**를 선택하고 마이크로 불기를 누르세요. 소리 크기로 감지하므로 주변 소음에도 반응합니다. 화면을 눌러도 촛불을 끄거나 다시 켤 수 있습니다.
- 원하는 효과를 누르면 크게 볼 수 있습니다. 방향키로 전환하고 Esc로 전체 목록에 돌아갑니다.
- 빨간 버튼이나 스페이스 키로 3초 후 촬영합니다. 다시 누르면 취소됩니다. 전체 화면에서는 9컷 한 장이 저장됩니다.
- 오른쪽 아래 사진을 눌러 JPEG를 내려받으세요. 보관함은 새로고침하면 비워집니다.

카메라 영상, 마이크 소리와 촬영한 사진은 브라우저에서 처리합니다. 앱에 업로드 서버가 없습니다.

얼굴 감지에는 MediaPipe Tasks Vision과 Google의 [BlazeFace short-range 모델](https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite)을 사용합니다.
