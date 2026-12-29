#!/bin/sh
# Puts the site live. Runs on the Raspberry Pi, see DEPLOY.md.
#
#   ./deploy.sh            build this checkout and deploy it
#   ./deploy.sh rollback   go back to the build that was live before
set -eu

cd "$(dirname "$0")"
live=${PZ_LIVE:-/var/www/pz}
builds=${PZ_BUILDS:-$HOME/pz-builds}  # the last two builds: current and previous

publish() {
    # The files of the previous build stay, because a page that was open before
    # the deploy still asks for them. Older ones go. index.html is what points
    # to all the others, so it changes last and in one step.
    rsync -a --checksum --delete --exclude /index.html "$builds/current/" "$builds/previous/" "$live/"
    rsync -a --checksum "$builds/current/index.html" "$live/index.html"
}

case "${1:-}" in
    "")
        node -e 'process.exit(parseInt(process.versions.node) < 24 ? 1 : 0)' || {
            echo "This needs Node $(cat .nvmrc) or newer: run 'nvm use' first." >&2
            exit 1
        }
        npm ci --no-audit --no-fund
        npm run build
        test -s build/index.html
        # A Brotli copy of each file, a fifth smaller than what nginx compresses
        # by itself. Which browsers get it is up to nginx, see DEPLOY.md.
        node -e '
            const fs = require("fs"), zlib = require("zlib");
            for (const name of fs.readdirSync("build/static").filter(name => /\.(js|css)$/.test(name))) {
                fs.writeFileSync(`build/static/${name}.br`, zlib.brotliCompressSync(fs.readFileSync(`build/static/${name}`)));
            }
        '
        # The first time there are no kept builds: what is live becomes the previous one.
        mkdir -p "$builds"
        [ -d "$builds/current" ] || cp -r "$live" "$builds/current"
        rm -rf "$builds/previous"
        mv "$builds/current" "$builds/previous"
        cp -r build "$builds/current"
        ;;
    rollback)
        [ -d "$builds/previous" ] || { echo "There is no previous build in $builds." >&2; exit 1; }
        mv "$builds/previous" "$builds/next"
        mv "$builds/current" "$builds/previous"
        mv "$builds/next" "$builds/current"
        ;;
    *)
        echo "usage: ./deploy.sh [rollback]" >&2
        exit 2
        ;;
esac

publish
echo "Live: $(grep -o 'static/[^"]*\.js' "$live/index.html" | head -n 1)"
