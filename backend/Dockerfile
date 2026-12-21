FROM node:22-alpine
WORKDIR /app
COPY backend/package*.json ./backend/
RUN cd backend && npm ci --omit=dev
COPY shared ./shared
COPY backend ./backend
RUN cd backend && npm install typescript @types/node @types/express @types/cors && npm run build
EXPOSE 4000
CMD ["node", "backend/dist/backend/src/index.js"]
