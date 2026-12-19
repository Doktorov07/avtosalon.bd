FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev
COPY server.js ./
COPY models ./models
COPY routes ./routes
COPY controllers ./controllers
COPY docs ./docs
USER node
EXPOSE 8080
CMD ["node", "server.js"]
