FROM node:24.14.0-bookworm-slim@sha256:d8e448a56fc63242f70026718378bd4b00f8c82e78d20eefb199224a4d8e33d8 AS base
ARG SOURCE_DATE_EPOCH=1767225600
WORKDIR /app
FROM base AS fonts
RUN apt-get update -qq && apt-get install -y --no-install-recommends fonts-noto-cjk python3-fonttools >/dev/null && mkdir /out && python3 -c "from fontTools.ttLib import TTCollection; fonts=TTCollection('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',recalcTimestamp=False).fonts; out=[f for f in fonts if f['name'].getDebugName(1)=='Noto Sans CJK KR']; assert len(out)==1; out[0].save('/out/NotoSansCJKkr-Regular.otf')" && cp /usr/share/doc/fonts-noto-cjk/copyright /out/FONT-LICENSE.txt
RUN echo '5cbc779094ea0764a90a1f88da02f67462e95257f0bdbbe2f26fc501435816fe  /out/NotoSansCJKkr-Regular.otf' | sha256sum -c - && echo '5bb218343ded506b258d86186d460fc47d9b6b28f0e642cf32676c396b7df763  /out/FONT-LICENSE.txt' | sha256sum -c -
FROM base AS editor
COPY tools/package*.json ./
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY myeongha-pilot-3460 /myeongha-pilot-3460
RUN ./node_modules/.bin/esbuild ../myeongha-pilot-3460/apps/api/src/production-saju-family-pilot-job-main-v1.ts --bundle --platform=node --format=esm --packages=external --outfile=dist/apps/api/src/production-saju-family-pilot-job-main-v1.js && ./node_modules/.bin/esbuild ../myeongha-pilot-3460/apps/api/src/saju-family-pilot-native-editorial-projection-v1.ts --bundle --platform=node --format=esm --outfile=dist/pilot-editorial.mjs && npm prune --omit=dev --ignore-scripts --no-audit --no-fund
FROM base AS issuer
ENV NODE_ENV=production
COPY --from=editor /app/package.json ./
COPY --from=editor /app/node_modules ./node_modules
COPY --from=editor /app/dist/apps ./dist/apps
COPY myeongha-pilot-3460/apps/api/assets/reading-pdf ./apps/api/assets/reading-pdf
COPY myeongha-pilot-3460/scripts/operations/run-production-family-pilot-job-v1.mjs ./scripts/operations/
COPY --from=fonts /out ./pilot-font
USER node
ENTRYPOINT ["node","scripts/operations/run-production-family-pilot-job-v1.mjs"]

FROM base AS compile
COPY adapter/ ./
RUN npm ci --ignore-scripts --no-audit --no-fund && npm run build && npm ci --prefix scripts/pilot-runtime --ignore-scripts --omit=dev --no-audit --no-fund
FROM base AS engine
WORKDIR /saju-native-2831
COPY saju-native-2831/ ./
RUN npm ci --ignore-scripts --no-audit --no-fund && npm run build && npm prune --ignore-scripts --omit=dev --no-audit --no-fund
FROM base AS worker
ENV NODE_ENV=production
COPY --from=engine /saju-native-2831/dist /saju-native-2831/dist
COPY --from=engine /saju-native-2831/node_modules /saju-native-2831/node_modules
COPY saju-native-2831/package.json /saju-native-2831/
COPY saju-native-2831/scripts /saju-native-2831/scripts
COPY myeongha-pilot-3460/docs/architecture/saju-editorial-questions-v1 /myeongha-pilot-3460/docs/architecture/saju-editorial-questions-v1
COPY --from=editor /app/dist/pilot-editorial.mjs ./dist/
COPY --from=compile /app/dist/production/family-pilot-*.js ./dist/production/
COPY --from=compile /app/package.json ./
COPY --from=compile /app/scripts ./scripts
USER node
RUN sha256sum dist/pilot-editorial.mjs && node -e "const fs=require('fs'),h=require('crypto').createHash('sha256'),d='/saju-native-2831/dist/';for(const p of fs.readdirSync(d,{recursive:true}).filter(x=>x.endsWith('.js')).sort())h.update(p).update(require('crypto').createHash('sha256').update(fs.readFileSync(d+p)).digest());console.log(h.digest('hex'))"
RUN cd /myeongha-pilot-3460 && node --input-type=module -e "import {loadPinnedProjection} from '/app/scripts/family-pilot-private-source.mjs'; await loadPinnedProjection()"
ENTRYPOINT ["node","--max-old-space-size=6144","scripts/pilot-runtime/main.mjs","--serve"]
