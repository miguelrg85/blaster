FROM node:14-alpine3.18
RUN apk add vim git curl ngrep busybox-extras
RUN npm i -g pm2

COPY ["package.json","package-lock.json","/root/services/blaster/"]

WORKDIR /root/services/blaster
RUN npm install

COPY ["./","/root/services/blaster"]

EXPOSE 4000

RUN npm run build

CMD npm run build && pm2 start pm2.json && pm2 logs