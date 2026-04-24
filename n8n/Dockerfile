FROM n8nio/n8n:latest

USER root

RUN apk add --no-cache \
      ffmpeg \
      python3 \
      py3-pip \
      fontconfig \
      ttf-dejavu \
 && fc-cache -f

COPY fonts/ /usr/share/fonts/vietnamese/
RUN fc-cache -f || true

USER node
