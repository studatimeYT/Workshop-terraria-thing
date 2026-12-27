FROM node:20-bookworm-slim

ENV DEBIAN_FRONTEND=noninteractive
WORKDIR /app

RUN dpkg --add-architecture i386 \
    && apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl lib32gcc-s1 lib32stdc++6 libc6-i386 \
    && mkdir -p /opt/steamcmd \
    && cd /opt/steamcmd \
    && curl -fsSL https://steamcdn-a.akamaihd.net/client/installer/steamcmd_linux.tar.gz -o steamcmd.tar.gz \
    && tar -xzf steamcmd.tar.gz \
    && rm steamcmd.tar.gz \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install --omit=dev
COPY . .

ENV STEAMCMD=/opt/steamcmd/steamcmd.sh
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
