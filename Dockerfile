FROM node:16.15.1
RUN node -v
WORKDIR /app
COPY package*.json ./
COPY .npmrc ./
RUN npm install
RUN npm install pm2 -g
ADD . /app
EXPOSE 3016
CMD ["pm2-runtime", "--log-date-format='YYYY-MM-DD HH:mm Z'", "ecosystem.config.js"]
#CMD ["pm2-runtime", "--log-date-format='YYYY-MM-DD HH:mm Z'", "./bin/www"]
