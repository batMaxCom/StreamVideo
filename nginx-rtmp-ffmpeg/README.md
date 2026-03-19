# Запуск потока
```shell
ffmpeg -video_size 1280x720 -vcodec mjpeg -f dshow -rtbufsize 2147.48M -i video="c922 Pro Stream Webcam" -c:v libx264 -an -f flv "rtmp://localhost:1935/live/test.flv"
```

Где:
Входные параметры:

- **video_size 1280x720** размер захвата изображения (*Показ всех данных входного потока с веб-камеры)
- **vcodec mjpeg** выбор видео-кодека захвата
- **f dshow** формат захвата (dshow - вебкамеры, только на windows)
- **rtbufsize** установить максимальный объем памяти, используемый для буферизации кадров в реальном времени.

Выходные параметры:
- **an**  вывод без звука
- **f flv** фомат вывода

P.S.

\* Windows
```shell
ffprobe -list_options true -f dshow -i video="c922 Pro Stream Webcam" -hide_banner
```