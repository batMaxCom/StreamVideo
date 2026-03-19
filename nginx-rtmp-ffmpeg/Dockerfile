FROM tiangolo/nginx-rtmp

RUN apt-get -y update && apt-get -y upgrade && apt-get install -y --no-install-recommends ffmpeg



RUN mkdir -p /mnt/hls/live
# RUN mkdir -p /mnt/dash/live
COPY html/ /var/www/html/

EXPOSE 1935
EXPOSE 8000
EXPOSE 8001
EXPOSE 8002

# COPY nginx.conf /etc/nginx/nginx.conf
