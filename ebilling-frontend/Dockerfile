# 1) Construction de l'application Angular
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx ng build

# 2) Service des fichiers statiques avec Nginx
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ebilling-frontend/browser /usr/share/nginx/html
EXPOSE 80
