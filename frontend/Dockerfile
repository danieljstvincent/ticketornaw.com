FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Add a check to ensure TypeScript compilation works
RUN npm run build || (echo "TypeScript compilation failed" && exit 1)

EXPOSE 3000

# Use development server with hot reload
CMD ["npm", "start"]
