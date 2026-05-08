FROM oven/bun:1 AS base
WORKDIR /app

# Install deps
COPY package.json bun.lock* ./
RUN bun install --frozen-lockfile 2>/dev/null || bun install

# Copy source
COPY . .

# Expose port
EXPOSE 3000

# Run directly with bun (no build step needed)
CMD ["bun", "src/server.ts"]
