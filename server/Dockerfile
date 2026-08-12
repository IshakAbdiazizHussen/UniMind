FROM node:22-alpine

WORKDIR /app

# copy package files
COPY package*.json ./

# copy prisma schema before npm install
COPY prisma ./prisma

# install dependencies
RUN npm ci

# copy rest of project
COPY . .

# build nest app
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/src/main.js"]