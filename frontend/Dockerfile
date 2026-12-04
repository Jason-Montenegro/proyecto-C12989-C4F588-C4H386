FROM node:26.7.0

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

CMD ["npm", "run", "dev", "--", "-H", "0.0.0.0"]
