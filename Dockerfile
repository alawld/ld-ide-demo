FROM node:20-alpine

WORKDIR /app

RUN npm install -g @launchdarkly/ldcli

COPY package.json package-lock.json* ./
RUN npm install

COPY . .

EXPOSE 3000 8765

RUN chmod +x /app/start.sh

CMD ["/app/start.sh"]
