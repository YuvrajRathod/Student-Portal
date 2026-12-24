#!/bin/zsh
set -eu
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:$PATH"
versions=("$HOME"/.nvm/versions/node/v22.*/bin/node(NOn))
if (( ${#versions} )); then export PATH="${versions[1]:h}:$PATH"; fi
project="$HOME/This Mac/PROJECT/Student-Portal"
[[ -f "${0:A:h}/foundit-backend/index.js" ]] && project="${0:A:h}"
die() { print -u2 -- "Student Portal: $1"; exit 1; }
cd "$project" || die "Cannot open $project"
api="$PWD/foundit-backend"
ui="$PWD/foundit-frontend"
url=http://localhost:3000
command -v node >/dev/null || die "Install Node.js 22."
[[ -f "$api/.env" && -f "$ui/node_modules/react-scripts/scripts/start.js" ]] || die "Check the project setup in README.md."
export NODE_ENV=development LOCAL_MAIL=console PORTAL_URL="$url"
typeset -a children
children=()
cleanup() {
  local child
  for child in "${children[@]}"; do kill -TERM "$child" 2>/dev/null || true; done
}
trap cleanup EXIT
trap 'exit 0' INT TERM HUP
busy() { lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null 2>&1; }
same_app() { lsof -nP -a -iTCP:"$1" -sTCP:LISTEN -t | while read -r pid; do
  lsof -a -p "$pid" -d cwd -Fn | grep -Fxq "n$2" || return 1
done; }
database() {
  (cd "$api" && node -e 'const m=require("mongoose"); m.connect("mongodb://127.0.0.1:27017/admin",{serverSelectionTimeoutMS:900}).then(()=>m.connection.db.admin().ping()).then(()=>m.disconnect()).catch(()=>process.exit(1))') 2>/dev/null
}
print "Starting Student Portal with Node $(node -v)"
for port dir in 8000 "$api" 3000 "$ui"; do
  if busy "$port"; then same_app "$port" "$dir" || die "Port $port is in use by another app. Stop it and try again."; fi
done
if ! database; then
  busy 27017 && die "MongoDB is not responding."
  conf=/opt/homebrew/etc/mongod.conf
  [[ -f "$conf" ]] || conf=/usr/local/etc/mongod.conf
  [[ -f "$conf" ]] || die "MongoDB configuration missing."
  mongod --config "$conf" &
  children+=($!)
  for i in {1..12}; do database && break; sleep 0.5; done
  database || die "Could not start MongoDB."
fi
print "MongoDB ready"
if ! busy 8000; then
  (cd "$api" && export PORT=8000 BIND_HOST=127.0.0.1 && exec node index.js) &
  children+=($!)
fi
if ! busy 3000; then
  (cd "$ui" && export CI=true PORT=3000 HOST=127.0.0.1 BROWSER=none REACT_APP_API_URL=http://localhost:8000 && exec node -e '
    // CRA with a proxy omits the allowed host for explicit loopback binds.
    const id = require.resolve("react-scripts/config/webpackDevServer.config");
    const configure = require(id);
    require.cache[id].exports = (proxy) => configure(proxy, "localhost");
    require("react-scripts/scripts/start");
  ') &
  children+=($!)
fi
for i in {1..120}; do
  for child in "${children[@]}"; do kill -0 "$child" 2>/dev/null || die "A service stopped. Check the error above."; done
  if curl -s --max-time 1 -o /dev/null http://127.0.0.1:8000/ && curl -fs --max-time 2 http://127.0.0.1:3000/ | grep -qi 'Student Portal'; then
    print "Student Portal ready at $url"
    [[ "${1:-}" == --no-open ]] || open "$url"
    (( ${#children} )) || exit 0
    print "Keep this window open. Press Control+C to stop."
    wait
    exit 0
  fi
  sleep 1
done
die "Startup timed out. Check the messages above."
