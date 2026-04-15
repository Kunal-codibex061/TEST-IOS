FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
COPY apps/web/package*.json apps/web/
RUN npm install --workspace=apps/web

COPY apps/web apps/web
RUN npm run build --workspace=apps/web

EXPOSE 4173

CMD ["npm", "run", "preview", "--workspace=apps/web", "--", "--host", "0.0.0.0", "--port", "4173"]
